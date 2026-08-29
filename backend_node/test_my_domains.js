/**
 * Test: Simula el query exacto que usa getMyDomains
 */
const pool = require('./config/db');

(async () => {
    try {
        // Tomar el user_id del primer usuario como prueba
        const [users] = await pool.query("SELECT id FROM users LIMIT 1");
        if (!users.length) {
            console.log('No hay usuarios en la BD');
            return;
        }
        const userId = users[0].id;
        console.log(`✅ Probando con user_id = ${userId}`);

        const [catalogs] = await pool.execute(
            `SELECT id, name, slug, subdomain, custom_domain, 
                    cover_image_url AS coverImageUrl, logo_url AS logoUrl,
                    domain_status, domain_provider, domain_auto_renew, domain_dns_verified_at, 
                    created_at, status, review_status 
             FROM catalogs 
             WHERE user_id = ? 
             ORDER BY (custom_domain IS NOT NULL AND custom_domain != '') DESC, created_at DESC`,
            [userId]
        );

        console.log(`\n✅ Query exitoso! Encontrados: ${catalogs.length} catálogos`);
        if (catalogs.length > 0) {
            console.log('\nPrimer catálogo:');
            console.log(JSON.stringify(catalogs[0], null, 2));
        }
    } catch (err) {
        console.error('❌ Error:', err.message);
        console.error('Código:', err.code);
    } finally {
        process.exit();
    }
})();
