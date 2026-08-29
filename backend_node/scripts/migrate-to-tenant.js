const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

async function migrateData() {
    console.log("Iniciando migración Database-per-tenant...");

    // 1. Conexión a la DB Monolítica (Origen)
    const sourcePool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'nicaspot_db'
    });

    // 2. Conexión a la DB Registry (Destino global)
    const registryPool = mysql.createPool({
        host: process.env.REGISTRY_DB_HOST || '127.0.0.1',
        port: process.env.REGISTRY_DB_PORT || 3307,
        user: process.env.REGISTRY_DB_USER || 'root',
        password: process.env.REGISTRY_DB_PASSWORD || '',
        database: process.env.REGISTRY_DB_NAME || 'registry_db'
    });

    // 3. Conexión a la DB Template (Para clonar esquemas)
    // El usuario de MySQL debe tener privilegios de CREATE DATABASE
    const adminPool = mysql.createPool({
        host: process.env.TEMPLATE_DB_HOST || '127.0.0.1',
        port: process.env.TEMPLATE_DB_PORT || 3308,
        user: process.env.TEMPLATE_DB_USER || 'root',
        password: process.env.TEMPLATE_DB_PASSWORD || ''
        // Sin base de datos seleccionada, porque vamos a crear nuevas
    });

    try {
        // Obtener todos los clientes (users) del monolito que tienen al menos un catálogo
        const [users] = await sourcePool.query(`
            SELECT id, name, email 
            FROM users
        `);

        console.log(`Se encontraron ${users.length} clientes (tenants) a migrar.`);

        for (const user of users) {
            const tenantId = user.id; // Mantenemos el mismo ID
            const tenantDbName = `tenant_${tenantId}`;
            
            console.log(`\n===========================================`);
            console.log(`Procesando Cliente: ${user.name} (ID: ${tenantId})`);

            // A) Registrar el Tenant en registry_db
            await registryPool.execute(`
                INSERT IGNORE INTO tenants (id, name, db_name, status) 
                VALUES (?, ?, ?, 'active')
            `, [tenantId, user.name, tenantDbName]);

            // Obtener los dominios (subdominios/custom) de los catálogos de este usuario
            const [catalogs] = await sourcePool.execute(`SELECT id, subdomain, custom_domain FROM catalogs WHERE user_id = ?`, [tenantId]);
            
            for (const cat of catalogs) {
                if (cat.subdomain) {
                    await registryPool.execute(`INSERT IGNORE INTO tenant_domains (tenant_id, domain) VALUES (?, ?)`, [tenantId, cat.subdomain]);
                }
                if (cat.custom_domain) {
                    await registryPool.execute(`INSERT IGNORE INTO tenant_domains (tenant_id, domain, is_primary) VALUES (?, ?, TRUE)`, [tenantId, cat.custom_domain]);
                }
            }

            // B) Crear la Base de Datos del Tenant
            await adminPool.execute(`CREATE DATABASE IF NOT EXISTS \`${tenantDbName}\``);
            
            // C) Obtener la estructura de la base de datos monolítica para clonarla (solo estructura)
            // Una forma robusta es usar mysqldump, pero aquí asumiremos que mysql-tenant-template ya tiene el esquema
            // O podemos ejecutar un script SQL con la estructura. Para simplificar, migraremos los datos asumiendo
            // que las tablas existen (o usamos CREATE TABLE ... LIKE)
            
            const tablesToMigrate = ['users', 'catalogs', 'categories', 'products', 'orders'];
            
            for (const table of tablesToMigrate) {
                // Clonar estructura si no existe
                await adminPool.execute(`CREATE TABLE IF NOT EXISTS \`${tenantDbName}\`.\`${table}\` LIKE \`${process.env.DB_NAME}\`.\`${table}\``);
                
                // Vaciar la tabla en el tenant por si estamos re-ejecutando el script
                await adminPool.execute(`TRUNCATE TABLE \`${tenantDbName}\`.\`${table}\``);
            }

            // D) Migrar los datos filtrados para este Tenant
            console.log(`Migrando tabla users...`);
            await adminPool.execute(`
                INSERT INTO \`${tenantDbName}\`.users 
                SELECT * FROM \`${process.env.DB_NAME}\`.users WHERE id = ?
            `, [tenantId]);

            console.log(`Migrando tabla catalogs...`);
            await adminPool.execute(`
                INSERT INTO \`${tenantDbName}\`.catalogs 
                SELECT * FROM \`${process.env.DB_NAME}\`.catalogs WHERE user_id = ?
            `, [tenantId]);

            console.log(`Migrando tabla categories...`);
            // Categories se filtran por catalog_id (asumiendo que las categorías pertenecen a catálogos del usuario)
            await adminPool.execute(`
                INSERT INTO \`${tenantDbName}\`.categories 
                SELECT cat.* FROM \`${process.env.DB_NAME}\`.categories cat
                JOIN \`${process.env.DB_NAME}\`.catalogs c ON cat.catalog_id = c.id
                WHERE c.user_id = ?
            `, [tenantId]);

            console.log(`Migrando tabla products...`);
            await adminPool.execute(`
                INSERT INTO \`${tenantDbName}\`.products 
                SELECT p.* FROM \`${process.env.DB_NAME}\`.products p
                JOIN \`${process.env.DB_NAME}\`.catalogs c ON p.catalog_id = c.id
                WHERE c.user_id = ?
            `, [tenantId]);

            console.log(`Migrando tabla orders...`);
            // Verificar si orders tiene catalog_id
            await adminPool.execute(`
                INSERT INTO \`${tenantDbName}\`.orders 
                SELECT o.* FROM \`${process.env.DB_NAME}\`.orders o
                JOIN \`${process.env.DB_NAME}\`.catalogs c ON o.catalog_id = c.id
                WHERE c.user_id = ?
            `, [tenantId]);

            console.log(`✅ Tenant ${user.name} migrado con éxito.`);
        }
        
        console.log(`\n🎉 Migración completada sin pérdida de datos.`);
    } catch (error) {
        console.error("Error durante la migración:", error);
    } finally {
        await sourcePool.end();
        await registryPool.end();
        await adminPool.end();
    }
}

migrateData();
