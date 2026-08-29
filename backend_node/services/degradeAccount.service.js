/**
 * degradeAccount.service.js
 * Degrada la cuenta de un usuario que no pago despues del periodo de gracia:
 *   - Archiva todos los catalogos excepto el primero creado.
 *   - Oculta productos que superen los primeros 10 por catalogo.
 *   - Cambia el plan a "free".
 *   - Encola correo de notificacion.
 */

const pool = require("../config/db");
const { queueEmail } = require("./queue.service");

const degradeAccount = async (userId) => {
    try {
        console.log(`[DEGRADE] Iniciando degradacion de cuenta para usuario ID: ${userId}`);

        // 1. Obtener el catalogo mas antiguo del usuario
        const [catalogs] = await pool.execute(
            "SELECT id FROM catalogs WHERE user_id = ? ORDER BY id ASC",
            [userId]
        );

        if (catalogs.length === 0) {
            console.log(`[DEGRADE] Usuario ${userId} no tiene catalogos. Solo se degrada el plan.`);
        } else {
            const firstCatalogId = catalogs[0].id;

            // 2. Archivar todos los catalogos menos el primero
            if (catalogs.length > 1) {
                const otherCatalogIds = catalogs.slice(1).map(c => c.id);
                await pool.execute(
                    `UPDATE catalogs SET status = "archived" WHERE id IN (${otherCatalogIds.map(() => "?").join(",")})`,
                    otherCatalogIds
                );
                console.log(`[DEGRADE] ${otherCatalogIds.length} catalogos archivados para usuario ${userId}.`);
            }

            // 3. En el primer catalogo, ocultar productos que superen los primeros 10
            const [products] = await pool.execute(
                "SELECT id FROM products WHERE catalog_id = ? ORDER BY id ASC",
                [firstCatalogId]
            );

            if (products.length > 10) {
                const productsToHide = products.slice(10).map(p => p.id);
                await pool.execute(
                    `UPDATE products SET status = "hidden" WHERE id IN (${productsToHide.map(() => "?").join(",")})`,
                    productsToHide
                );
                console.log(`[DEGRADE] ${productsToHide.length} productos ocultados en catalogo ${firstCatalogId}.`);
            }
        }

        // 4. Cambiar plan del usuario a free y limpiar subscription
        await pool.execute(
            `UPDATE users SET 
                plan_id = "free", 
                subscription_status = "expired",
                paypal_subscription_id = NULL,
                billing_agreement_id = NULL,
                next_billing_date = NULL
             WHERE id = ?`,
            [userId]
        );

        // 5. Encolar correo de notificacion
        const [users] = await pool.execute("SELECT name, email FROM users WHERE id = ?", [userId]);
        if (users.length > 0) {
            await queueEmail("EMAIL_ACCOUNT_DOWNGRADED", {
                name: users[0].name,
                email: users[0].email
            }).catch(err => console.warn(`[DEGRADE] Error encolando correo de degradacion:`, err.message));
        }

        console.log(`[DEGRADE] ? Cuenta de usuario ${userId} degradada exitosamente a plan FREE.`);
        return { success: true };
    } catch (error) {
        console.error(`[DEGRADE] Error degradando cuenta ${userId}:`, error);
        return { success: false, error: error.message };
    }
};

module.exports = { degradeAccount };
