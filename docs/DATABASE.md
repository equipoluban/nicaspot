# Modelo de Base de Datos — NicaSpot

- **Motor:** MySQL 8.0 (InnoDB, `utf8mb4_unicode_ci`)
- **Scripts fuente:** [`../backend/database.sql`](../backend/database.sql) (esquema base) y
  [`../backend/schema_updates.sql`](../backend/schema_updates.sql) (extensión del page builder).
- **Normalización:** el modelo cumple **3FN** (ver notas al final).
- **Imagen renderizada:** [`img/er-diagram.png`](img/er-diagram.png) · fuente Mermaid: [`uml/er-diagram.mmd`](uml/er-diagram.mmd)

---

## Diagrama Entidad‑Relación

```mermaid
erDiagram
    users ||--o{ palettes : "crea"
    users ||--o{ catalogs : "posee"
    users ||--o{ orders : "realiza"
    users ||--o{ notifications : "recibe"
    users ||--|| store_settings : "configura"
    users ||--o{ media : "sube"
    users ||--o{ block_templates : "guarda"

    palettes ||--o{ catalogs : "estiliza"

    catalogs ||--o{ categories : "agrupa"
    catalogs ||--o{ products : "contiene"
    catalogs ||--o{ orders : "genera"
    catalogs ||--o{ catalog_versions : "versiona"
    catalogs ||--o{ catalog_product_selections : "destaca"

    categories ||--o{ products : "clasifica"

    products ||--o{ product_gallery : "muestra"
    products ||--o{ product_reviews : "recibe"
    products ||--o{ catalog_product_selections : "seleccionado_en"

    blog_categories ||--o{ blog_posts : "clasifica"

    users {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar phone
        enum role "admin | user | auditor | customer"
        enum status "active | suspended"
        varchar profile_image_url
        json subscription
        varchar auth_token
        timestamp created_at
    }

    palettes {
        int id PK
        int user_id FK
        varchar name
        varchar primary_color
        varchar secondary_color
        varchar background_color
        varchar text_color
        timestamp created_at
    }

    catalogs {
        int id PK
        int user_id FK
        int palette_id FK
        varchar uuid UK
        varchar title
        varchar slug UK
        text description
        varchar cover_image_url
        varchar logo_url
        json layout_data
        int theme_id
        enum status "draft | scheduled | published | archived"
        boolean is_public
        int views
        timestamp created_at
    }

    categories {
        int id PK
        int catalog_id FK
        varchar name
        timestamp created_at
    }

    products {
        int id PK
        int catalog_id FK
        int category_id FK
        varchar name
        text description
        decimal price
        decimal original_price
        boolean is_offer
        decimal offer_price
        enum status "available | out_of_stock | hidden"
        varchar image_url
        timestamp created_at
    }

    product_gallery {
        int id PK
        int product_id FK
        varchar image_url
    }

    product_reviews {
        int id PK
        int product_id FK
        varchar user_name
        int rating "1..5"
        text text
        timestamp created_at
    }

    orders {
        int id PK
        int user_id FK "nullable (invitado)"
        int catalog_id FK
        enum status "pending | processing | completed | cancelled"
        decimal total_amount
        varchar customer_name
        varchar customer_phone
        text customer_address
        json order_details
        timestamp created_at
    }

    notifications {
        int id PK
        int user_id FK
        text message
        varchar type
        boolean is_read
        timestamp created_at
    }

    store_settings {
        int user_id PK "FK -> users (1:1)"
        json settings
        timestamp updated_at
    }

    media {
        int id PK
        int user_id FK
        varchar filename
        varchar original_name
        varchar file_path
        varchar thumbnail_path
        int file_size
        varchar mime_type
        timestamp uploaded_at
    }

    catalog_versions {
        int id PK
        int catalog_id FK
        int version_number
        json layout_data
        json global_styles
        timestamp created_at
    }

    block_templates {
        int id PK
        int user_id FK
        varchar name
        json block_data
        varchar category
        timestamp created_at
    }

    catalog_product_selections {
        int id PK
        int catalog_id FK
        int product_id FK
        int sort_order
        timestamp created_at
    }

    blog_categories {
        int id PK
        varchar name
        varchar slug UK
        timestamp created_at
    }

    blog_posts {
        int id PK
        int category_id FK
        varchar title
        varchar slug UK
        text excerpt
        longtext content
        varchar cover_image
        boolean is_published
        timestamp created_at
    }
```

> Tablas sin relación (catálogos de configuración global): `themes`, `platform_settings`
> (clave‑valor) y `animated_books`. Se omiten del diagrama por no participar en la
> integridad referencial.

---

## Diccionario de tablas

| Tabla | Propósito | PK | FKs |
|-------|-----------|----|-----|
| `users` | Cuentas (Admin, Usuario, Auditor, cliente final) | `id` | — |
| `palettes` | Paletas de color reutilizables por usuario | `id` | `user_id → users` |
| `catalogs` | Catálogo / tienda de un usuario | `id` | `user_id → users`, `palette_id → palettes` |
| `categories` | Categorías dentro de un catálogo | `id` | `catalog_id → catalogs` |
| `products` | Productos del catálogo | `id` | `catalog_id → catalogs`, `category_id → categories` |
| `product_gallery` | Imágenes adicionales por producto | `id` | `product_id → products` |
| `product_reviews` | Reseñas y calificación (1‑5) | `id` | `product_id → products` |
| `orders` | Pedidos recibidos desde el catálogo | `id` | `catalog_id → catalogs`, `user_id → users` (nullable) |
| `notifications` | Notificaciones in‑app por usuario | `id` | `user_id → users` |
| `store_settings` | Configuración de tienda (1:1 con usuario) | `user_id` | `user_id → users` |
| `media` | Biblioteca de medios del usuario | `id` | `user_id → users` |
| `catalog_versions` | Historial de versiones del layout | `id` | `catalog_id → catalogs` |
| `block_templates` | Bloques guardados por el usuario | `id` | `user_id → users` |
| `catalog_product_selections` | Productos destacados manualmente en un catálogo | `id` | `catalog_id → catalogs`, `product_id → products` |
| `blog_categories` | Categorías del blog corporativo | `id` | — |
| `blog_posts` | Entradas del blog | `id` | `category_id → blog_categories` |
| `themes` | Temas visuales predefinidos / de usuario | `id` | `user_id → users` (nullable) |
| `platform_settings` | Configuración global (clave‑valor: PayPal, facturación…) | `setting_key` | — |
| `animated_books` | Contenido editorial animado | `id` | — |

---

## Notas de normalización (hasta 3FN)

1. **1FN** — todas las columnas son atómicas. Los datos con estructura variable
   (carrito de un pedido, variables CSS de un tema, configuración de tienda) se aíslan en
   columnas `JSON` dedicadas, no en listas separadas por comas.
2. **2FN** — no hay dependencias parciales:
   - Todas las tablas usan una **clave primaria simple** (`id` autoincremental), por lo que
     no existen claves compuestas de las que un atributo pueda depender parcialmente.
   - La relación N:M entre catálogo y producto destacado se resuelve con la tabla puente
     `catalog_product_selections`, cuyos atributos propios (`sort_order`) dependen de la
     combinación completa (`catalog_id`, `product_id`), no de una parte.
   - `store_settings` es una extensión 1:1 de `users`; su PK es `user_id` y su único
     atributo (`settings`) depende de esa clave completa.
3. **3FN** — no hay dependencias transitivas:
   - Ningún atributo no clave depende de otro atributo no clave. Los datos que "pertenecen"
     a otra entidad se referencian por FK, no se copian: un `product` guarda `catalog_id` y
     `category_id`, no el nombre del catálogo ni el de la categoría.
   - Las categorías se extraen a su propia tabla (`categories`) en lugar de repetir el
     nombre de categoría como texto en cada producto.
   - Los datos de contacto del negocio y su suscripción viven en `users` / `store_settings`,
     no duplicados en cada `catalog`.
   - `total_amount` en `orders` es un valor **calculado y congelado** en el momento de la
     compra (precio histórico), no una dependencia transitiva de los precios actuales de
     `products`; se documenta como dato transaccional, igual que el punto 4.
4. **Datos de "invitado" en `orders`** — `customer_name`, `customer_phone` y
   `customer_address` se guardan en el pedido a propósito: representan el estado del cliente
   **en el momento de la compra** (dato histórico), no un atributo actual de `users`. Por eso
   no se consideran redundancia sino *snapshot* transaccional.
