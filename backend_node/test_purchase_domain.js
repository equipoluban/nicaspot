/**
 * Test: Simula la compra de dominio como lo haría el backend
 */
const pool = require('./config/db');

(async () => {
    try {
        // Tomar el primer usuario y catálogo como prueba
        const [users] = await pool.query("SELECT id FROM users LIMIT 1");
        const [cats] = await pool.query("SELECT id, name FROM catalogs LIMIT 1");
        
        if (!users.length || !cats.length) {
            console.log('No hay datos para probar');
            return;
        }

        const userId = users[0].id;
        const catalogId = cats[0].id;
        const testDomain = 'test-domain-debug.shop';

        console.log(`Probando compra: user_id=${userId}, catalog_id=${catalogId}, domain=${testDomain}`);

        // Ejecutar el mismo UPDATE que hace purchaseDomain
        const [result] = await pool.execute(
            `UPDATE catalogs SET 
                custom_domain = ?, 
                domain_status = 'connected', 
                domain_provider = 'NicaSpot Domains', 
                domain_auto_renew = 1,
                domain_dns_verified_at = NOW() 
            WHERE id = ? AND user_id = ?`,
            [testDomain, catalogId, userId]
        );

        console.log('✅ UPDATE exitoso! Filas afectadas:', result.affectedRows);

        // Limpiar el test
        await pool.execute(
            "UPDATE catalogs SET custom_domain = NULL, domain_status = 'none', domain_provider = NULL WHERE id = ?",
            [catalogId]
        );
        console.log('✅ Limpieza exitosa');

    } catch (err) {
        console.error('❌ Error:', err.message);
        console.error('Código:', err.code);
        console.error('SQL:', err.sql);
    } finally {
        process.exit();
    }
})();
