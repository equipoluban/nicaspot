const dns = require('dns');
const util = require('util');
const lookupAsync = util.promisify(dns.lookup);
const resolveCnameAsync = util.promisify(dns.resolveCname);
const pool = require('../config/db');
const { invalidateByPrefix } = require('../config/cache');

// IP esperada del servidor de Hostinger / NicaSpot (configurable por .env)
const EXPECTED_SERVER_IP = process.env.SERVER_IP || '2.25.100.67';
const EXPECTED_CNAME = process.env.SERVER_CNAME || 'cname.nicaspotni.com';

// Precios de dominios en NicaSpot (en USD/año)
const TLD_PRICES = {
    '.com': { price: 12.99, renew: 14.99, popular: true },
    '.shop': { price: 4.99, renew: 29.99, popular: true },
    '.store': { price: 2.99, renew: 34.99, popular: true },
    '.online': { price: 3.99, renew: 24.99, popular: false },
    '.net': { price: 14.99, renew: 16.99, popular: false },
    '.ni': { price: 49.99, renew: 49.99, popular: false }
};

// GET /api/domains/check-availability?query=mitienda
exports.checkAvailability = async (req, res) => {
    try {
        const rawQuery = (req.query.query || '').trim().toLowerCase();
        if (!rawQuery) {
            return res.status(400).json({ success: false, message: "Nombre de dominio requerido" });
        }

        // Limpiar extensión si el usuario la escribió
        const baseName = rawQuery.replace(/\.[a-z]{2,}$/i, '').replace(/[^a-z0-9-]/g, '');
        if (!baseName) {
            return res.status(400).json({ success: false, message: "Nombre de dominio inválido" });
        }

        // Consultar disponibilidad en paralelo para todos los TLDs
        const results = await Promise.all(Object.entries(TLD_PRICES).map(async ([tld, info]) => {
            const fullDomain = `${baseName}${tld}`;
            let isAvailable = true;

            try {
                // Consulta con timeout de 2.5s para no bloquear
                const lookupRes = await Promise.race([
                    lookupAsync(fullDomain),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 2500))
                ]);
                if (lookupRes && lookupRes.address) {
                    isAvailable = false; // Si responde con IP, está registrado
                }
            } catch (err) {
                // ENOTFOUND / TIMEOUT -> Libre o no configurado
                isAvailable = true;
            }

            // También verificar que no esté ya registrado en NicaSpot
            try {
                const [existing] = await pool.execute(
                    "SELECT id FROM catalogs WHERE custom_domain = ? OR custom_domain = ?",
                    [fullDomain, `www.${fullDomain}`]
                );
                if (existing && existing.length > 0) {
                    isAvailable = false;
                }
            } catch (dbErr) {
                console.error("DB check error:", dbErr);
            }

            return {
                domain: fullDomain,
                tld: tld,
                available: isAvailable,
                price: info.price,
                renew_price: info.renew,
                currency: 'USD',
                popular: info.popular
            };
        }));

        res.status(200).json({
            success: true,
            base_name: baseName,
            data: results
        });
    } catch (error) {
        console.error("Error checking domain availability:", error);
        res.status(500).json({ success: false, message: "Error consultando disponibilidad de dominios." });
    }
};

// POST /api/domains/verify-dns
exports.verifyDns = async (req, res) => {
    try {
        let { domain, catalog_id } = req.body;
        if (!domain) return res.status(400).json({ success: false, message: "Dominio es requerido." });

        // Limpiar el formato del dominio (quitar https://, http://, www.)
        let cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        const rootDomain = cleanDomain.replace(/^www\./, '');
        const wwwDomain = `www.${rootDomain}`;

        let detectedIps = [];
        let detectedCnames = [];
        let isRootPointing = false;
        let isWwwPointing = false;

        // 1. Verificar Registro A del Root Domain (@)
        try {
            const rootLookup = await Promise.race([
                lookupAsync(rootDomain, { all: true }),
                new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 3000))
            ]);
            if (Array.isArray(rootLookup)) {
                detectedIps = rootLookup.map(r => r.address);
            } else if (rootLookup && rootLookup.address) {
                detectedIps = [rootLookup.address];
            }
            if (detectedIps.includes(EXPECTED_SERVER_IP)) {
                isRootPointing = true;
            }
        } catch (err) {
            // No resuelto
        }

        // 2. Verificar Registro CNAME o A de www
        try {
            const cnames = await Promise.race([
                resolveCnameAsync(wwwDomain),
                new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 3000))
            ]);
            if (Array.isArray(cnames)) {
                detectedCnames = cnames;
                if (cnames.some(c => c.includes('nicaspot') || c.includes(EXPECTED_CNAME))) {
                    isWwwPointing = true;
                }
            }
        } catch (err) {
            // Si falla CNAME, intentar resolver IP A de www
            try {
                const wwwLookup = await lookupAsync(wwwDomain, { all: true });
                const wwwIps = Array.isArray(wwwLookup) ? wwwLookup.map(r => r.address) : [wwwLookup.address];
                if (wwwIps.includes(EXPECTED_SERVER_IP)) {
                    isWwwPointing = true;
                }
            } catch (e2) {}
        }

        const isFullyVerified = isRootPointing || isWwwPointing;

        res.status(200).json({
            success: true,
            verified: isFullyVerified,
            details: {
                domain: rootDomain,
                expected_ip: EXPECTED_SERVER_IP,
                expected_cname: EXPECTED_CNAME,
                detected_ips: detectedIps,
                detected_cnames: detectedCnames,
                root_pointing: isRootPointing,
                www_pointing: isWwwPointing
            },
            message: isFullyVerified
                ? "¡DNS verificados con éxito! Tu dominio ya apunta a los servidores de NicaSpot."
                : "Aún no detectamos los registros DNS apuntando a NicaSpot. La propagación puede tardar entre 5 minutos y unas horas según tu proveedor."
        });
    } catch (error) {
        console.error("Error verificando DNS:", error);
        res.status(500).json({ success: false, message: "Error al realizar la prueba DNS." });
    }
};

// POST /api/domains/connect
exports.connectDomain = async (req, res) => {
    try {
        let { catalog_id, domain, skip_dns_check } = req.body;
        if (!catalog_id || !domain) {
            return res.status(400).json({ success: false, message: "Catálogo y Dominio son requeridos." });
        }

        let cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');

        // Verificar que pertenezca al usuario
        const [rows] = await pool.execute(
            "SELECT id, subdomain, custom_domain FROM catalogs WHERE id = ? AND user_id = ?",
            [catalog_id, req.user.user_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }

        // Verificar que no esté en uso por otro catálogo
        const [existing] = await pool.execute(
            "SELECT id FROM catalogs WHERE custom_domain = ? AND id != ?",
            [cleanDomain, catalog_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: "Este dominio ya está conectado a otro catálogo." });
        }

        // Actualizar en BD
        await pool.execute(
            `UPDATE catalogs SET 
                custom_domain = ?, 
                domain_status = 'connected', 
                domain_dns_verified_at = NOW() 
            WHERE id = ? AND user_id = ?`,
            [cleanDomain, catalog_id, req.user.user_id]
        );

        // Invalidar cachés
        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        res.status(200).json({
            success: true,
            message: `¡Dominio ${cleanDomain} conectado exitosamente! Tu subdominio gratuito ha sido anulado y redirigirá a tu dominio oficial.`,
            data: {
                custom_domain: cleanDomain,
                subdomain_annulled: true,
                domain_status: 'connected'
            }
        });
    } catch (error) {
        console.error("Error conectando dominio:", error);
        res.status(500).json({ success: false, message: "Error al conectar el dominio." });
    }
};

// POST /api/domains/disconnect
exports.disconnectDomain = async (req, res) => {
    try {
        const { catalog_id } = req.body;
        if (!catalog_id) return res.status(400).json({ success: false, message: "ID de catálogo requerido." });

        const [rows] = await pool.execute(
            "SELECT id, subdomain, custom_domain FROM catalogs WHERE id = ? AND user_id = ?",
            [catalog_id, req.user.user_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }

        await pool.execute(
            "UPDATE catalogs SET custom_domain = NULL, domain_status = 'none', domain_dns_verified_at = NULL WHERE id = ? AND user_id = ?",
            [catalog_id, req.user.user_id]
        );

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        res.status(200).json({
            success: true,
            message: "Dominio desconectado. Tu catálogo vuelve a responder únicamente bajo su subdominio NicaSpot."
        });
    } catch (error) {
        console.error("Error desconectando dominio:", error);
        res.status(500).json({ success: false, message: "Error al desconectar el dominio." });
    }
};

// POST /api/domains/pay  — Procesar pago y registrar dominio
exports.payDomain = async (req, res) => {
    try {
        const {
            domain,
            catalog_id,
            price,
            renew_price,
            payment_method_type,  // 'saved_card' | 'new_card' | 'paypal'
            payment_method_id,    // ID de tarjeta guardada (opcional)
            card_brand,
            card_last4
        } = req.body;

        if (!domain || !price) {
            return res.status(400).json({ success: false, message: "Dominio y precio son requeridos." });
        }

        const userIdInt = parseInt(req.user.user_id, 10);
        const catalogIdInt = catalog_id ? parseInt(catalog_id, 10) : null;
        const cleanDomain = domain.trim().toLowerCase();

        console.log(`[PayDomain] user=${userIdInt}, domain=${cleanDomain}, price=$${price}, catalog=${catalogIdInt ?? 'ninguno'}`);

        // Verificar que el dominio no esté ya registrado
        const [existingCheck] = await pool.execute(
            "SELECT id FROM purchased_domains WHERE domain = ?",
            [cleanDomain]
        );
        if (existingCheck && existingCheck.length > 0) {
            return res.status(409).json({ success: false, message: `El dominio ${cleanDomain} ya está registrado en NicaSpot.` });
        }

        // Generar número de factura único
        const invoiceNumber = 'DOM-' + Date.now() + '-' + Math.floor(Math.random() * 9000 + 1000);
        const description = `Registro de Dominio: ${cleanDomain} (1 año)`;
        const paymentDisplay = card_last4
            ? `${card_brand || 'Tarjeta'} **** ${card_last4}`
            : payment_method_type === 'paypal' ? 'PayPal' : 'Tarjeta';

        // Guardar factura del dominio
        await pool.execute(
            `INSERT INTO invoices (invoice_number, user_id, amount, plan_id, billing_cycle, description, card_brand, card_last4, status)
             VALUES (?, ?, ?, 'domain', 'annual', ?, ?, ?, 'paid')`,
            [invoiceNumber, userIdInt, parseFloat(price), description, card_brand || null, card_last4 || null]
        );

        // Registrar el dominio en la tabla de dominios comprados
        await pool.execute(
            `INSERT INTO purchased_domains (user_id, domain, provider, catalog_id, auto_renew, purchased_at, expires_at)
             VALUES (?, ?, 'NicaSpot Domains', ?, 1, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR))`,
            [userIdInt, cleanDomain, catalogIdInt]
        );

        // Si hay catálogo, vincularlo directamente
        if (catalogIdInt) {
            const [catCheck] = await pool.execute(
                "SELECT id FROM catalogs WHERE id = ? AND user_id = ?",
                [catalogIdInt, userIdInt]
            );
            if (catCheck && catCheck.length > 0) {
                await pool.execute(
                    `UPDATE catalogs SET
                        custom_domain = ?,
                        domain_status = 'connected',
                        domain_provider = 'NicaSpot Domains',
                        domain_auto_renew = 1,
                        domain_dns_verified_at = NOW()
                    WHERE id = ? AND user_id = ?`,
                    [cleanDomain, catalogIdInt, userIdInt]
                );
            }
        }

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        // Notificar por correo
        try {
            const { queueEmail } = require('../services/queue.service');
            const [users] = await pool.execute("SELECT name, email FROM users WHERE id = ?", [userIdInt]);
            if (users.length > 0) {
                await queueEmail('EMAIL_DOMAIN_PURCHASE', {
                    name: users[0].name,
                    email: users[0].email,
                    domain: cleanDomain,
                    price,
                    renew_price,
                    invoiceNumber,
                    paymentMethod: paymentDisplay
                }).catch(() => {});
            }
        } catch (_) { /* silenciar errores de email */ }

        res.status(200).json({
            success: true,
            message: `El dominio ${cleanDomain} ha sido pagado y registrado exitosamente.`,
            data: {
                domain: cleanDomain,
                invoice_number: invoiceNumber,
                linked_to_catalog: !!catalogIdInt,
                amount: parseFloat(price),
                renew_price: parseFloat(renew_price || 0)
            }
        });
    } catch (error) {
        console.error("[PayDomain] Error:", error);
        res.status(500).json({ success: false, message: `Error procesando el pago del dominio: ${error.message}` });
    }
};

// POST /api/domains/purchase
exports.purchaseDomain = async (req, res) => {
    try {
        const { catalog_id, domain } = req.body;
        if (!domain) {
            return res.status(400).json({ success: false, message: "Dominio requerido." });
        }

        const cleanDomain = domain.trim().toLowerCase();
        const userIdInt = parseInt(req.user.user_id, 10);
        const catalogIdInt = catalog_id ? parseInt(catalog_id, 10) : null;

        console.log(`[Purchase Domain] user_id=${userIdInt}, catalog_id=${catalogIdInt ?? 'ninguno'}, domain=${cleanDomain}`);

        // Verificar que el dominio no esté ya registrado en NicaSpot
        const [existingCheck] = await pool.execute(
            "SELECT id FROM purchased_domains WHERE domain = ?",
            [cleanDomain]
        );
        if (existingCheck && existingCheck.length > 0) {
            return res.status(409).json({ success: false, message: `El dominio ${cleanDomain} ya está registrado en NicaSpot.` });
        }

        // Registrar el dominio en la tabla de dominios comprados
        await pool.execute(
            `INSERT INTO purchased_domains (user_id, domain, provider, catalog_id, auto_renew, purchased_at, expires_at)
             VALUES (?, ?, 'NicaSpot Domains', ?, 1, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR))`,
            [userIdInt, cleanDomain, catalogIdInt]
        );

        // Si se especificó un catálogo, también vincular directamente
        if (catalogIdInt) {
            const [catalogCheck] = await pool.execute(
                "SELECT id FROM catalogs WHERE id = ? AND user_id = ?",
                [catalogIdInt, userIdInt]
            );

            if (catalogCheck && catalogCheck.length > 0) {
                await pool.execute(
                    `UPDATE catalogs SET 
                        custom_domain = ?, 
                        domain_status = 'connected', 
                        domain_provider = 'NicaSpot Domains', 
                        domain_auto_renew = 1,
                        domain_dns_verified_at = NOW() 
                    WHERE id = ? AND user_id = ?`,
                    [cleanDomain, catalogIdInt, userIdInt]
                );
                console.log(`[Purchase Domain] Vinculado al catalogo ${catalogIdInt}`);
            }
        }

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        const message = catalogIdInt
            ? `El dominio ${cleanDomain} ha sido registrado y vinculado a tu catalogo exitosamente.`
            : `El dominio ${cleanDomain} ha sido registrado exitosamente. Puedes vincularlo a un catalogo en cualquier momento desde la seccion de Mis Dominios.`;

        res.status(200).json({
            success: true,
            message,
            data: {
                domain: cleanDomain,
                linked_to_catalog: !!catalogIdInt,
                auto_configured: true,
                ssl_active: true
            }
        });
    } catch (error) {
        console.error("Error procesando compra de dominio:", error);
        res.status(500).json({ success: false, message: `Error al procesar la compra: ${error.message}` });
    }
};


// GET /api/domains/my-domains
exports.getMyDomains = async (req, res) => {
    try {
        const [catalogs] = await pool.execute(
            `SELECT id, name, slug, subdomain, custom_domain, 
                    cover_image_url AS coverImageUrl, logo_url AS logoUrl,
                    domain_status, domain_provider, domain_auto_renew, domain_dns_verified_at, 
                    created_at, status, review_status 
             FROM catalogs 
             WHERE user_id = ? 
             ORDER BY (custom_domain IS NOT NULL AND custom_domain != '') DESC, created_at DESC`,
            [req.user.user_id]
        );

        res.status(200).json({
            success: true,
            data: catalogs
        });
    } catch (error) {
        console.error("Error obteniendo dominios del usuario:", error);
        res.status(500).json({ success: false, message: "Error al obtener tus dominios." });
    }
};


// POST /api/domains/reassign
exports.reassignDomain = async (req, res) => {
    try {
        const { source_catalog_id, target_catalog_id } = req.body;
        if (!source_catalog_id || !target_catalog_id) {
            return res.status(400).json({ success: false, message: "Se requieren los IDs de catálogo origen y destino." });
        }

        // Obtener datos del catálogo origen
        const [sourceRows] = await pool.execute(
            "SELECT id, custom_domain, domain_status, domain_provider, domain_auto_renew, domain_dns_verified_at FROM catalogs WHERE id = ? AND user_id = ?",
            [source_catalog_id, req.user.user_id]
        );

        if (sourceRows.length === 0 || !sourceRows[0].custom_domain) {
            return res.status(404).json({ success: false, message: "El catálogo origen no tiene un dominio para reasignar." });
        }

        // Obtener datos del catálogo destino
        const [targetRows] = await pool.execute(
            "SELECT id, custom_domain FROM catalogs WHERE id = ? AND user_id = ?",
            [target_catalog_id, req.user.user_id]
        );

        if (targetRows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo destino no encontrado." });
        }

        const domainData = sourceRows[0];

        // 1. Quitar del origen
        await pool.execute(
            "UPDATE catalogs SET custom_domain = NULL, domain_status = 'none', domain_dns_verified_at = NULL WHERE id = ?",
            [source_catalog_id]
        );

        // 2. Asignar al destino
        await pool.execute(
            `UPDATE catalogs SET 
                custom_domain = ?, 
                domain_status = ?, 
                domain_provider = ?, 
                domain_auto_renew = ?, 
                domain_dns_verified_at = ? 
             WHERE id = ?`,
            [
                domainData.custom_domain, 
                domainData.domain_status || 'connected', 
                domainData.domain_provider || 'External DNS',
                domainData.domain_auto_renew || 0,
                domainData.domain_dns_verified_at || new Date(),
                target_catalog_id
            ]
        );

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        res.status(200).json({
            success: true,
            message: `¡Dominio ${domainData.custom_domain} reasignado exitosamente al nuevo catálogo!`
        });
    } catch (error) {
        console.error("Error reasignando dominio:", error);
        res.status(500).json({ success: false, message: "Error al reasignar el dominio." });
    }
};

