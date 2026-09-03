# Diagramas UML y de base de datos — NicaSpot

Fuentes en Mermaid (`.mmd` / bloque en `.md`) e imágenes renderizadas en
[`../img/`](../img/). Para regenerar las imágenes: abrir el `.mmd` en
[mermaid.live](https://mermaid.live) o usar `@mermaid-js/mermaid-cli` (`mmdc -i x.mmd -o x.png -s 3`).

| Diagrama | Fuente | Imagen |
|----------|--------|--------|
| **Entidad‑Relación (ER, 3FN)** | [`er-diagram.mmd`](er-diagram.mmd) · detalle en [`../DATABASE.md`](../DATABASE.md) | [`../img/er-diagram.png`](../img/er-diagram.png) |
| **Casos de uso** | [`use-case-diagram.svg`](use-case-diagram.svg) | [`../img/use-case-diagram.png`](../img/use-case-diagram.png) |
| **Actividades** (crear y publicar un catálogo) | [`activity-diagram.mmd`](activity-diagram.mmd) | [`../img/activity-diagram.png`](../img/activity-diagram.png) |
| **Clases** (modelo de dominio + capa de acceso a datos) | [`class-diagram.mmd`](class-diagram.mmd) | [`../img/class-diagram.png`](../img/class-diagram.png) |

## Notas

- **ER — normalización 3FN.** Todas las tablas tienen clave primaria simple (`id`), sin
  dependencias parciales (2FN) ni transitivas (3FN). Los datos con estructura variable
  (carrito de un pedido, variables de tema, configuración de tienda) se aíslan en columnas
  `JSON`. Los campos `customer_name` / `customer_phone` / `customer_address` en `orders` son
  un *snapshot* transaccional a propósito, no redundancia. Ver [`../DATABASE.md`](../DATABASE.md).
- **Casos de uso.** Actores: Visitante, Usuario (Negocio), Cliente comprador, Administrador
  y Auditor. El Administrador **generaliza** al Usuario (hereda sus casos de uso); el Auditor
  tiene acceso de **solo lectura** a los paneles administrativos.
- **Actividades.** Flujo principal de valor: del registro a la tienda publicada y el primer
  pedido por WhatsApp, incluyendo el ciclo de revisión/corrección del SuperAdmin.
- **Clases.** `BaseTenantModel` (abstracta) encapsula el acceso a datos multi‑tenant;
  `UserModel`, `CatalogModel` y `ProductModel` la extienden. Los controladores dependen de
  los modelos y de `SessionService` (blacklist de tokens en Redis).
