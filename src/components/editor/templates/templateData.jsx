import React from 'react';
import { Element } from '@craftjs/core';
import { Container } from '../craft/Container';
import { TextComponent } from '../craft/TextComponent';
import { HeadingComponent } from '../craft/HeadingComponent';
import { ButtonComponent } from '../craft/ButtonComponent';
import { ImageComponent } from '../craft/ImageComponent';
import { DividerComponent } from '../craft/DividerComponent';
import { SpacerComponent } from '../craft/SpacerComponent';
import { CarouselComponent } from '../craft/CarouselComponent';
import { IconComponent } from '../craft/IconComponent';
import { NavbarComponent } from '../craft/NavbarComponent';
import { ProductGridComponent } from '../craft/ProductGridComponent';

// Categories for the template library modal
export const templateCategories = [
  'Catálogos y Productos',
  'Cards',
  'Páginas',
  'Navbars',
  'Sidebars',
  'Headers',
  'Carouseles',
  'Footers',
  'Botones'
];

// Helper to map existing user products into template cards
const getMappedProducts = (existingProducts, fallbackList) => {
  if (existingProducts && existingProducts.length > 0) {
    return existingProducts.map((p, idx) => {
      const fallback = fallbackList[idx % fallbackList.length] || fallbackList[0];
      const priceNum = parseFloat(p.price) || 0;
      const offerPriceNum = parseFloat(p.offer_price) || 0;
      const isOffer = p.is_offer === 1 || p.is_offer === true || Boolean(p.offer_price);

      return {
        id: p.id || `prod-${idx}`,
        name: p.name || fallback.name,
        description: p.description || fallback.description,
        price: isOffer && offerPriceNum > 0 ? `$${offerPriceNum.toFixed(2)}` : `$${priceNum.toFixed(2)}`,
        originalPrice: isOffer && priceNum > 0 ? `$${priceNum.toFixed(2)}` : (p.original_price ? `$${parseFloat(p.original_price).toFixed(2)}` : fallback.originalPrice),
        image: p.image_url || p.imageUrl || fallback.image,
        badge: isOffer ? 'OFERTA ESPECIAL' : (p.category_name || fallback.badge || 'DESTACADO'),
        isOffer: isOffer
      };
    });
  }
  return fallbackList;
};

export const getTemplates = (catalogName = 'MiTienda', existingProducts = [], categories = []) => {
  // Category tab names from real categories or fallback
  const categoryTabs = categories && categories.length > 0
    ? ['Todos', ...categories.slice(0, 4).map(c => c.name || c.title || 'Categoría')]
    : ['Todos', 'Novedades', 'Más Vendidos', 'Ofertas'];

  // Default fallback products for diverse templates
  const luxuryFallbacks = [
    { name: 'Chronograph Gold Suiza', description: 'Movimiento automático, bisel cerámico y precisión artesanal.', price: '$4,500.00', badge: 'EDICIÓN LIMITADA', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80' },
    { name: 'Solitario Diamante 1.5ct', description: 'Oro blanco 18k con diamante central corte brillante VVS1.', price: '$8,900.00', badge: 'DIAMANTE CERTIFICADO', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80' },
    { name: 'Tourbillon Titanium Royal', description: 'Caja de titanio aeroespacial con cristal de zafiro antireflejante.', price: '$12,400.00', badge: 'TITANIO & ZAFIRO', image: 'https://images.unsplash.com/photo-1590736969955-71cc94801759?w=800&q=80' }
  ];

  const streetwearFallbacks = [
    { name: 'Retro Runner V3', description: 'Edición limitada con suela reactiva y acabados reflectantes.', price: '$189.00', badge: 'HOT DROP', image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&q=80' },
    { name: 'Cyber Heavy Hoodie', description: 'Algodón francés de 500 GSM con estampado serigráfico de alta densidad.', price: '$120.00', badge: 'BESTSELLER', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80' },
    { name: 'Tactical Cargo Pants', description: 'Tejido ripstop hidrorrepelente con múltiples bolsillos reforzados.', price: '$145.00', badge: 'NUEVO', image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80' },
    { name: 'Crossbody Tech Bag', description: 'Nylon balístico impermeable con hebillas magnéticas fidlock.', price: '$85.00', badge: 'ACCESORIO', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80' }
  ];

  const gourmetFallbacks = [
    { name: 'Tomahawk Angus Prime', description: 'Corte de 900g a las brasas con mantequilla de romero y papas rústicas.', price: '$48.00', badge: 'ESPECIALIDAD', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80' },
    { name: 'Pizza Tartufata & Prosciutto', description: 'Masa madre fermentada 48h, crema de trufa negra y rúcula fresca.', price: '$22.00', badge: 'FAVORITO', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80' },
    { name: 'Omakase Sushi Deluxe (24p)', description: 'Selección premium de salmón noruego, atún rojo, unagi y caviar.', price: '$39.00', badge: 'DELUXE', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80' },
    { name: 'Volcán Belga & Pistacho', description: 'Coulant de chocolate belga 70% con helado artesanal de pistacho.', price: '$14.00', badge: 'POSTRE', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800&q=80' }
  ];

  const ecoFallbacks = [
    { name: 'Serum Vitamina C + Ácido Hialurónico', description: 'Devuelve el brillo y la firmeza natural a tu piel en 14 días.', price: '$34.00', badge: 'BESTSELLER', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80' },
    { name: 'Crema Botánica de Lavanda & Karité', description: 'Nutrición profunda y efecto calmante para un despertar radiante.', price: '$42.00', badge: 'NOCHE', image: 'https://images.unsplash.com/photo-1608248597359-2169b9195b05?w=800&q=80' },
    { name: 'Mousse Limpiador Purificante', description: 'Remueve impurezas sin resecar ni alterar la barrera cutánea.', price: '$26.00', badge: 'LIMPIEZA', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80' }
  ];

  const nordicFallbacks = [
    { name: 'Sofá Modular Nórdico 3P', description: 'Tapizado en lino hidrófugo con patas en madera de roble natural.', price: '$890.00', badge: 'SALA', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80' },
    { name: 'Mesa de Centro Roble Macizo', description: 'Acabado satinado mate con protección contra manchas y arañazos.', price: '$320.00', badge: 'DISEÑO', image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800&q=80' },
    { name: 'Lámpara de Pie Minimalista LED', description: 'Luz cálida regulable con estructura de aluminio anodizado.', price: '$180.00', badge: 'ILUMINACIÓN', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80' }
  ];

  const flashFallbacks = [
    { name: 'Audífonos Hi-Fi Noise Cancelling', description: 'Cancelación de ruido activa y hasta 40 horas de batería continua.', price: '$149.00', originalPrice: '$299.00', badge: '50% OFF', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80' },
    { name: 'Smart TV 65" 4K QLED', description: 'Procesador cuántico con tasa de refresco 120Hz y Dolby Vision.', price: '$499.00', originalPrice: '$899.00', badge: '45% OFF', image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80' },
    { name: 'Consola Gaming Next-Gen 1TB', description: 'Gráficos ray-tracing en 4K real a 60fps con disco SSD ultra veloz.', price: '$389.00', originalPrice: '$599.00', badge: '35% OFF', image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80' }
  ];

  // Map products using existing catalog items if available
  const mappedLuxury = getMappedProducts(existingProducts, luxuryFallbacks);
  const mappedStreetwear = getMappedProducts(existingProducts, streetwearFallbacks);
  const mappedGourmet = getMappedProducts(existingProducts, gourmetFallbacks);
  const mappedEco = getMappedProducts(existingProducts, ecoFallbacks);
  const mappedNordic = getMappedProducts(existingProducts, nordicFallbacks);
  const mappedFlash = getMappedProducts(existingProducts, flashFallbacks);

  // Single card mapped products
  const firstProd = mappedLuxury[0] || luxuryFallbacks[0];
  const secondProd = mappedStreetwear[1] || mappedStreetwear[0] || streetwearFallbacks[0];
  const thirdProd = mappedEco[2] || mappedEco[0] || ecoFallbacks[0];

  return [
    // ==========================================
    // CATÁLOGOS Y SECCIONES DE PRODUCTOS
    // ==========================================

    // 1. PLANTILLA CON TABS DE CATEGORÍAS (PÍLDORAS MODERNAS)
    {
      id: 'cat_tabs_1',
      category: 'Catálogos y Productos',
      name: 'Catálogo con Tabs de Categorías (Píldoras Modernas)',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="#f8fafc" width="100%" alignItems="center">
          <Element is={TextComponent} text="EXPLORA NUESTRO CATÁLOGO" fontSize="13px" fontWeight="bold" color="#2563eb" margin="0 0 10px 0" textAlign="center" />
          <Element is={HeadingComponent} text="Colección Destacada" fontSize="38px" fontWeight="900" color="#0f172a" margin="0 0 15px 0" textAlign="center" />
          <Element is={TextComponent} text="Selecciona una categoría para explorar todos los productos disponibles." fontSize="16px" color="#64748b" margin="0 0 35px 0" textAlign="center" />

          {/* Category Tabs Bar */}
          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="12px" flexWrap="wrap" background="transparent" padding="0" margin="0 0 40px 0">
            {categoryTabs.map((tab, idx) => (
              <Element 
                key={idx}
                is={ButtonComponent} 
                text={tab} 
                backgroundColor={idx === 0 ? '#2563eb' : '#ffffff'} 
                textColor={idx === 0 ? '#ffffff' : '#475569'} 
                border={idx === 0 ? 'none' : '1px solid #e2e8f0'} 
                borderRadius="50px" 
                padding="10px 24px" 
                fontSize="14px"
                fontWeight="bold"
              />
            ))}
          </Element>

          {/* Dynamic Product Cards Grid */}
          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="25px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedLuxury.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="300px" background="#ffffff" border="1px solid #e2e8f0" borderRadius="16px" padding="0" boxShadow="0 10px 20px -5px rgba(0,0,0,0.05)" overflow="hidden">
                <Element is={ImageComponent} imageUrl={prod.image} width="100%" borderRadius="16px 16px 0 0" />
                <Element canvas is={Container} padding="20px" background="transparent">
                  <Element is={TextComponent} text={prod.badge} fontSize="11px" fontWeight="bold" color="#2563eb" margin="0 0 6px 0" />
                  <Element is={HeadingComponent} text={prod.name} fontSize="18px" fontWeight="bold" color="#0f172a" margin="0 0 8px 0" />
                  <Element is={TextComponent} text={prod.description} fontSize="13px" color="#64748b" margin="0 0 15px 0" />
                  <Element is={HeadingComponent} text={prod.price} fontSize="20px" fontWeight="900" color="#0f172a" margin="0 0 15px 0" />
                  <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#2563eb" textColor="#ffffff" width="100%" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // 2. GRID INTELIGENTE AUTO-SINCRONIZADO
    {
      id: 'cat_grid_auto',
      category: 'Catálogos y Productos',
      name: 'Grid de Productos Auto-Sincronizado (En Vivo)',
      element: (
        <Element canvas is={Container} padding="50px 30px" background="#ffffff" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Todos los Productos" fontSize="36px" fontWeight="900" color="#111827" margin="0 0 10px 0" textAlign="center" />
          <Element is={TextComponent} text="Descubre todos nuestros artículos con disponibilidad en tiempo real." fontSize="16px" color="#6b7280" margin="0 0 35px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={12} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-6" showImage={true} showName={true} showPrice={true} showBadge={true} showButton={true} />
        </Element>
      )
    },

    // 3. DARK LUXURY (Joyería / Moda de Lujo)
    {
      id: 'cat1',
      category: 'Catálogos y Productos',
      name: 'Joyería & Relojes de Lujo (Dark Luxury)',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="#09090b" width="100%" alignItems="center">
          <Element is={IconComponent} icon="FiAward" size={32} color="#d97706" bgShape="circle" bgColor="#27272a" padding="12px" margin="0 0 15px 0" />
          <Element is={TextComponent} text="ALTA CALIDAD & EXCLUSIVIDAD" fontSize="13px" fontWeight="bold" color="#d97706" margin="0 0 10px 0" textAlign="center" />
          <Element is={HeadingComponent} text="Colección Exclusiva" fontSize="42px" fontWeight="900" color="#ffffff" margin="0 0 15px 0" textAlign="center" />
          <Element is={TextComponent} text="Productos seleccionados de primera calidad con acabados excepcionales." fontSize="16px" color="#a1a1aa" margin="0 0 45px 0" textAlign="center" />

          {/* Product Cards Row */}
          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="25px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedLuxury.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="320px" background="#18181b" border="1px solid #27272a" borderRadius="16px" padding="0">
                <Element is={ImageComponent} imageUrl={prod.image} width="100%" borderRadius="16px 16px 0 0" />
                <Element canvas is={Container} padding="20px" background="transparent">
                  <Element is={TextComponent} text={prod.badge} fontSize="11px" fontWeight="bold" color="#fbbf24" margin="0 0 8px 0" />
                  <Element is={HeadingComponent} text={prod.name} fontSize="20px" fontWeight="bold" color="#ffffff" margin="0 0 8px 0" />
                  <Element is={TextComponent} text={prod.description} fontSize="13px" color="#a1a1aa" margin="0 0 15px 0" />
                  <Element is={HeadingComponent} text={prod.price} fontSize="22px" fontWeight="900" color="#fbbf24" margin="0 0 15px 0" />
                  <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#d97706" textColor="#ffffff" width="100%" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // 4. STREETWEAR DROP
    {
      id: 'cat2',
      category: 'Catálogos y Productos',
      name: 'Streetwear & Sneakers (Urban Drop)',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="#000000" width="100%" alignItems="center">
          <Element canvas is={Container} flexDirection="row" justifyContent="space-between" alignItems="center" width="100%" background="transparent" padding="0 10px 30px 10px" flexWrap="wrap" gap="15px">
            <Element canvas is={Container} background="transparent" padding="0">
              <Element is={HeadingComponent} text="NOVEDADES & LANZAMIENTOS" fontSize="36px" fontWeight="900" color="#ffffff" margin="0 0 5px 0" />
              <Element is={TextComponent} text="Stock disponible para entrega inmediata. Envíos a todo el país." fontSize="14px" color="#ec4899" />
            </Element>
            <Element is={ButtonComponent} text="Ver Todo" icon="FiArrowRight" iconPosition="right" backgroundColor="#ec4899" textColor="#ffffff" />
          </Element>

          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="20px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedStreetwear.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="260px" background="#111111" border="1px solid #222222" borderRadius="12px" padding="0">
                <Element is={ImageComponent} imageUrl={prod.image} width="100%" borderRadius="12px 12px 0 0" />
                <Element canvas is={Container} padding="15px" background="transparent">
                  <Element is={HeadingComponent} text={prod.name} fontSize="18px" fontWeight="bold" color="#ffffff" margin="0 0 5px 0" />
                  <Element is={HeadingComponent} text={prod.price} fontSize="20px" fontWeight="900" color="#ec4899" margin="0 0 15px 0" />
                  <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#ffffff" textColor="#000000" width="100%" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // 5. MENÚ GOURMET / RESTAURANTE
    {
      id: 'cat3',
      category: 'Catálogos y Productos',
      name: 'Menú Digital Gourmet & Restaurante',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="#18181b" width="100%" alignItems="center">
          <Element is={IconComponent} icon="FiHeart" size={32} color="#f59e0b" bgShape="circle" bgColor="#27272a" padding="12px" margin="0 0 15px 0" />
          <Element is={TextComponent} text="NUESTRAS ESPECIALIDADES" fontSize="13px" fontWeight="bold" color="#f59e0b" margin="0 0 10px 0" textAlign="center" />
          <Element is={HeadingComponent} text="Menú Destacado" fontSize="40px" fontWeight="900" color="#ffffff" margin="0 0 15px 0" textAlign="center" />
          <Element is={TextComponent} text="Preparados con ingredientes frescos de la más alta calidad gastronómica." fontSize="16px" color="#a1a1aa" margin="0 0 45px 0" textAlign="center" />

          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="30px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedGourmet.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="48%" minWidth="300px" background="#27272a" borderRadius="16px" padding="0" flexDirection="row" overflow="hidden">
                <Element is={ImageComponent} imageUrl={prod.image} width="40%" />
                <Element canvas is={Container} width="60%" padding="20px" background="transparent" justifyContent="center">
                  <Element is={HeadingComponent} text={prod.name} fontSize="20px" fontWeight="bold" color="#ffffff" margin="0 0 8px 0" />
                  <Element is={TextComponent} text={prod.description} fontSize="13px" color="#a1a1aa" margin="0 0 12px 0" />
                  <Element is={HeadingComponent} text={prod.price} fontSize="22px" fontWeight="900" color="#10b981" margin="0 0 12px 0" />
                  <Element is={ButtonComponent} text="Pedir por WhatsApp" icon="FiPhone" backgroundColor="#10b981" textColor="#ffffff" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // 6. SKINCARE & BOTÁNICA (ECO-BEAUTY)
    {
      id: 'cat4',
      category: 'Catálogos y Productos',
      name: 'Skincare & Belleza Botánica (Eco-Beauty)',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="#fffaf5" width="100%" alignItems="center">
          <Element is={IconComponent} icon="FiHeart" size={32} color="#059669" bgShape="circle" bgColor="#ecfdf5" padding="12px" margin="0 0 15px 0" />
          <Element is={TextComponent} text="PRODUCTOS NATURALES SELECCIONADOS" fontSize="13px" fontWeight="bold" color="#059669" margin="0 0 10px 0" textAlign="center" />
          <Element is={HeadingComponent} text="Cuidado y Bienestar Natural" fontSize="40px" fontWeight="900" color="#1c1917" margin="0 0 15px 0" textAlign="center" />
          <Element is={TextComponent} text="Fórmulas puras, orgánicas y elaboradas pensando en tu salud." fontSize="16px" color="#78716c" margin="0 0 45px 0" textAlign="center" />

          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="25px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedEco.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="320px" background="#ffffff" border="1px solid #f3f4f6" borderRadius="16px" padding="0" boxShadow="0 10px 25px -5px rgba(0,0,0,0.05)">
                <Element is={ImageComponent} imageUrl={prod.image} width="100%" borderRadius="16px 16px 0 0" />
                <Element canvas is={Container} padding="25px" background="transparent">
                  <Element is={TextComponent} text={prod.badge} fontSize="11px" fontWeight="bold" color="#059669" margin="0 0 8px 0" />
                  <Element is={HeadingComponent} text={prod.name} fontSize="18px" fontWeight="bold" color="#1c1917" margin="0 0 8px 0" />
                  <Element is={TextComponent} text={prod.description} fontSize="13px" color="#78716c" margin="0 0 15px 0" />
                  <Element is={HeadingComponent} text={prod.price} fontSize="22px" fontWeight="900" color="#059669" margin="0 0 15px 0" />
                  <Element is={ButtonComponent} text="Añadir a mi Carrito" icon="FiShoppingBag" backgroundColor="#059669" textColor="#ffffff" width="100%" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // 7. MUEBLES & DISEÑO NÓRDICO
    {
      id: 'cat5',
      category: 'Catálogos y Productos',
      name: 'Muebles & Diseño Nórdico (Living Space)',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="#f5f5f4" width="100%" alignItems="center">
          <Element is={TextComponent} text="DISEÑO ELEGANTE & FUNCIONAL" fontSize="13px" fontWeight="bold" color="#78716c" margin="0 0 10px 0" textAlign="center" />
          <Element is={HeadingComponent} text="Espacios que Inspiran Calma" fontSize="40px" fontWeight="900" color="#1c1917" margin="0 0 15px 0" textAlign="center" />
          <Element is={TextComponent} text="Mobiliario y decoración fabricados con los más altos estándares de calidad." fontSize="16px" color="#78716c" margin="0 0 45px 0" textAlign="center" />

          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="25px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedNordic.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="320px" background="#ffffff" borderRadius="12px" padding="0" border="1px solid #e7e5e4">
                <Element is={ImageComponent} imageUrl={prod.image} width="100%" borderRadius="12px 12px 0 0" />
                <Element canvas is={Container} padding="20px" background="transparent">
                  <Element is={HeadingComponent} text={prod.name} fontSize="18px" fontWeight="bold" color="#1c1917" margin="0 0 8px 0" />
                  <Element is={TextComponent} text={prod.description} fontSize="13px" color="#78716c" margin="0 0 15px 0" />
                  <Element is={HeadingComponent} text={prod.price} fontSize="22px" fontWeight="900" color="#1c1917" margin="0 0 15px 0" />
                  <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#1c1917" textColor="#ffffff" width="100%" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // 8. FLASH SALE & DESCUENTOS
    {
      id: 'cat8',
      category: 'Catálogos y Productos',
      name: 'Flash Sale & Descuentos de Temporada',
      element: (
        <Element canvas is={Container} padding="60px 30px" background="linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)" width="100%" alignItems="center">
          <Element is={IconComponent} icon="FiZap" size={36} color="#facc15" bgShape="circle" bgColor="rgba(250, 204, 21, 0.2)" padding="12px" margin="0 0 15px 0" />
          <Element is={HeadingComponent} text="OFERTAS FLASH DE TEMPORADA" fontSize="38px" fontWeight="900" color="#facc15" margin="0 0 10px 0" textAlign="center" />
          <Element is={TextComponent} text="Aprovecha los mejores precios por tiempo limitado hasta agotar existencias." fontSize="16px" color="#e0e7ff" margin="0 0 45px 0" textAlign="center" />

          <Element canvas is={Container} flexDirection="row" justifyContent="center" gap="25px" flexWrap="wrap" background="transparent" padding="0" width="100%">
            {mappedFlash.map((prod, idx) => (
              <Element key={idx} canvas is={Container} width="320px" background="#ffffff" borderRadius="16px" padding="0">
                <Element is={ImageComponent} imageUrl={prod.image} width="100%" borderRadius="16px 16px 0 0" />
                <Element canvas is={Container} padding="20px" background="transparent">
                  <Element is={TextComponent} text={prod.badge} fontSize="11px" fontWeight="bold" color="#ef4444" margin="0 0 5px 0" />
                  <Element is={HeadingComponent} text={prod.name} fontSize="18px" fontWeight="bold" color="#111827" margin="0 0 8px 0" />
                  <Element canvas is={Container} flexDirection="row" alignItems="center" gap="10px" background="transparent" padding="0" margin="0 0 15px 0">
                    <Element is={HeadingComponent} text={prod.price} fontSize="24px" fontWeight="900" color="#ef4444" margin="0" />
                    {prod.originalPrice && (
                      <Element is={TextComponent} text={prod.originalPrice} fontSize="16px" color="#9ca3af" textDecoration="line-through" margin="0" />
                    )}
                  </Element>
                  <Element is={ButtonComponent} text="Aprovechar Oferta" icon="FiZap" backgroundColor="#ef4444" textColor="#ffffff" width="100%" />
                </Element>
              </Element>
            ))}
          </Element>
        </Element>
      )
    },

    // PREMIUM TEMPLATES (Catálogos y Productos)
    {
      id: 'premium_cat_1',
      category: 'Catálogos y Productos',
      name: 'Catálogo Minimalista Elite (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 40px" background="#ffffff" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Colección Elite" fontSize="42px" fontWeight="300" color="#111827" margin="0 0 10px 0" textAlign="center" />
          <Element is={DividerComponent} width="60px" color="var(--primary)" thickness="3px" margin="0 auto 30px" />
          <Element is={TextComponent} text="Diseño elegante y espacioso para resaltar cada detalle de tus productos premium." fontSize="16px" color="#6b7280" margin="0 0 50px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-8" cardRadius="0px" cardBgColor="#f9fafb" margin="0px" padding="0px" titleColor="#111827" priceColor="#111827" buttonBgColor="#111827" buttonTextColor="#ffffff" buttonRadius="0px" showViewAllBtn={true} viewAllBtnBgColor="#111827" viewAllBtnTextColor="#ffffff" viewAllBtnText="Ver Colección Completa" />
        </Element>
      )
    },
    {
      id: 'premium_cat_2',
      category: 'Catálogos y Productos',
      name: 'Catálogo Dark Mode (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 20px" background="#0f172a" width="100%" alignItems="center">
          <Element is={Container} width="100%" maxWidth="800px" margin="0 auto 50px" alignItems="center">
            <Element is={TextComponent} text="OFERTAS EXCLUSIVAS" fontSize="12px" fontWeight="bold" color="var(--primary)" margin="0 0 8px 0" textAlign="center" />
            <Element is={HeadingComponent} text="Edición Nocturna" fontSize="48px" fontWeight="900" color="#ffffff" margin="0 0 15px 0" textAlign="center" />
            <Element is={TextComponent} text="Un diseño envolvente que hace resaltar las imágenes vibrantes de tus productos." fontSize="18px" color="#94a3b8" margin="0" textAlign="center" />
          </Element>
          <Element is={ProductGridComponent} source="all" limit={8} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-6" cardRadius="12px" cardBgColor="#1e293b" titleColor="#f8fafc" priceColor="#60a5fa" buttonBgColor="var(--primary)" buttonTextColor="#ffffff" buttonRadius="8px" margin="0px" padding="0px" showViewAllBtn={true} viewAllBtnBgColor="var(--primary)" viewAllBtnTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_cat_3',
      category: 'Catálogos y Productos',
      name: 'Escaparate Asimétrico (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="60px 20px" background="#fdfcfb" width="100%" alignItems="flex-start">
          <Element is={Container} flexDirection="row" width="100%" alignItems="center" justifyContent="space-between" margin="0 0 40px 0">
            <Element is={Container} width="50%">
              <Element is={HeadingComponent} text="Novedades" fontSize="40px" fontWeight="800" color="#1c1917" margin="0 0 10px 0" />
              <Element is={TextComponent} text="Descubre lo último en tendencias." fontSize="16px" color="#78716c" margin="0" />
            </Element>
            <Element is={Container} width="50%" alignItems="flex-end">
              <Element is={ButtonComponent} text="Explorar Catálogo →" backgroundColor="transparent" color="#1c1917" borderRadius="0px" padding="10px 0" />
            </Element>
          </Element>
          <Element is={ProductGridComponent} source="all" limit={4} colsDesktop="2" colsTablet="2" colsMobile="1" gap="gap-12" cardRadius="24px" cardBgColor="#ffffff" margin="0px" padding="0px" showViewAllBtn={false} />
        </Element>
      )
    },
    {
      id: 'premium_cat_4',
      category: 'Catálogos y Productos',
      name: 'Boutique Elegante (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="100px 30px" background="#fffbeb" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Boutique" fontSize="56px" fontWeight="normal" color="#78350f" margin="0 0 20px 0" textAlign="center" />
          <Element is={DividerComponent} width="100px" color="#d97706" thickness="1px" margin="0 auto 40px" />
          <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-10" cardRadius="4px" cardBgColor="#ffffff" titleColor="#78350f" priceColor="#b45309" buttonBgColor="#92400e" buttonTextColor="#ffffff" buttonRadius="4px" margin="0px" padding="0px" showViewAllBtn={false} />
        </Element>
      )
    },
    {
      id: 'premium_cat_5',
      category: 'Catálogos y Productos',
      name: 'Catálogo Neumórfico (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="60px 20px" background="#e0e5ec" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Tendencias" fontSize="36px" fontWeight="bold" color="#475569" margin="0 0 40px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-8" cardRadius="20px" cardBgColor="#e0e5ec" titleColor="#334155" priceColor="#0f172a" buttonBgColor="#3b82f6" buttonTextColor="#ffffff" buttonRadius="12px" margin="0px" padding="0px" showViewAllBtn={true} viewAllBtnBgColor="#475569" viewAllBtnTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_cat_6',
      category: 'Catálogos y Productos',
      name: 'Lujo Minimal (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#ffffff" width="100%">
          <Element is={Container} width="100%" margin="0 0 50px 0" alignItems="flex-start">
            <Element is={TextComponent} text="01 // CATÁLOGO" fontSize="11px" fontWeight="bold" color="#999999" margin="0 0 15px 0" />
            <Element is={HeadingComponent} text="Piezas Selectas" fontSize="48px" fontWeight="normal" color="#000000" margin="0" />
          </Element>
          <Element is={ProductGridComponent} source="all" limit={4} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-4" cardRadius="0px" cardBgColor="#fafafa" titleColor="#000000" priceColor="#666666" buttonBgColor="#000000" buttonTextColor="#ffffff" buttonRadius="0px" margin="0px" padding="0px" showViewAllBtn={true} viewAllBtnBgColor="#000000" viewAllBtnTextColor="#ffffff" viewAllBtnText="DESCUBRIR MÁS" />
        </Element>
      )
    },
    {
      id: 'premium_cat_7',
      category: 'Catálogos y Productos',
      name: 'Mosaico Creativo (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="40px 15px" background="#f3f4f6" width="100%">
          <Element is={Container} width="100%" padding="40px" background="var(--primary)" borderRadius="24px" margin="0 0 30px 0" alignItems="center">
            <Element is={HeadingComponent} text="Ofertas Especiales" fontSize="36px" fontWeight="900" color="#ffffff" margin="0 0 10px 0" textAlign="center" />
            <Element is={TextComponent} text="Descuentos exclusivos solo por hoy." fontSize="16px" color="#ffffff" margin="0" textAlign="center" />
          </Element>
          <Element is={ProductGridComponent} source="featured" limit={8} colsDesktop="4" colsTablet="3" colsMobile="2" gap="gap-3" cardRadius="16px" cardBgColor="#ffffff" titleColor="#1f2937" priceColor="var(--primary)" buttonBgColor="var(--primary)" buttonTextColor="#ffffff" buttonRadius="12px" margin="0px" padding="0px" showViewAllBtn={false} />
        </Element>
      )
    },
    {
      id: 'premium_cat_8',
      category: 'Catálogos y Productos',
      name: 'Estilo Revista (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="60px 0" background="#ffffff" width="100%">
          <Element is={Container} width="100%" padding="0 40px" margin="0 0 40px 0" border="none" alignItems="flex-start">
            <Element is={HeadingComponent} text="THE COLLECTION" fontSize="5vw" fontWeight="900" color="#000000" margin="0 0 10px 0" />
          </Element>
          <Element is={Container} padding="0 40px" width="100%">
            <Element is={ProductGridComponent} source="all" limit={3} colsDesktop="3" colsTablet="3" colsMobile="1" gap="gap-8" cardRadius="0px" cardBgColor="#ffffff" titleColor="#000000" priceColor="#000000" buttonBgColor="#000000" buttonTextColor="#ffffff" buttonRadius="0px" margin="0px" padding="0px" showViewAllBtn={false} />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_cat_9',
      category: 'Catálogos y Productos',
      name: 'Catálogo Pastel (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="70px 20px" background="#fdf4ff" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Dulzura & Estilo" fontSize="42px" fontWeight="bold" color="#86198f" margin="0 0 15px 0" textAlign="center" />
          <Element is={TextComponent} text="Lo más lindo para ti." fontSize="18px" color="#c026d3" margin="0 0 40px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-6" cardRadius="30px" cardBgColor="#ffffff" titleColor="#86198f" priceColor="#d946ef" buttonBgColor="#f0abfc" buttonTextColor="#701a75" buttonRadius="20px" margin="0px" padding="0px" showViewAllBtn={true} viewAllBtnBgColor="#d946ef" viewAllBtnTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_cat_10',
      category: 'Catálogos y Productos',
      name: 'Galería High-Tech (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="60px 20px" background="#000000" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="GEAR STORE" fontSize="50px" fontWeight="900" color="#00ffcc" margin="0 0 5px 0" textAlign="center" />
          <Element is={DividerComponent} width="100px" color="#00ffcc" thickness="4px" margin="0 auto 30px" />
          <Element is={ProductGridComponent} source="all" limit={8} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-5" cardRadius="8px" cardBgColor="#111111" titleColor="#ffffff" priceColor="#00ffcc" buttonBgColor="#00ffcc" buttonTextColor="#000000" buttonRadius="4px" margin="0px" padding="0px" showViewAllBtn={false} />
        </Element>
      )
    },

    // ==========================================
    // CARDS (Plantillas de Tarjetas Mapeadas con tus Productos)
    // ==========================================
    {
      id: 'c1',
      category: 'Cards',
      name: 'Card de Producto Elegante (Tus Productos)',
      element: (
        <Element canvas is={Container} width="300px" padding="0" background="#ffffff" border="1px solid #e5e7eb" borderRadius="12px" margin="20px" boxShadow="0 10px 25px -5px rgba(0,0,0,0.05)" overflow="hidden">
          <Element is={ImageComponent} imageUrl={firstProd.image} width="100%" borderRadius="12px 12px 0 0" />
          <Element canvas is={Container} padding="20px" background="transparent">
            <Element is={TextComponent} text={firstProd.badge} fontSize="11px" fontWeight="bold" color="#3b82f6" margin="0 0 5px 0" />
            <Element is={HeadingComponent} text={firstProd.name} fontSize="20px" fontWeight="bold" color="#111827" margin="0 0 5px 0" />
            <Element is={TextComponent} text={firstProd.description} fontSize="13px" color="#6b7280" margin="0 0 15px 0" />
            <Element is={HeadingComponent} text={firstProd.price} fontSize="24px" fontWeight="bold" color="#3b82f6" margin="0 0 15px 0" />
            <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#111827" textColor="#ffffff" width="100%" />
          </Element>
        </Element>
      )
    },
    {
      id: 'c4',
      category: 'Cards',
      name: 'Card Oscura Moderna (Tus Productos)',
      element: (
        <Element canvas is={Container} width="320px" padding="0" background="#1f2937" borderRadius="16px" margin="20px" overflow="hidden" border="1px solid #374151">
          <Element is={ImageComponent} imageUrl={secondProd.image} width="100%" borderRadius="16px 16px 0 0" />
          <Element canvas is={Container} padding="25px" background="transparent">
            <Element is={TextComponent} text={secondProd.badge} fontSize="10px" fontWeight="bold" color="#10b981" margin="0 0 8px 0" />
            <Element is={HeadingComponent} text={secondProd.name} fontSize="22px" fontWeight="bold" color="#ffffff" margin="0 0 10px 0" />
            <Element is={TextComponent} text={secondProd.description} fontSize="14px" color="#9ca3af" margin="0 0 15px 0" />
            <Element is={HeadingComponent} text={secondProd.price} fontSize="22px" fontWeight="900" color="#38bdf8" margin="0 0 15px 0" />
            <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#3b82f6" textColor="#ffffff" width="100%" />
          </Element>
        </Element>
      )
    },
    {
      id: 'c5',
      category: 'Cards',
      name: 'Card Horizontal con Imagen Lateral',
      element: (
        <Element canvas is={Container} width="450px" background="#ffffff" border="1px solid #e5e7eb" borderRadius="16px" padding="0" flexDirection="row" overflow="hidden" margin="20px">
          <Element is={ImageComponent} imageUrl={thirdProd.image} width="40%" />
          <Element canvas is={Container} width="60%" padding="20px" background="transparent" justifyContent="center">
            <Element is={TextComponent} text={thirdProd.badge} fontSize="10px" fontWeight="bold" color="#059669" margin="0 0 4px 0" />
            <Element is={HeadingComponent} text={thirdProd.name} fontSize="18px" fontWeight="bold" color="#111827" margin="0 0 6px 0" />
            <Element is={TextComponent} text={thirdProd.description} fontSize="12px" color="#6b7280" margin="0 0 10px 0" />
            <Element is={HeadingComponent} text={thirdProd.price} fontSize="20px" fontWeight="900" color="#059669" margin="0 0 10px 0" />
            <Element is={ButtonComponent} text="Comprar" icon="FiShoppingBag" backgroundColor="#059669" textColor="#ffffff" width="100%" />
          </Element>
        </Element>
      )
    },
    {
      id: 'c2',
      category: 'Cards',
      name: 'Card Testimonial de Cliente',
      element: (
        <Element canvas is={Container} width="350px" padding="30px" background="#f9fafb" borderRadius="16px" margin="20px" border="1px solid #f3f4f6">
          <Element is={TextComponent} text='"El mejor producto que he comprado este año. La calidad superó mis expectativas y la entrega fue súper rápida."' fontSize="15px" color="#374151" fontStyle="italic" margin="0 0 20px 0" />
          <Element canvas is={Container} flexDirection="row" alignItems="center" padding="0" background="transparent" gap="15px">
            <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80" width="48px" borderRadius="50%" />
            <Element canvas is={Container} padding="0" background="transparent">
              <Element is={HeadingComponent} text="María González" fontSize="15px" fontWeight="bold" color="#111827" margin="0" />
              <Element is={TextComponent} text="Cliente Verificado" fontSize="12px" color="#6b7280" margin="0" />
            </Element>
          </Element>
        </Element>
      )
    },
    {
      id: 'c3',
      category: 'Cards',
      name: 'Card de Servicio con Ícono',
      element: (
        <Element canvas is={Container} width="280px" padding="30px 20px" background="#ffffff" border="1px solid #f3f4f6" borderRadius="12px" alignItems="center" margin="20px" boxShadow="0 4px 6px -1px rgba(0,0,0,0.05)">
          <Element is={IconComponent} icon="FiTruck" size={36} color="#3b82f6" bgShape="circle" bgColor="#eff6ff" padding="16px" margin="0 0 20px 0" />
          <Element is={HeadingComponent} text="Envío Rápido y Seguro" fontSize="18px" color="#1f2937" margin="0 0 10px 0" />
          <Element is={TextComponent} text="Entregamos tus pedidos a domicilio en menos de 24 a 48 horas." fontSize="13px" textAlign="center" color="#6b7280" />
        </Element>
      )
    },

    // ==========================================
    // PÁGINAS COMPLETAS (Landing Pages)
    // ==========================================
    {
      id: 'p1',
      category: 'Páginas',
      name: 'Landing E-commerce Tech Pro',
      element: (
        <Element canvas is={Container} padding="0" background="#ffffff" width="100%">
          {/* Nav */}
          <Element canvas is={Container} padding="15px 40px" background="#111827" flexDirection="row" justifyContent="space-between" alignItems="center">
            <Element is={HeadingComponent} text={catalogName} fontSize="24px" fontWeight="900" color="#ffffff" margin="0" />
            <Element is={ButtonComponent} text="Ver Catálogo" icon="FiShoppingBag" backgroundColor="transparent" textColor="#ffffff" />
          </Element>
          
          {/* Hero Section */}
          <Element canvas is={Container} padding="80px 40px" background="linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)" flexDirection="row" alignItems="center" justifyContent="space-between" flexWrap="wrap">
            <Element canvas is={Container} width="50%" padding="20px" background="transparent" minWidth="300px">
              <Element is={TextComponent} text="NUEVA GENERACIÓN" fontSize="14px" fontWeight="bold" color="#3b82f6" margin="0 0 10px 0" />
              <Element is={HeadingComponent} text="El Futuro en tus Manos." fontSize="54px" textAlign="left" fontWeight="900" color="#111827" margin="0 0 20px 0" lineHeight="1.1" />
              <Element is={TextComponent} text="Descubre la línea de productos más avanzada jamás creada. Rendimiento extremo, diseño minimalista." fontSize="18px" textAlign="left" color="#4b5563" margin="0 0 40px 0" />
              <Element canvas is={Container} flexDirection="row" gap="15px" padding="0" background="transparent">
                 <Element is={ButtonComponent} text="Comprar Ahora" icon="FiShoppingCart" backgroundColor="#111827" textColor="#ffffff" padding="16px 32px" />
                 <Element is={ButtonComponent} text="Ver Detalles" backgroundColor="transparent" textColor="#111827" border="2px solid #111827" padding="16px 32px" />
              </Element>
            </Element>
            <Element canvas is={Container} width="40%" padding="20px" background="transparent" minWidth="300px">
              <Element is={ImageComponent} imageUrl={firstProd.image} width="100%" borderRadius="20px" />
            </Element>
          </Element>

          {/* Features */}
          <Element canvas is={Container} padding="80px 40px" background="#ffffff" alignItems="center">
            <Element is={HeadingComponent} text="¿Por qué elegirnos?" fontSize="36px" fontWeight="bold" color="#111827" margin="0 0 60px 0" />
            <Element canvas is={Container} flexDirection="row" justifyContent="space-between" gap="30px" flexWrap="wrap" background="transparent" padding="0">
              <Element canvas is={Container} width="30%" minWidth="250px" padding="30px" background="#f9fafb" borderRadius="16px" alignItems="center">
                <Element is={IconComponent} icon="FiZap" size={36} color="#eab308" bgShape="circle" bgColor="#fef9c3" padding="16px" margin="0 0 20px 0" />
                <Element is={HeadingComponent} text="Envío Ultra Rápido" fontSize="20px" fontWeight="bold" color="#111827" margin="0 0 10px 0" textAlign="center" />
                <Element is={TextComponent} text="Recibe tu producto en menos de 24 horas a nivel nacional." fontSize="15px" color="#6b7280" textAlign="center" />
              </Element>
              <Element canvas is={Container} width="30%" minWidth="250px" padding="30px" background="#f9fafb" borderRadius="16px" alignItems="center">
                <Element is={IconComponent} icon="FiShield" size={36} color="#3b82f6" bgShape="circle" bgColor="#eff6ff" padding="16px" margin="0 0 20px 0" />
                <Element is={HeadingComponent} text="Garantía de Satisfacción" fontSize="20px" fontWeight="bold" color="#111827" margin="0 0 10px 0" textAlign="center" />
                <Element is={TextComponent} text="Protección total y garantía directa de fábrica en todos los artículos." fontSize="15px" color="#6b7280" textAlign="center" />
              </Element>
              <Element canvas is={Container} width="30%" minWidth="250px" padding="30px" background="#f9fafb" borderRadius="16px" alignItems="center">
                <Element is={IconComponent} icon="FiAward" size={36} color="#8b5cf6" bgShape="circle" bgColor="#f5f3ff" padding="16px" margin="0 0 20px 0" />
                <Element is={HeadingComponent} text="Calidad Premium" fontSize="20px" fontWeight="bold" color="#111827" margin="0 0 10px 0" textAlign="center" />
                <Element is={TextComponent} text="Materiales de primera que garantizan la máxima durabilidad." fontSize="15px" color="#6b7280" textAlign="center" />
              </Element>
            </Element>
          </Element>
        </Element>
      )
    },

    // ==========================================
    // NAVBARS
    // ==========================================
    {
      id: 'n1',
      category: 'Navbars',
      name: 'Navbar E-commerce Moderno (Móvil + Desktop)',
      element: (
        <Element 
          is={NavbarComponent} 
          logoText={catalogName} 
          backgroundColor="#ffffff" 
          textColor="#111827" 
          showButton={true} 
          buttonText="Mi Pedido" 
          buttonBgColor="#2563eb" 
          buttonTextColor="#ffffff"
          links={[
            { id: '1', label: 'Inicio', type: 'url', target: '#' },
            { id: '2', label: 'Catálogo', type: 'url', target: '#' },
            { id: '3', label: 'Ofertas', type: 'url', target: '#' },
            { id: '4', label: 'Contacto', type: 'url', target: '#' }
          ]}
        />
      )
    },
    {
      id: 'n2',
      category: 'Navbars',
      name: 'Navbar Minimalista Boutique (Moda)',
      element: (
        <Element 
          is={NavbarComponent} 
          logoText={catalogName} 
          backgroundColor="#fafafa" 
          textColor="#1c1917" 
          showButton={true} 
          buttonText="Colección" 
          buttonBgColor="#1c1917" 
          buttonTextColor="#ffffff"
          links={[
            { id: '1', label: 'Novedades', type: 'url', target: '#' },
            { id: '2', label: 'Lookbook', type: 'url', target: '#' },
            { id: '3', label: 'Boutique', type: 'url', target: '#' },
            { id: '4', label: 'Nosotros', type: 'url', target: '#' }
          ]}
        />
      )
    },
    {
      id: 'n3',
      category: 'Navbars',
      name: 'Navbar Oscuro Cyber Tech',
      element: (
        <Element 
          is={NavbarComponent} 
          logoText={catalogName} 
          backgroundColor="#09090b" 
          textColor="#f8fafc" 
          showButton={true} 
          buttonText="Explorar Tech" 
          buttonBgColor="#38bdf8" 
          buttonTextColor="#09090b"
          links={[
            { id: '1', label: 'Dispositivos', type: 'url', target: '#' },
            { id: '2', label: 'Audio & Hi-Fi', type: 'url', target: '#' },
            { id: '3', label: 'Smart Home', type: 'url', target: '#' },
            { id: '4', label: 'Garantía', type: 'url', target: '#' }
          ]}
        />
      )
    },

    // ==========================================
    // HEADERS
    // ==========================================
    {
      id: 'h1',
      category: 'Headers',
      name: 'Hero Minimalista Claro',
      element: (
        <Element canvas is={Container} padding="60px 20px" background="#ffffff" alignItems="center" justifyContent="center">
          <Element is={HeadingComponent} text={`Bienvenido a ${catalogName}`} fontSize="48px" textAlign="center" fontWeight="900" color="#111827" margin="0 0 20px 0" />
          <Element is={TextComponent} text="Descubre todos nuestros productos exclusivos con los mejores precios y envíos rápidos." fontSize="18px" textAlign="center" color="#4b5563" margin="0 0 30px 0" />
          <Element is={ButtonComponent} text="Ver Catálogo" icon="FiShoppingCart" backgroundColor="#3B82F6" textColor="#ffffff" padding="15px 30px" borderRadius="30px" />
        </Element>
      )
    },
    {
      id: 'h2',
      category: 'Headers',
      name: 'Hero Oscuro Impactante',
      element: (
        <Element canvas is={Container} padding="80px 20px" background="#111827" alignItems="center" justifyContent="center">
          <Element is={HeadingComponent} text="Nueva Colección Exclusiva" fontSize="56px" textAlign="center" fontWeight="900" color="#ffffff" margin="0 0 20px 0" />
          <Element is={TextComponent} text="Estilo, calidad y elegancia en cada uno de nuestros productos." fontSize="20px" textAlign="center" color="#9ca3af" margin="0 0 40px 0" />
          <Element is={ButtonComponent} text="Explorar Ahora" icon="FiArrowRight" iconPosition="right" backgroundColor="#10b981" textColor="#ffffff" padding="16px 36px" borderRadius="8px" />
        </Element>
      )
    },
    {
      id: 'h3',
      category: 'Headers',
      name: 'Hero Dividido (Texto + Producto)',
      element: (
        <Element canvas is={Container} padding="50px 20px" background="#f9fafb" flexDirection="row" alignItems="center" justifyContent="space-between" flexWrap="wrap">
          <Element canvas is={Container} width="50%" padding="20px" background="transparent" minWidth="280px">
            <Element is={HeadingComponent} text="Calidad que Marca la Diferencia" fontSize="42px" textAlign="left" fontWeight="800" color="#1f2937" margin="0 0 20px 0" />
            <Element is={TextComponent} text="Los mejores artículos para ti, ahora con atención personalizada y envíos garantizados." fontSize="16px" textAlign="left" color="#6b7280" margin="0 0 30px 0" />
            <Element is={ButtonComponent} text="Comprar Ahora" icon="FiShoppingBag" backgroundColor="#000000" textColor="#ffffff" padding="12px 24px" borderRadius="6px" />
          </Element>
          <Element canvas is={Container} width="45%" padding="20px" background="transparent" alignItems="center" minWidth="280px">
            <Element is={ImageComponent} imageUrl={firstProd.image} width="100%" borderRadius="16px" />
          </Element>
        </Element>
      )
    },

    // ==========================================
    // CAROUSELES
    // ==========================================
    {
      id: 'cr1',
      category: 'Carouseles',
      name: 'Slider E-commerce Básico',
      element: (
        <Element is={CarouselComponent} images={[
          { id: '1', url: firstProd.image, alt: 'Slide 1' },
          { id: '2', url: secondProd.image, alt: 'Slide 2' },
          { id: '3', url: thirdProd.image, alt: 'Slide 3' }
        ]} height="400px" />
      )
    },
    {
      id: 'cr2',
      category: 'Carouseles',
      name: 'Slider Hero Pantalla Completa',
      element: (
        <Element is={CarouselComponent} images={[
          { id: '1', url: firstProd.image, alt: 'Slide 1' },
          { id: '2', url: secondProd.image, alt: 'Slide 2' }
        ]} height="550px" />
      )
    },

    // ==========================================
    // SIDEBARS
    // ==========================================
    {
      id: 'sb1',
      category: 'Sidebars',
      name: 'Sidebar E-commerce Filtros',
      element: (
        <Element canvas is={Container} padding="30px 20px" background="#ffffff" width="280px" border="1px solid #e5e7eb" borderRadius="12px">
          <Element is={HeadingComponent} text="Categorías" fontSize="18px" fontWeight="bold" color="#111827" margin="0 0 15px 0" />
          <Element is={ButtonComponent} text="Toda la tienda" backgroundColor="transparent" textColor="#4b5563" padding="10px 0" textAlign="left" width="100%" />
          <Element is={ButtonComponent} text="Electrónica" backgroundColor="transparent" textColor="#4b5563" padding="10px 0" textAlign="left" width="100%" />
          <Element is={ButtonComponent} text="Ropa y Moda" backgroundColor="transparent" textColor="#4b5563" padding="10px 0" textAlign="left" width="100%" />
          <Element is={ButtonComponent} text="Hogar y Jardín" backgroundColor="transparent" textColor="#4b5563" padding="10px 0" textAlign="left" width="100%" />
          
          <Element is={SpacerComponent} height="20px" />
          <Element is={DividerComponent} color="#e5e7eb" />
          <Element is={SpacerComponent} height="20px" />
          
          <Element is={HeadingComponent} text="Filtrar por Precio" fontSize="18px" fontWeight="bold" color="#111827" margin="0 0 15px 0" />
          <Element is={ButtonComponent} text="Menos de $50" backgroundColor="transparent" textColor="#4b5563" padding="8px 0" textAlign="left" width="100%" />
          <Element is={ButtonComponent} text="$50 - $100" backgroundColor="transparent" textColor="#4b5563" padding="8px 0" textAlign="left" width="100%" />
          <Element is={ButtonComponent} text="Más de $100" backgroundColor="transparent" textColor="#4b5563" padding="8px 0" textAlign="left" width="100%" />
        </Element>
      )
    },
    {
      id: 'sb2',
      category: 'Sidebars',
      name: 'Sidebar Blog / Artículos',
      element: (
        <Element canvas is={Container} padding="30px" background="#f8fafc" width="300px" borderRadius="16px">
          <Element is={HeadingComponent} text="Buscar" fontSize="16px" fontWeight="bold" color="#0f172a" margin="0 0 10px 0" />
          <Element is={ButtonComponent} text="Buscar artículos..." backgroundColor="#ffffff" textColor="#94a3b8" padding="12px 15px" textAlign="left" width="100%" border="1px solid #e2e8f0" borderRadius="8px" />
          
          <Element is={SpacerComponent} height="30px" />
          
          <Element is={HeadingComponent} text="Últimos Posts" fontSize="16px" fontWeight="bold" color="#0f172a" margin="0 0 15px 0" />
          <Element is={TextComponent} text="• Tendencias 2024 en tecnología" fontSize="14px" color="#3b82f6" margin="0 0 10px 0" />
          <Element is={TextComponent} text="• Cómo elegir el mejor producto" fontSize="14px" color="#3b82f6" margin="0 0 10px 0" />
          <Element is={TextComponent} text="• Entrevista exclusiva con creadores" fontSize="14px" color="#3b82f6" margin="0 0 10px 0" />
          
          <Element is={SpacerComponent} height="30px" />
          
          <Element is={HeadingComponent} text="Etiquetas Populares" fontSize="16px" fontWeight="bold" color="#0f172a" margin="0 0 15px 0" />
          <Element canvas is={Container} flexDirection="row" gap="10px" flexWrap="wrap" background="transparent" padding="0">
            <Element is={ButtonComponent} text="Tech" backgroundColor="#e2e8f0" textColor="#475569" padding="5px 12px" borderRadius="20px" fontSize="12px" />
            <Element is={ButtonComponent} text="Lifestyle" backgroundColor="#e2e8f0" textColor="#475569" padding="5px 12px" borderRadius="20px" fontSize="12px" />
            <Element is={ButtonComponent} text="Ofertas" backgroundColor="#e2e8f0" textColor="#475569" padding="5px 12px" borderRadius="20px" fontSize="12px" />
          </Element>
        </Element>
      )
    },
    {
      id: 'sb3',
      category: 'Sidebars',
      name: 'Sidebar Perfil de Usuario',
      element: (
        <Element canvas is={Container} padding="40px 20px" background="#111827" width="280px" borderRadius="16px" alignItems="center">
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&q=80" width="80px" borderRadius="50%" margin="0 0 15px 0" />
          <Element is={HeadingComponent} text="Carlos Mendoza" fontSize="18px" fontWeight="bold" color="#ffffff" margin="0 0 5px 0" textAlign="center" />
          <Element is={TextComponent} text="Premium Member" fontSize="13px" color="#3b82f6" margin="0 0 30px 0" textAlign="center" />
          
          <Element is={ButtonComponent} text="Mi Cuenta" icon="FiUser" backgroundColor="transparent" textColor="#ffffff" width="100%" textAlign="left" padding="12px" />
          <Element is={ButtonComponent} text="Mis Pedidos" icon="FiShoppingBag" backgroundColor="transparent" textColor="#9ca3af" width="100%" textAlign="left" padding="12px" />
          <Element is={ButtonComponent} text="Favoritos" icon="FiHeart" backgroundColor="transparent" textColor="#9ca3af" width="100%" textAlign="left" padding="12px" />
          <Element is={ButtonComponent} text="Configuración" icon="FiSettings" backgroundColor="transparent" textColor="#9ca3af" width="100%" textAlign="left" padding="12px" />
          
          <Element is={SpacerComponent} height="30px" />
          <Element is={DividerComponent} color="#374151" />
          <Element is={SpacerComponent} height="20px" />
          
          <Element is={ButtonComponent} text="Cerrar Sesión" icon="FiLogOut" backgroundColor="transparent" textColor="#ef4444" width="100%" textAlign="left" padding="12px" />
        </Element>
      )
    },
    {
      id: 'sb4',
      category: 'Sidebars',
      name: 'Sidebar Minimalista Nav',
      element: (
        <Element canvas is={Container} padding="40px 30px" background="#ffffff" width="250px" height="100%" borderRight="1px solid #f3f4f6" justifyContent="space-between">
          <Element canvas is={Container} padding="0" background="transparent">
            <Element is={HeadingComponent} text={catalogName} fontSize="22px" fontWeight="900" color="#111827" margin="0 0 50px 0" />
            <Element is={ButtonComponent} text="Inicio" backgroundColor="transparent" textColor="#111827" fontSize="18px" fontWeight="bold" padding="15px 0" textAlign="left" />
            <Element is={ButtonComponent} text="Catálogo" backgroundColor="transparent" textColor="#6b7280" fontSize="16px" padding="15px 0" textAlign="left" />
            <Element is={ButtonComponent} text="Nosotros" backgroundColor="transparent" textColor="#6b7280" fontSize="16px" padding="15px 0" textAlign="left" />
            <Element is={ButtonComponent} text="Contacto" backgroundColor="transparent" textColor="#6b7280" fontSize="16px" padding="15px 0" textAlign="left" />
          </Element>
          
          <Element canvas is={Container} padding="0" background="transparent" flexDirection="row" gap="15px">
            <Element is={IconComponent} icon="FiInstagram" size={20} color="#111827" />
            <Element is={IconComponent} icon="FiTwitter" size={20} color="#111827" />
            <Element is={IconComponent} icon="FiFacebook" size={20} color="#111827" />
          </Element>
        </Element>
      )
    },

    // ==========================================
    // FOOTERS
    // ==========================================
    {
      id: 'f1',
      category: 'Footers',
      name: 'Footer Clásico 4 Columnas',
      element: (
        <Element canvas is={Container} padding="60px 40px" background="#111827" flexDirection="row" justifyContent="space-between" flexWrap="wrap" gap="40px">
          <Element canvas is={Container} width="22%" minWidth="200px" padding="0" background="transparent">
            <Element is={HeadingComponent} text={catalogName} fontSize="24px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Tu tienda de confianza para productos exclusivos y envíos rápidos." fontSize="14px" color="#9ca3af" />
          </Element>
          <Element canvas is={Container} width="22%" minWidth="200px" padding="0" background="transparent">
            <Element is={HeadingComponent} text="Enlaces Rápidos" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Inicio" fontSize="14px" color="#9ca3af" margin="0 0 8px 0" />
            <Element is={TextComponent} text="Catálogo" fontSize="14px" color="#9ca3af" margin="0 0 8px 0" />
            <Element is={TextComponent} text="Ofertas" fontSize="14px" color="#9ca3af" margin="0 0 8px 0" />
          </Element>
          <Element canvas is={Container} width="22%" minWidth="200px" padding="0" background="transparent">
            <Element is={HeadingComponent} text="Soporte" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Preguntas Frecuentes" fontSize="14px" color="#9ca3af" margin="0 0 8px 0" />
            <Element is={TextComponent} text="Garantías" fontSize="14px" color="#9ca3af" margin="0 0 8px 0" />
            <Element is={TextComponent} text="Contacto" fontSize="14px" color="#9ca3af" margin="0 0 8px 0" />
          </Element>
          <Element canvas is={Container} width="22%" minWidth="200px" padding="0" background="transparent">
            <Element is={HeadingComponent} text="Newsletter" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Suscríbete para recibir ofertas exclusivas." fontSize="14px" color="#9ca3af" margin="0 0 15px 0" />
            <Element is={ButtonComponent} text="Suscribirse" icon="FiMail" backgroundColor="#3b82f6" textColor="#ffffff" />
          </Element>
        </Element>
      )
    },
    {
      id: 'f2',
      category: 'Footers',
      name: 'Footer Minimalista 1 Línea',
      element: (
        <Element canvas is={Container} padding="30px 40px" background="#f9fafb" flexDirection="row" justifyContent="space-between" alignItems="center" border="1px 0 0 0 solid #e5e7eb">
          <Element is={TextComponent} text={`© 2026 ${catalogName}. Todos los derechos reservados.`} fontSize="14px" color="#6b7280" />
          <Element canvas is={Container} flexDirection="row" gap="20px" background="transparent" padding="0">
            <Element is={TextComponent} text="Términos" fontSize="14px" color="#6b7280" />
            <Element is={TextComponent} text="Privacidad" fontSize="14px" color="#6b7280" />
          </Element>
        </Element>
      )
    },

    // ==========================================
    // BOTONES
    // ==========================================
    {
      id: 'b1',
      category: 'Botones',
      name: 'Botón Primario con Carrito',
      element: (
        <Element canvas is={Container} background="transparent" padding="10px">
          <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#3b82f6" textColor="#ffffff" borderRadius="6px" padding="12px 24px" />
        </Element>
      )
    },
    {
      id: 'b2',
      category: 'Botones',
      name: 'Botón WhatsApp Directo',
      element: (
        <Element canvas is={Container} background="transparent" padding="10px">
          <Element is={ButtonComponent} text="Chatear por WhatsApp" icon="FiPhone" backgroundColor="#25D366" textColor="#ffffff" borderRadius="50px" padding="14px 32px" />
        </Element>
      )
    },
    {
      id: 'b3',
      category: 'Botones',
      name: 'Botón Ghost (Borde)',
      element: (
        <Element canvas is={Container} background="transparent" padding="10px">
          <Element is={ButtonComponent} text="Ver Catálogo" icon="FiArrowRight" iconPosition="right" backgroundColor="transparent" textColor="#4f46e5" border="2px solid #4f46e5" borderRadius="6px" padding="12px 24px" />
        </Element>
      )
    },
    // ==========================================
    // NAVBARS (Premium)
    // ==========================================
    {
      id: 'premium_nav_1',
      category: 'Navbars',
      name: 'Navbar Isla Flotante (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" background="transparent" padding="20px" alignItems="center">
          <Element canvas is={Container} width="100%" maxWidth="1200px" padding="0" borderRadius="24px" overflow="hidden" boxShadow="0 20px 40px -10px rgba(0,0,0,0.1)">
            <Element is={NavbarComponent} logoText="MiTienda" backgroundColor="#ffffff" textColor="#111827" sticky={false} showButton={true} buttonText="Comprar" buttonBgColor="#111827" buttonTextColor="#ffffff" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_nav_2',
      category: 'Navbars',
      name: 'Navbar Minimalista Oscuro (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0">
          <Element is={NavbarComponent} logoText="DARK.MODE" backgroundColor="#0a0a0a" textColor="#ffffff" sticky={true} showButton={true} buttonText="Únete" buttonBgColor="#333333" buttonTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_nav_3',
      category: 'Navbars',
      name: 'Navbar E-commerce Neón (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" borderBottom="2px solid #00ffcc">
          <Element is={NavbarComponent} logoText="TECH STORE" backgroundColor="#000000" textColor="#00ffcc" sticky={true} showButton={true} buttonText="Ver Catálogo" buttonBgColor="#00ffcc" buttonTextColor="#000000" />
        </Element>
      )
    },
    {
      id: 'premium_nav_4',
      category: 'Navbars',
      name: 'Elegancia Botánica (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" boxShadow="0 4px 6px -1px rgba(0,0,0,0.05)">
          <Element is={NavbarComponent} logoText="Botanica" backgroundColor="#f0fdf4" textColor="#14532d" sticky={true} showButton={true} buttonText="Reservar" buttonBgColor="#166534" buttonTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_nav_5',
      category: 'Navbars',
      name: 'Transparente Minimal (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" background="linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)">
          <Element is={NavbarComponent} logoText="LUXURY" backgroundColor="transparent" textColor="#ffffff" sticky={false} showButton={false} />
        </Element>
      )
    },
    {
      id: 'premium_nav_6',
      category: 'Navbars',
      name: 'Corporativa Gold (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" borderBottom="1px solid #fde047">
          <Element is={NavbarComponent} logoText="ELITE CORP" backgroundColor="#1e293b" textColor="#fef08a" sticky={true} showButton={true} buttonText="Contacto" buttonBgColor="#ca8a04" buttonTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_nav_7',
      category: 'Navbars',
      name: 'Solid Brand (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0">
          <Element is={NavbarComponent} logoText="BRAND" backgroundColor="var(--primary)" textColor="#ffffff" sticky={true} showButton={true} buttonText="Ingresar" buttonBgColor="#ffffff" buttonTextColor="var(--primary)" />
        </Element>
      )
    },
    {
      id: 'premium_nav_8',
      category: 'Navbars',
      name: 'Pastel Soft (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="15px 0" background="#fdf4ff">
          <Element is={NavbarComponent} logoText="Sweet Bakery" backgroundColor="transparent" textColor="#86198f" sticky={false} showButton={true} buttonText="Hacer Pedido" buttonBgColor="#d946ef" buttonTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_nav_9',
      category: 'Navbars',
      name: 'Alto Contraste (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" borderBottom="4px solid #000000">
          <Element is={NavbarComponent} logoText="BRUTALIST" backgroundColor="#fbbf24" textColor="#000000" sticky={true} showButton={true} buttonText="LET'S GO" buttonBgColor="#000000" buttonTextColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_nav_10',
      category: 'Navbars',
      name: 'Oferta Destacada (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" background="#ffffff">
          <Element canvas is={Container} width="100%" padding="8px" background="#ef4444" alignItems="center">
             <Element is={TextComponent} text="🔥 ENVÍO GRATIS EN COMPRAS MAYORES A $50 🔥" fontSize="12px" fontWeight="bold" color="#ffffff" margin="0" textAlign="center" />
          </Element>
          <Element is={NavbarComponent} logoText="PromoStore" backgroundColor="#ffffff" textColor="#111827" sticky={true} showButton={true} buttonText="Comprar" buttonBgColor="#111827" buttonTextColor="#ffffff" />
        </Element>
      )
    },
    // ==========================================
    // HEADERS (Premium)
    // ==========================================
    {
      id: 'premium_header_1',
      category: 'Headers',
      name: 'Header Inmersivo (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="150px 20px" background="linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url(https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80) center/cover" alignItems="center" justifyContent="center">
          <Element is={TextComponent} text="NUEVA COLECCIÓN" fontSize="14px" fontWeight="bold" color="#fbbf24" margin="0 0 15px 0" />
          <Element is={HeadingComponent} text="Diseño Sin Límites." fontSize="72px" fontWeight="900" color="#ffffff" margin="0 0 20px 0" textAlign="center" lineHeight="1.1" />
          <Element is={TextComponent} text="Explora el catálogo premium más exclusivo de la temporada." fontSize="20px" color="#e5e7eb" margin="0 0 40px 0" textAlign="center" />
          <Element is={ButtonComponent} text="Explorar Catálogo" icon="FiArrowRight" iconPosition="right" backgroundColor="#fbbf24" textColor="#000000" padding="16px 36px" fontSize="18px" borderRadius="50px" />
        </Element>
      )
    },
    {
      id: 'premium_header_2',
      category: 'Headers',
      name: 'Header Split Screen (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" background="#ffffff" flexDirection="row" alignItems="stretch" flexWrap="wrap">
          <Element canvas is={Container} width="50%" minWidth="300px" padding="100px 50px" background="#f8fafc" justifyContent="center" alignItems="flex-start">
            <Element is={HeadingComponent} text="Estilo Vanguardista" fontSize="56px" fontWeight="800" color="#0f172a" margin="0 0 20px 0" lineHeight="1.1" />
            <Element is={TextComponent} text="Reinventamos la forma en que interactúas con los productos. Calidad garantizada." fontSize="18px" color="#475569" margin="0 0 40px 0" />
            <Element canvas is={Container} flexDirection="row" gap="15px" padding="0" background="transparent">
              <Element is={ButtonComponent} text="Comprar Ahora" backgroundColor="#0f172a" textColor="#ffffff" />
              <Element is={ButtonComponent} text="Ver Colección" backgroundColor="transparent" textColor="#0f172a" border="1px solid #0f172a" />
            </Element>
          </Element>
          <Element canvas is={Container} width="50%" minWidth="300px" padding="0" background="url(https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80) center/cover min-height:400px" />
        </Element>
      )
    },
    {
      id: 'premium_header_3',
      category: 'Headers',
      name: 'Header Elegancia Clásica (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="120px 20px" background="#fffbeb" alignItems="center">
          <Element is={HeadingComponent} text="ELEGANCE" fontSize="80px" fontWeight="normal" color="#78350f" margin="0 0 20px 0" textAlign="center" />
          <Element is={DividerComponent} width="80px" color="#d97706" thickness="2px" margin="0 auto 30px" />
          <Element is={TextComponent} text="Donde la tradición se encuentra con el diseño contemporáneo." fontSize="18px" color="#92400e" fontStyle="italic" margin="0 0 40px 0" textAlign="center" />
          <Element is={ButtonComponent} text="Descubrir" backgroundColor="transparent" textColor="#78350f" border="1px solid #78350f" padding="12px 40px" borderRadius="0px" />
        </Element>
      )
    },
    {
      id: 'premium_header_4',
      category: 'Headers',
      name: 'Header Impacto Gigante (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="150px 20px" background="#111827" alignItems="flex-start">
          <Element is={HeadingComponent} text="PIENSA" fontSize="9vw" fontWeight="900" color="#ffffff" margin="0 0 -20px 0" lineHeight="1" />
          <Element is={HeadingComponent} text="EN GRANDE" fontSize="9vw" fontWeight="900" color="transparent" margin="0 0 30px 0" lineHeight="1" />
          <Element is={TextComponent} text="La mejor tienda de tecnología para creativos y profesionales." fontSize="20px" color="#9ca3af" margin="0 0 40px 0" />
          <Element is={ButtonComponent} text="Empieza Aquí" icon="FiChevronRight" iconPosition="right" backgroundColor="#3b82f6" textColor="#ffffff" />
        </Element>
      )
    },
    {
      id: 'premium_header_5',
      category: 'Headers',
      name: 'Header Glass Card (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="100px 20px" background="url(https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1600&q=80) center/cover" alignItems="center">
          <Element canvas is={Container} width="100%" maxWidth="700px" padding="50px" background="rgba(255, 255, 255, 0.15)" borderRadius="24px" boxShadow="0 8px 32px 0 rgba(0, 0, 0, 0.3)" border="1px solid rgba(255, 255, 255, 0.18)" alignItems="center">
            <Element is={HeadingComponent} text="Tecnología de Punta" fontSize="48px" fontWeight="bold" color="#ffffff" margin="0 0 20px 0" textAlign="center" />
            <Element is={TextComponent} text="Renueva tu equipo con nuestras ofertas exclusivas." fontSize="18px" color="#f8fafc" margin="0 0 30px 0" textAlign="center" />
            <Element is={ButtonComponent} text="Comprar Ahora" backgroundColor="#ffffff" textColor="#000000" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_header_6',
      category: 'Headers',
      name: 'Header Neón Grid (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="120px 20px" background="#050505" alignItems="center" borderBottom="1px solid #1f1f1f">
          <Element is={IconComponent} icon="FiCpu" size={48} color="#a855f7" bgShape="circle" bgColor="rgba(168, 85, 247, 0.1)" padding="20px" margin="0 0 30px 0" />
          <Element is={HeadingComponent} text="CYBER STORE" fontSize="64px" fontWeight="900" color="#a855f7" margin="0 0 20px 0" textAlign="center" />
          <Element is={TextComponent} text="Hardware y periféricos para setups profesionales." fontSize="20px" color="#737373" margin="0 0 40px 0" textAlign="center" />
          <Element is={ButtonComponent} text="ENTRAR" backgroundColor="transparent" textColor="#a855f7" border="2px solid #a855f7" borderRadius="4px" padding="14px 48px" fontWeight="900" />
        </Element>
      )
    },
    {
      id: 'premium_header_7',
      category: 'Headers',
      name: 'Header E-commerce Pro (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="80px 5%" background="#ffffff" flexDirection="row" alignItems="center" flexWrap="wrap">
          <Element canvas is={Container} width="50%" minWidth="300px" padding="20px" background="transparent">
            <Element canvas is={Container} flexDirection="row" alignItems="center" gap="5px" background="transparent" padding="0" margin="0 0 15px 0">
              <Element is={IconComponent} icon="FiStar" size={16} color="#fbbf24" /><Element is={IconComponent} icon="FiStar" size={16} color="#fbbf24" /><Element is={IconComponent} icon="FiStar" size={16} color="#fbbf24" /><Element is={IconComponent} icon="FiStar" size={16} color="#fbbf24" /><Element is={IconComponent} icon="FiStar" size={16} color="#fbbf24" />
              <Element is={TextComponent} text="4.9/5 de +2,000 clientes" fontSize="13px" color="#64748b" margin="0 0 0 10px" />
            </Element>
            <Element is={HeadingComponent} text="Tu tienda de confianza, ahora online." fontSize="48px" fontWeight="900" color="#0f172a" margin="0 0 20px 0" lineHeight="1.1" />
            <Element is={TextComponent} text="Miles de productos a precios imbatibles con envíos en 24h." fontSize="18px" color="#64748b" margin="0 0 30px 0" />
            <Element canvas is={Container} flexDirection="row" gap="15px" padding="0" background="transparent">
              <Element is={ButtonComponent} text="Ir a la Tienda" backgroundColor="#2563eb" textColor="#ffffff" />
            </Element>
          </Element>
          <Element canvas is={Container} width="50%" minWidth="300px" padding="20px" background="transparent">
            <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=800&q=80" width="100%" borderRadius="16px" boxShadow="0 25px 50px -12px rgba(0,0,0,0.25)" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_header_8',
      category: 'Headers',
      name: 'Header Asimétrico (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="100px 5%" background="#f3f4f6" flexDirection="row" alignItems="center" flexWrap="wrap">
          <Element canvas is={Container} width="40%" padding="0" background="transparent" zIndex="10" position="relative" right="-50px">
            <Element canvas is={Container} background="#ffffff" padding="40px" borderRadius="0px" boxShadow="0 20px 25px -5px rgba(0,0,0,0.1)">
              <Element is={HeadingComponent} text="Mobiliario de Diseño" fontSize="42px" fontWeight="bold" color="#111827" margin="0 0 20px 0" />
              <Element is={TextComponent} text="Descubre la colección de verano y renueva tu hogar." fontSize="16px" color="#6b7280" margin="0 0 30px 0" />
              <Element is={ButtonComponent} text="Explorar" backgroundColor="#111827" textColor="#ffffff" borderRadius="0px" />
            </Element>
          </Element>
          <Element canvas is={Container} width="60%" padding="0" background="transparent">
            <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&q=80" width="100%" borderRadius="0px" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_header_9',
      category: 'Headers',
      name: 'Header Promo Explosiva (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="80px 20px" background="linear-gradient(45deg, #ef4444, #f97316)" alignItems="center">
          <Element canvas is={Container} background="#ffffff" padding="8px 20px" borderRadius="50px" margin="0 0 25px 0">
            <Element is={TextComponent} text="⏳ SOLO POR 48 HORAS" fontSize="14px" fontWeight="900" color="#ef4444" margin="0" />
          </Element>
          <Element is={HeadingComponent} text="HASTA 70% OFF" fontSize="72px" fontWeight="900" color="#ffffff" margin="0 0 10px 0" textAlign="center" />
          <Element is={TextComponent} text="Liquidación total de inventario. Todo debe irse." fontSize="24px" fontWeight="bold" color="#ffedd5" margin="0 0 40px 0" textAlign="center" />
          <Element is={ButtonComponent} text="APROVECHAR OFERTAS" backgroundColor="#111827" textColor="#ffffff" padding="20px 48px" fontSize="20px" fontWeight="900" borderRadius="100px" />
        </Element>
      )
    },
    {
      id: 'premium_header_10',
      category: 'Headers',
      name: 'Header Soft Gradient (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="160px 20px" background="linear-gradient(120deg, #e0c3fc 0%, #8ec5fc 100%)" alignItems="center">
          <Element is={HeadingComponent} text="Bienestar & Armonía" fontSize="56px" fontWeight="bold" color="#ffffff" margin="0 0 20px 0" textAlign="center" />
          <Element is={TextComponent} text="Cuidamos de ti con productos 100% orgánicos." fontSize="20px" color="#ffffff" margin="0 0 40px 0" textAlign="center" />
          <Element is={ButtonComponent} text="Conoce Más" backgroundColor="#ffffff" textColor="#8ec5fc" borderRadius="50px" padding="14px 40px" />
        </Element>
      )
    },
    // ==========================================
    // FOOTERS (Premium)
    // ==========================================
    {
      id: 'premium_footer_1',
      category: 'Footers',
      name: 'Footer Dark Corporate (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="60px 5%" background="#111827" flexDirection="row" flexWrap="wrap" gap="20px">
          <Element canvas is={Container} width="30%" minWidth="250px" background="transparent" padding="0">
            <Element is={HeadingComponent} text="CORPORATION" fontSize="24px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Innovando el futuro desde el presente. Soluciones tecnológicas para todos." fontSize="14px" color="#9ca3af" />
          </Element>
          <Element canvas is={Container} width="20%" minWidth="150px" background="transparent" padding="0">
            <Element is={HeadingComponent} text="Empresa" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Sobre Nosotros" fontSize="14px" color="#9ca3af" margin="0 0 10px 0" />
            <Element is={TextComponent} text="Carreras" fontSize="14px" color="#9ca3af" margin="0 0 10px 0" />
            <Element is={TextComponent} text="Contacto" fontSize="14px" color="#9ca3af" margin="0 0 10px 0" />
          </Element>
          <Element canvas is={Container} width="20%" minWidth="150px" background="transparent" padding="0">
            <Element is={HeadingComponent} text="Legal" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Términos" fontSize="14px" color="#9ca3af" margin="0 0 10px 0" />
            <Element is={TextComponent} text="Privacidad" fontSize="14px" color="#9ca3af" margin="0 0 10px 0" />
          </Element>
          <Element canvas is={Container} width="100%" padding="20px 0 0 0" background="transparent" borderTop="1px solid #374151" margin="30px 0 0 0">
            <Element is={TextComponent} text="© 2026 Corporation. Todos los derechos reservados." fontSize="12px" color="#6b7280" textAlign="center" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_footer_2',
      category: 'Footers',
      name: 'Footer Social Tech (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="80px 20px" background="#f8fafc" alignItems="center">
          <Element is={HeadingComponent} text="Únete a nuestra Newsletter" fontSize="32px" fontWeight="bold" color="#0f172a" margin="0 0 10px 0" textAlign="center" />
          <Element is={TextComponent} text="Recibe ofertas exclusivas y novedades antes que nadie." fontSize="16px" color="#64748b" margin="0 0 30px 0" textAlign="center" />
          <Element is={ButtonComponent} text="Suscribirse Ahora" backgroundColor="#3b82f6" textColor="#ffffff" borderRadius="50px" padding="14px 40px" />
          <Element is={DividerComponent} color="#e2e8f0" margin="40px 0" />
          <Element canvas is={Container} flexDirection="row" gap="20px" padding="0" background="transparent" justifyContent="center">
            <Element is={IconComponent} icon="FiTwitter" size={24} color="#64748b" />
            <Element is={IconComponent} icon="FiInstagram" size={24} color="#64748b" />
            <Element is={IconComponent} icon="FiFacebook" size={24} color="#64748b" />
            <Element is={IconComponent} icon="FiYoutube" size={24} color="#64748b" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_footer_3',
      category: 'Footers',
      name: 'Footer Brand Island (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="20px" background="transparent">
          <Element canvas is={Container} width="100%" padding="40px" background="#2563eb" borderRadius="30px" alignItems="center" flexDirection="row" flexWrap="wrap" justifyContent="space-between" boxShadow="0 25px 50px -12px rgba(37,99,235,0.25)">
             <Element is={HeadingComponent} text="BRAND." fontSize="36px" fontWeight="900" color="#ffffff" margin="0" />
             <Element canvas is={Container} flexDirection="row" gap="20px" padding="0" background="transparent">
               <Element is={TextComponent} text="Inicio" fontSize="14px" fontWeight="bold" color="#93c5fd" />
               <Element is={TextComponent} text="Productos" fontSize="14px" fontWeight="bold" color="#93c5fd" />
               <Element is={TextComponent} text="Ayuda" fontSize="14px" fontWeight="bold" color="#93c5fd" />
             </Element>
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_footer_4',
      category: 'Footers',
      name: 'Footer Elegancia Serif (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="80px 20px" background="#fffbeb" alignItems="center">
          <Element is={HeadingComponent} text="V I N T A G E" fontSize="24px" fontWeight="normal" color="#78350f" margin="0 0 20px 0" textAlign="center" />
          <Element is={DividerComponent} width="40px" color="#d97706" thickness="1px" margin="0 auto 20px" />
          <Element is={TextComponent} text="Hecho con amor y dedicación en los mejores talleres." fontSize="14px" color="#92400e" fontStyle="italic" margin="0 0 20px 0" textAlign="center" />
          <Element is={TextComponent} text="© 2026. All rights reserved." fontSize="12px" color="#b45309" textAlign="center" />
        </Element>
      )
    },
    {
      id: 'premium_footer_5',
      category: 'Footers',
      name: 'Footer Pastel Soft (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="60px 20px" background="#fdf4ff" alignItems="center">
          <Element is={IconComponent} icon="FiHeart" size={32} color="#d946ef" margin="0 0 20px 0" />
          <Element is={HeadingComponent} text="Gracias por tu visita" fontSize="24px" fontWeight="bold" color="#86198f" margin="0 0 10px 0" textAlign="center" />
          <Element is={TextComponent} text="Vuelve pronto para ver nuestras nuevas colecciones." fontSize="16px" color="#a21caf" margin="0 0 0 0" textAlign="center" />
        </Element>
      )
    },
    {
      id: 'premium_footer_6',
      category: 'Footers',
      name: 'Footer Brutalist (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="60px 20px" background="#fbbf24" borderTop="8px solid #000000" alignItems="flex-start">
          <Element is={HeadingComponent} text="BRUTAL FOOTER" fontSize="48px" fontWeight="900" color="#000000" margin="0 0 20px 0" />
          <Element is={TextComponent} text="NO NOS HACEMOS RESPONSABLES DE LO QUE COMPRES." fontSize="18px" fontWeight="bold" color="#000000" margin="0 0 30px 0" />
          <Element is={ButtonComponent} text="BACK TO TOP" backgroundColor="#000000" textColor="#ffffff" borderRadius="0px" />
        </Element>
      )
    },
    {
      id: 'premium_footer_7',
      category: 'Footers',
      name: 'Footer Gradient Impact (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="60px 20px" background="linear-gradient(135deg, #667eea 0%, #764ba2 100%)" alignItems="center">
           <Element is={HeadingComponent} text="Ready to get started?" fontSize="36px" fontWeight="bold" color="#ffffff" margin="0 0 20px 0" textAlign="center" />
           <Element is={ButtonComponent} text="Get in Touch" backgroundColor="#ffffff" textColor="#764ba2" borderRadius="50px" padding="16px 48px" fontSize="18px" />
        </Element>
      )
    },
    {
      id: 'premium_footer_8',
      category: 'Footers',
      name: 'Footer E-commerce Pro (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="60px 5%" background="#ffffff" borderTop="1px solid #e5e7eb" flexDirection="row" flexWrap="wrap" gap="30px">
          <Element canvas is={Container} width="40%" minWidth="300px" background="transparent" padding="0">
            <Element is={HeadingComponent} text="TiendaOnline" fontSize="28px" fontWeight="900" color="#111827" margin="0 0 15px 0" />
            <Element is={TextComponent} text="La tienda líder en envíos rápidos y garantía de devolución al 100%." fontSize="15px" color="#6b7280" margin="0 0 20px 0" />
            <Element canvas is={Container} flexDirection="row" gap="10px" background="transparent" padding="0">
              <Element is={IconComponent} icon="FiCreditCard" size={24} color="#9ca3af" />
              <Element is={IconComponent} icon="FiTruck" size={24} color="#9ca3af" />
              <Element is={IconComponent} icon="FiShield" size={24} color="#9ca3af" />
            </Element>
          </Element>
          <Element canvas is={Container} width="20%" minWidth="150px" background="transparent" padding="0">
            <Element is={HeadingComponent} text="Categorías" fontSize="16px" fontWeight="bold" color="#111827" margin="0 0 15px 0" />
            <Element is={TextComponent} text="Ropa" fontSize="14px" color="#4b5563" margin="0 0 10px 0" />
            <Element is={TextComponent} text="Zapatos" fontSize="14px" color="#4b5563" margin="0 0 10px 0" />
            <Element is={TextComponent} text="Accesorios" fontSize="14px" color="#4b5563" margin="0 0 10px 0" />
          </Element>
          <Element canvas is={Container} width="20%" minWidth="150px" background="transparent" padding="0">
            <Element is={HeadingComponent} text="Ayuda" fontSize="16px" fontWeight="bold" color="#111827" margin="0 0 15px 0" />
            <Element is={TextComponent} text="FAQ" fontSize="14px" color="#4b5563" margin="0 0 10px 0" />
            <Element is={TextComponent} text="Soporte" fontSize="14px" color="#4b5563" margin="0 0 10px 0" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_footer_9',
      category: 'Footers',
      name: 'Footer Neón Dark (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="60px 20px" background="#000000" borderTop="2px solid #00ffcc" alignItems="center">
           <Element is={TextComponent} text="NEXT GEN SHOP" fontSize="24px" fontWeight="900" color="#00ffcc" margin="0 0 20px 0" textAlign="center" />
           <Element is={TextComponent} text="© 2077 CyberShop Matrix. All systems online." fontSize="12px" color="#333333" textAlign="center" />
        </Element>
      )
    },
    {
      id: 'premium_footer_10',
      category: 'Footers',
      name: 'Footer Elegancia Centrada (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="80px 20px" background="#fafafa" alignItems="center">
          <Element is={IconComponent} icon="FiAnchor" size={32} color="#1e293b" margin="0 0 20px 0" />
          <Element is={TextComponent} text="NAUTICA" fontSize="18px" fontWeight="bold" color="#1e293b" margin="0 0 30px 0" tracking="4px" />
          <Element canvas is={Container} flexDirection="row" gap="30px" background="transparent" padding="0" margin="0 0 40px 0">
            <Element is={TextComponent} text="COLLECTION" fontSize="12px" fontWeight="bold" color="#64748b" />
            <Element is={TextComponent} text="JOURNAL" fontSize="12px" fontWeight="bold" color="#64748b" />
            <Element is={TextComponent} text="CONTACT" fontSize="12px" fontWeight="bold" color="#64748b" />
          </Element>
          <Element is={TextComponent} text="2026. Diseñado para durar." fontSize="12px" color="#94a3b8" />
        </Element>
      )
    },
    // ==========================================
    // BOTONES (Premium)
    // ==========================================
    {
      id: 'premium_btn_1',
      category: 'Botones',
      name: 'Botón 3D Neo-Brutalista (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="transparent" padding="20px" alignItems="center">
          <Element is={ButtonComponent} text="COMPRAR YA" backgroundColor="#fbbf24" textColor="#000000" border="3px solid #000000" borderRadius="0px" padding="16px 40px" fontSize="20px" fontWeight="900" boxShadow="6px 6px 0px 0px #000000" />
        </Element>
      )
    },
    {
      id: 'premium_btn_2',
      category: 'Botones',
      name: 'Botón Glassmorphism (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="linear-gradient(45deg, #ff9a9e, #fecfef)" padding="40px" alignItems="center">
          <Element is={ButtonComponent} text="Explorar Estilos" backgroundColor="rgba(255,255,255,0.3)" textColor="#ffffff" border="1px solid rgba(255,255,255,0.5)" borderRadius="30px" padding="14px 36px" fontSize="16px" fontWeight="bold" boxShadow="0 8px 32px 0 rgba(0,0,0,0.1)" />
        </Element>
      )
    },
    {
      id: 'premium_btn_3',
      category: 'Botones',
      name: 'Botón Neón Cyberpunk (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="#000000" padding="40px" alignItems="center">
          <Element is={ButtonComponent} text="HACK SYSTEM" backgroundColor="transparent" textColor="#00ffcc" border="2px solid #00ffcc" borderRadius="0px" padding="16px 36px" fontSize="18px" fontWeight="900" boxShadow="0 0 15px 2px rgba(0, 255, 204, 0.4)" />
        </Element>
      )
    },
    {
      id: 'premium_btn_4',
      category: 'Botones',
      name: 'Botón Elegancia Gold (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="#1e293b" padding="40px" alignItems="center">
          <Element is={ButtonComponent} text="Reservar Cita" icon="FiCalendar" backgroundColor="transparent" textColor="#eab308" border="1px solid #eab308" borderRadius="0px" padding="14px 40px" fontSize="16px" />
        </Element>
      )
    },
    {
      id: 'premium_btn_5',
      category: 'Botones',
      name: 'Botón Gigante de Acción (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="transparent" padding="20px" alignItems="center">
          <Element is={ButtonComponent} text="Únete Ahora a la Revolución" icon="FiArrowRight" iconPosition="right" backgroundColor="#2563eb" textColor="#ffffff" borderRadius="16px" padding="24px 64px" fontSize="24px" fontWeight="900" boxShadow="0 20px 25px -5px rgba(37,99,235,0.3)" />
        </Element>
      )
    },
    {
      id: 'premium_btn_6',
      category: 'Botones',
      name: 'Botón Gradiente Insta (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="transparent" padding="20px" alignItems="center">
          <Element is={ButtonComponent} text="Síguenos en IG" icon="FiInstagram" backgroundColor="linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)" textColor="#ffffff" borderRadius="50px" padding="14px 36px" fontSize="16px" fontWeight="bold" />
        </Element>
      )
    },
    {
      id: 'premium_btn_7',
      category: 'Botones',
      name: 'Botón Soft Pastel Flotante (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="#f8fafc" padding="40px" alignItems="center">
          <Element is={ButtonComponent} text="Añadir al Carrito" icon="FiShoppingCart" backgroundColor="#fbcfe8" textColor="#be185d" borderRadius="100px" padding="16px 40px" fontSize="16px" fontWeight="bold" boxShadow="0 10px 15px -3px rgba(251,207,232,0.6)" />
        </Element>
      )
    },
    {
      id: 'premium_btn_8',
      category: 'Botones',
      name: 'Botón Minimalista Underline (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="transparent" padding="20px" alignItems="center">
          <Element is={ButtonComponent} text="Descubrir Más" backgroundColor="transparent" textColor="#111827" border="none" borderBottom="2px solid #111827" borderRadius="0px" padding="8px 0px" fontSize="16px" fontWeight="bold" />
        </Element>
      )
    },
    {
      id: 'premium_btn_9',
      category: 'Botones',
      name: 'Botón Retro Arcade (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="#e0e7ff" padding="40px" alignItems="center">
          <Element is={ButtonComponent} text="START GAME" backgroundColor="#ef4444" textColor="#ffffff" border="4px solid #7f1d1d" borderRadius="0px" padding="16px 32px" fontSize="20px" fontWeight="900" />
        </Element>
      )
    },
    {
      id: 'premium_btn_10',
      category: 'Botones',
      name: 'Botón Dark Mode Pulse (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} background="#111827" padding="40px" alignItems="center">
          <Element is={ButtonComponent} text="Ver Ofertas" icon="FiZap" backgroundColor="#374151" textColor="#fcd34d" border="1px solid #4b5563" borderRadius="8px" padding="14px 32px" fontSize="16px" fontWeight="bold" boxShadow="0 0 20px 0px rgba(252,211,77,0.2)" />
        </Element>
      )
    },
    // ==========================================
    // CAROUSELES (Premium)
    // ==========================================
    {
      id: 'premium_car_1',
      category: 'Carouseles',
      name: 'Carousel Premium Full Screen',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" background="#000000">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80"}, {url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80"}]} height="600px" autoplay={true} showDots={true} />
        </Element>
      )
    },
    {
      id: 'premium_car_2',
      category: 'Carouseles',
      name: 'Carousel Dark Minimal',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="40px" background="#111827">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&q=80"}]} height="400px" borderRadius="16px" autoplay={false} showDots={false} />
        </Element>
      )
    },
    {
      id: 'premium_car_3',
      category: 'Carouseles',
      name: 'Carousel Gold Luxury',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="20px" background="#fffbeb" border="2px solid #d97706">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80"}]} height="450px" borderRadius="0px" />
        </Element>
      )
    },
    {
      id: 'premium_car_4',
      category: 'Carouseles',
      name: 'Carousel Neón Gaming',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="20px" background="#000000" boxShadow="0 0 20px #00ffcc">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80"}]} height="350px" borderRadius="8px" />
        </Element>
      )
    },
    {
      id: 'premium_car_5',
      category: 'Carouseles',
      name: 'Carousel Soft Pastel',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="40px" background="#fdf4ff">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1516972810927-80185027ca84?w=800&q=80"}]} height="400px" borderRadius="30px" boxShadow="0 10px 25px rgba(217, 70, 239, 0.2)" />
        </Element>
      )
    },
    {
      id: 'premium_car_6',
      category: 'Carouseles',
      name: 'Carousel Promo Banner',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="10px" background="#ef4444">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1000&q=80"}]} height="300px" borderRadius="0px" />
        </Element>
      )
    },
    {
      id: 'premium_car_7',
      category: 'Carouseles',
      name: 'Carousel Elegante Sombra',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="50px" background="#f8fafc">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80"}]} height="500px" borderRadius="12px" boxShadow="0 25px 50px -12px rgba(0,0,0,0.25)" />
        </Element>
      )
    },
    {
      id: 'premium_car_8',
      category: 'Carouseles',
      name: 'Carousel Brutalista',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="20px" background="#fbbf24">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&q=80"}]} height="400px" borderRadius="0px" border="8px solid #000000" />
        </Element>
      )
    },
    {
      id: 'premium_car_9',
      category: 'Carouseles',
      name: 'Carousel Gradient Border',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="10px" background="linear-gradient(45deg, #ff9a9e, #fecfef)">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80"}]} height="350px" borderRadius="16px" />
        </Element>
      )
    },
    {
      id: 'premium_car_10',
      category: 'Carouseles',
      name: 'Carousel Apple-Style',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="30px" background="#ffffff">
          <Element is={CarouselComponent} images={[{url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80"}]} height="450px" borderRadius="24px" boxShadow="0 10px 15px -3px rgba(0,0,0,0.1)" />
        </Element>
      )
    },
    // ==========================================
    // SIDEBARS (Premium)
    // ==========================================
    {
      id: 'premium_side_1',
      category: 'Sidebars',
      name: 'Sidebar Dashboard Pro',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="280px" padding="30px 20px" background="#1e293b" flexDirection="column" gap="15px" height="100vh">
          <Element is={HeadingComponent} text="ADMIN PANEL" fontSize="20px" fontWeight="900" color="#ffffff" margin="0 0 20px 0" />
          <Element is={ButtonComponent} text="Dashboard" icon="FiPieChart" backgroundColor="#334155" textColor="#ffffff" />
          <Element is={ButtonComponent} text="Ventas" icon="FiTrendingUp" backgroundColor="transparent" textColor="#cbd5e1" />
          <Element is={ButtonComponent} text="Usuarios" icon="FiUsers" backgroundColor="transparent" textColor="#cbd5e1" />
        </Element>
      )
    },
    {
      id: 'premium_side_2',
      category: 'Sidebars',
      name: 'Sidebar Filtros Tienda',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="250px" padding="20px" background="#f8fafc" flexDirection="column" gap="10px" borderRight="1px solid #e2e8f0">
          <Element is={HeadingComponent} text="Filtros" fontSize="18px" fontWeight="bold" color="#0f172a" margin="0 0 10px 0" />
          <Element is={DividerComponent} color="#e2e8f0" margin="0 0 10px 0" />
          <Element is={TextComponent} text="Categorías" fontSize="14px" fontWeight="bold" color="#334155" />
          <Element is={ButtonComponent} text="Ropa" backgroundColor="transparent" textColor="#64748b" padding="5px 10px" textAlign="left" />
          <Element is={ButtonComponent} text="Zapatos" backgroundColor="transparent" textColor="#64748b" padding="5px 10px" textAlign="left" />
          <Element is={DividerComponent} color="#e2e8f0" margin="10px 0" />
          <Element is={TextComponent} text="Precio" fontSize="14px" fontWeight="bold" color="#334155" />
          <Element is={ButtonComponent} text="Menos de $50" backgroundColor="transparent" textColor="#64748b" padding="5px 10px" textAlign="left" />
        </Element>
      )
    },
    {
      id: 'premium_side_3',
      category: 'Sidebars',
      name: 'Sidebar Neón Dark',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="260px" padding="30px" background="#000000" flexDirection="column" gap="15px" borderRight="2px solid #00ffcc">
          <Element is={HeadingComponent} text="CYBER MENU" fontSize="22px" fontWeight="900" color="#00ffcc" margin="0 0 20px 0" />
          <Element is={ButtonComponent} text="ARMAS" icon="FiCrosshair" backgroundColor="transparent" textColor="#00ffcc" border="1px solid #00ffcc" />
          <Element is={ButtonComponent} text="MEJORAS" icon="FiCpu" backgroundColor="transparent" textColor="#00ffcc" border="1px solid #00ffcc" />
        </Element>
      )
    },
    {
      id: 'premium_side_4',
      category: 'Sidebars',
      name: 'Sidebar Minimalista Blanco',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="240px" padding="40px 20px" background="#ffffff" flexDirection="column" gap="15px">
          <Element is={HeadingComponent} text="Menu" fontSize="16px" fontWeight="bold" color="#111827" margin="0 0 20px 0" />
          <Element is={ButtonComponent} text="About" backgroundColor="transparent" textColor="#6b7280" textAlign="left" padding="8px 0" />
          <Element is={ButtonComponent} text="Work" backgroundColor="transparent" textColor="#6b7280" textAlign="left" padding="8px 0" />
          <Element is={ButtonComponent} text="Contact" backgroundColor="transparent" textColor="#6b7280" textAlign="left" padding="8px 0" />
        </Element>
      )
    },
    {
      id: 'premium_side_5',
      category: 'Sidebars',
      name: 'Sidebar Elegancia Gold',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="250px" padding="30px" background="#1e293b" flexDirection="column" gap="10px">
          <Element is={HeadingComponent} text="BOUTIQUE" fontSize="20px" fontWeight="normal" color="#eab308" margin="0 0 20px 0" textAlign="center" tracking="4px" />
          <Element is={DividerComponent} color="#eab308" margin="0 0 20px 0" thickness="1px" />
          <Element is={ButtonComponent} text="Colección 2026" backgroundColor="transparent" textColor="#fef08a" textAlign="center" />
          <Element is={ButtonComponent} text="Exclusivos" backgroundColor="transparent" textColor="#fef08a" textAlign="center" />
        </Element>
      )
    },
    {
      id: 'premium_side_6',
      category: 'Sidebars',
      name: 'Sidebar Brutalista',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="280px" padding="20px" background="#fbbf24" flexDirection="column" gap="15px" borderRight="6px solid #000000">
          <Element is={HeadingComponent} text="SECTIONS" fontSize="32px" fontWeight="900" color="#000000" margin="0 0 10px 0" />
          <Element is={ButtonComponent} text="PANTS" backgroundColor="#000000" textColor="#ffffff" borderRadius="0px" padding="15px" fontSize="18px" fontWeight="900" />
          <Element is={ButtonComponent} text="SHIRTS" backgroundColor="transparent" textColor="#000000" border="4px solid #000000" borderRadius="0px" padding="15px" fontSize="18px" fontWeight="900" />
        </Element>
      )
    },
    {
      id: 'premium_side_7',
      category: 'Sidebars',
      name: 'Sidebar Pastel Soft',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="250px" padding="30px" background="#fdf4ff" flexDirection="column" gap="15px" borderRadius="0 24px 24px 0">
          <Element is={HeadingComponent} text="Descubre" fontSize="24px" fontWeight="bold" color="#a21caf" margin="0 0 20px 0" />
          <Element is={ButtonComponent} text="Novedades" backgroundColor="#f0abfc" textColor="#701a75" borderRadius="20px" />
          <Element is={ButtonComponent} text="Populares" backgroundColor="transparent" textColor="#a21caf" />
        </Element>
      )
    },
    {
      id: 'premium_side_8',
      category: 'Sidebars',
      name: 'Sidebar Glassmorphism',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="260px" padding="30px" background="rgba(255,255,255,0.7)" flexDirection="column" gap="20px" borderRight="1px solid rgba(255,255,255,0.5)" boxShadow="10px 0 30px rgba(0,0,0,0.05)">
          <Element is={HeadingComponent} text="Menú Principal" fontSize="18px" fontWeight="bold" color="#1f2937" />
          <Element is={ButtonComponent} text="Tienda" backgroundColor="rgba(255,255,255,0.9)" textColor="#1f2937" borderRadius="12px" boxShadow="0 4px 6px rgba(0,0,0,0.05)" />
          <Element is={ButtonComponent} text="Blog" backgroundColor="transparent" textColor="#4b5563" />
        </Element>
      )
    },
    {
      id: 'premium_side_9',
      category: 'Sidebars',
      name: 'Sidebar Gradient',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="250px" padding="30px" background="linear-gradient(180deg, #3b82f6 0%, #8b5cf6 100%)" flexDirection="column" gap="15px">
          <Element is={HeadingComponent} text="Explorar" fontSize="24px" fontWeight="bold" color="#ffffff" margin="0 0 20px 0" />
          <Element is={ButtonComponent} text="Top Ventas" backgroundColor="rgba(255,255,255,0.2)" textColor="#ffffff" borderRadius="8px" />
          <Element is={ButtonComponent} text="Nuevos" backgroundColor="transparent" textColor="#e0e7ff" />
        </Element>
      )
    },
    {
      id: 'premium_side_10',
      category: 'Sidebars',
      name: 'Sidebar Tech Blocks',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="270px" padding="20px" background="#f1f5f9" flexDirection="column" gap="10px">
          <Element is={HeadingComponent} text="COMPONENTES" fontSize="16px" fontWeight="900" color="#475569" margin="0 0 10px 0" tracking="2px" />
          <Element is={ButtonComponent} text="Tarjetas Gráficas" backgroundColor="#ffffff" textColor="#334155" borderRadius="4px" boxShadow="0 1px 3px rgba(0,0,0,0.1)" textAlign="left" />
          <Element is={ButtonComponent} text="Procesadores" backgroundColor="#ffffff" textColor="#334155" borderRadius="4px" boxShadow="0 1px 3px rgba(0,0,0,0.1)" textAlign="left" />
          <Element is={ButtonComponent} text="Placas Base" backgroundColor="#ffffff" textColor="#334155" borderRadius="4px" boxShadow="0 1px 3px rgba(0,0,0,0.1)" textAlign="left" />
        </Element>
      )
    },
    // ==========================================
    // CARDS (Premium)
    // ==========================================
    {
      id: 'premium_card_1',
      category: 'Cards',
      name: 'Card Glassmorphism (Premium)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="350px" padding="30px" background="linear-gradient(135deg, rgba(255,255,255,0.4), rgba(255,255,255,0.1))" borderRadius="24px" border="1px solid rgba(255,255,255,0.5)" boxShadow="0 8px 32px 0 rgba(0,0,0,0.1)" flexDirection="column" gap="15px">
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80" width="100%" borderRadius="16px" />
          <Element is={HeadingComponent} text="Auriculares Pro" fontSize="24px" fontWeight="bold" color="#1f2937" margin="0" />
          <Element is={TextComponent} text="Cancelación de ruido activa y sonido de alta fidelidad." fontSize="14px" color="#4b5563" />
          <Element canvas is={Container} flexDirection="row" justifyContent="space-between" alignItems="center" padding="0" background="transparent">
            <Element is={HeadingComponent} text="$299" fontSize="24px" fontWeight="900" color="#1f2937" margin="0" />
            <Element is={ButtonComponent} text="Comprar" backgroundColor="#2563eb" textColor="#ffffff" borderRadius="12px" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_card_2',
      category: 'Cards',
      name: 'Card Testimonial Elegante',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="400px" padding="40px" background="#fffbeb" borderRadius="0px" border="1px solid #d97706" flexDirection="column" gap="20px" alignItems="center">
          <Element is={IconComponent} icon="FiStar" size={24} color="#d97706" />
          <Element is={TextComponent} text="El mejor producto que he comprado este año. La atención al detalle es asombrosa." fontSize="18px" fontStyle="italic" color="#78350f" textAlign="center" />
          <Element is={DividerComponent} width="50px" color="#d97706" thickness="1px" />
          <Element is={HeadingComponent} text="María G." fontSize="16px" fontWeight="bold" color="#92400e" margin="0" />
        </Element>
      )
    },
    {
      id: 'premium_card_3',
      category: 'Cards',
      name: 'Card Dark Minimal',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="320px" padding="0" background="#111827" borderRadius="16px" overflow="hidden" boxShadow="0 25px 50px -12px rgba(0,0,0,0.5)">
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80" width="100%" borderRadius="0px" />
          <Element canvas is={Container} padding="25px" background="transparent" flexDirection="column" gap="10px">
            <Element is={HeadingComponent} text="Minimal Watch" fontSize="20px" fontWeight="bold" color="#ffffff" margin="0" />
            <Element is={TextComponent} text="Un diseño que nunca pasa de moda." fontSize="14px" color="#9ca3af" />
            <Element is={ButtonComponent} text="Ver Detalles" backgroundColor="transparent" textColor="#ffffff" border="1px solid #374151" width="100%" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_card_4',
      category: 'Cards',
      name: 'Card Neón Price',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="300px" padding="40px 30px" background="#000000" borderRadius="8px" border="2px solid #00ffcc" boxShadow="0 0 20px rgba(0,255,204,0.3)" alignItems="center" flexDirection="column" gap="15px">
          <Element is={TextComponent} text="PLAN PRO" fontSize="14px" fontWeight="900" color="#00ffcc" tracking="2px" />
          <Element is={HeadingComponent} text="$49.99" fontSize="48px" fontWeight="900" color="#ffffff" margin="0" />
          <Element is={DividerComponent} color="#333333" margin="10px 0" />
          <Element is={TextComponent} text="✓ Acceso Total" fontSize="14px" color="#cccccc" />
          <Element is={TextComponent} text="✓ Soporte 24/7" fontSize="14px" color="#cccccc" />
          <Element is={ButtonComponent} text="SUSCRIBIRSE" backgroundColor="#00ffcc" textColor="#000000" fontWeight="900" width="100%" margin="15px 0 0 0" />
        </Element>
      )
    },
    {
      id: 'premium_card_5',
      category: 'Cards',
      name: 'Card Brutalista',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="350px" padding="25px" background="#fbbf24" borderRadius="0px" border="6px solid #000000" boxShadow="8px 8px 0px #000000" flexDirection="column" gap="15px">
          <Element is={HeadingComponent} text="LIMITED EDITION" fontSize="28px" fontWeight="900" color="#000000" margin="0" />
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80" width="100%" border="4px solid #000000" />
          <Element is={ButtonComponent} text="BUY OR DIE" backgroundColor="#000000" textColor="#ffffff" borderRadius="0px" padding="16px" fontSize="20px" fontWeight="900" width="100%" />
        </Element>
      )
    },
    {
      id: 'premium_card_6',
      category: 'Cards',
      name: 'Card Blog Modern',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="380px" padding="0" background="#ffffff" borderRadius="16px" overflow="hidden" border="1px solid #e5e7eb" boxShadow="0 10px 15px -3px rgba(0,0,0,0.05)">
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80" width="100%" height="200px" objectFit="cover" borderRadius="0px" />
          <Element canvas is={Container} padding="25px" background="transparent" flexDirection="column" gap="15px">
            <Element is={TextComponent} text="LIFESTYLE" fontSize="12px" fontWeight="bold" color="#2563eb" tracking="1px" />
            <Element is={HeadingComponent} text="10 Consejos para mejorar tu estilo de vida" fontSize="22px" fontWeight="bold" color="#111827" margin="0" />
            <Element is={TextComponent} text="Leer Artículo →" fontSize="14px" fontWeight="bold" color="#4b5563" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_card_7',
      category: 'Cards',
      name: 'Card Soft Pastel',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="320px" padding="30px" background="#fdf4ff" borderRadius="30px" alignItems="center" flexDirection="column" gap="15px">
          <Element is={IconComponent} icon="FiHeart" size={48} color="#d946ef" bgShape="circle" bgColor="#ffffff" padding="20px" />
          <Element is={HeadingComponent} text="Favoritos" fontSize="24px" fontWeight="bold" color="#86198f" margin="0" />
          <Element is={TextComponent} text="Guarda los productos que más te gustan para después." fontSize="14px" color="#a21caf" textAlign="center" />
          <Element is={ButtonComponent} text="Ver Lista" backgroundColor="#d946ef" textColor="#ffffff" borderRadius="50px" />
        </Element>
      )
    },
    {
      id: 'premium_card_8',
      category: 'Cards',
      name: 'Card Gold Luxury',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="340px" padding="40px" background="#1e293b" borderRadius="0px" border="1px solid #eab308" alignItems="center" flexDirection="column" gap="20px">
          <Element is={HeadingComponent} text="VIP" fontSize="36px" fontWeight="normal" color="#eab308" margin="0" tracking="4px" />
          <Element is={DividerComponent} width="40px" color="#eab308" />
          <Element is={TextComponent} text="Acceso exclusivo a preventas y eventos privados de la marca." fontSize="14px" color="#94a3b8" textAlign="center" />
          <Element is={ButtonComponent} text="Unirse al Club" backgroundColor="transparent" textColor="#eab308" border="1px solid #eab308" borderRadius="0px" />
        </Element>
      )
    },
    {
      id: 'premium_card_9',
      category: 'Cards',
      name: 'Card Horizontal Split',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" maxWidth="600px" padding="0" background="#ffffff" borderRadius="16px" overflow="hidden" boxShadow="0 10px 25px -5px rgba(0,0,0,0.1)" flexDirection="row">
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80" width="40%" borderRadius="0px" />
          <Element canvas is={Container} width="60%" padding="30px" background="transparent" flexDirection="column" gap="10px" justifyContent="center">
            <Element is={HeadingComponent} text="Colección Bosque" fontSize="24px" fontWeight="bold" color="#111827" margin="0" />
            <Element is={TextComponent} text="Inspirada en la naturaleza." fontSize="14px" color="#6b7280" />
            <Element is={ButtonComponent} text="Explorar" backgroundColor="#111827" textColor="#ffffff" borderRadius="8px" margin="10px 0 0 0" />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_card_10',
      category: 'Cards',
      name: 'Card Promo Apple',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="400px" padding="50px" background="#f5f5f7" borderRadius="32px" alignItems="center" flexDirection="column" gap="15px">
          <Element is={HeadingComponent} text="MacBook Pro" fontSize="32px" fontWeight="bold" color="#1d1d1f" margin="0" />
          <Element is={TextComponent} text="Súper cargado para los profesionales." fontSize="16px" color="#515154" textAlign="center" />
          <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80" width="100%" borderRadius="16px" margin="20px 0 0 0" />
        </Element>
      )
    },
    // ==========================================
    // CATÁLOGOS Y PRODUCTOS (Premium)
    // ==========================================
    {
      id: 'premium_catalog_1',
      category: 'Catálogos y Productos',
      name: 'Grid Auto E-commerce Dark',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#111827" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="NEW ARRIVALS" fontSize="48px" fontWeight="900" color="#ffffff" margin="0 0 10px 0" textAlign="center" tracking="2px" />
          <Element is={DividerComponent} width="60px" color="#3b82f6" thickness="4px" margin="0 auto 40px" />
          <Element is={ProductGridComponent} source="all" limit={12} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-8" showImage={true} showName={true} showPrice={true} showBadge={true} showButton={true} />
        </Element>
      )
    },
    {
      id: 'premium_catalog_2',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Neón Gaming',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#000000" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="LOOT DROPS" fontSize="56px" fontWeight="900" color="#00ffcc" margin="0 0 40px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={8} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-6" showImage={true} showName={true} showPrice={true} showBadge={true} showButton={true} />
        </Element>
      )
    },
    {
      id: 'premium_catalog_3',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Elegancia Clásica',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="100px 5%" background="#fffbeb" width="100%" alignItems="center">
          <Element is={TextComponent} text="SELECCIÓN EXCLUSIVA" fontSize="14px" fontWeight="bold" color="#d97706" margin="0 0 10px 0" textAlign="center" tracking="2px" />
          <Element is={HeadingComponent} text="Obras Maestras" fontSize="42px" fontWeight="normal" color="#78350f" margin="0 0 50px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-10" showImage={true} showName={true} showPrice={true} showBadge={false} showButton={true} />
        </Element>
      )
    },
    {
      id: 'premium_catalog_4',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Brutalista',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#fbbf24" width="100%" alignItems="flex-start" borderTop="8px solid #000000">
          <Element is={HeadingComponent} text="THE SHOP." fontSize="72px" fontWeight="900" color="#000000" margin="0 0 40px 0" />
          <Element is={ProductGridComponent} source="all" limit={12} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-4" showImage={true} showName={true} showPrice={true} showBadge={true} showButton={true} />
        </Element>
      )
    },
    {
      id: 'premium_catalog_5',
      category: 'Catálogos y Productos',
      name: 'Catálogo Split Fijo (Promo + Grid)',
      isPremium: true,
      element: (
        <Element canvas is={Container} width="100%" padding="0" background="#ffffff" flexDirection="row" flexWrap="wrap">
          <Element canvas is={Container} width="30%" minWidth="300px" padding="60px" background="#2563eb" alignItems="center" justifyContent="center">
            <Element is={HeadingComponent} text="Ofertas de Verano" fontSize="48px" fontWeight="bold" color="#ffffff" margin="0 0 20px 0" textAlign="center" />
            <Element is={TextComponent} text="Hasta 50% de descuento en artículos seleccionados." fontSize="18px" color="#bfdbfe" textAlign="center" />
          </Element>
          <Element canvas is={Container} width="70%" minWidth="300px" padding="60px 5%" background="#f8fafc">
            <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-6" showImage={true} showName={true} showPrice={true} showBadge={false} showButton={true} />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_catalog_6',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Soft Pastel',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#fdf4ff" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Dulces Colecciones" fontSize="42px" fontWeight="bold" color="#a21caf" margin="0 0 40px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={8} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-6" showImage={true} showName={true} showPrice={true} showBadge={true} showButton={true} />
        </Element>
      )
    },
    {
      id: 'premium_catalog_7',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Horizontal Scroller',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="60px 5%" background="#ffffff" width="100%">
          <Element canvas is={Container} flexDirection="row" justifyContent="space-between" alignItems="center" background="transparent" padding="0" margin="0 0 30px 0">
             <Element is={HeadingComponent} text="Trending Now" fontSize="32px" fontWeight="bold" color="#111827" margin="0" />
             <Element is={ButtonComponent} text="Ver Todo" backgroundColor="transparent" textColor="#3b82f6" padding="0" />
          </Element>
          {/* Note: This simulates a horizontal layout visually in the editor using grid gaps, normally you'd use a real carousel component for scrolling. ProductGrid is fully responsive. */}
          <Element is={ProductGridComponent} source="all" limit={4} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-4" showImage={true} showName={true} showPrice={true} showBadge={false} showButton={true} />
        </Element>
      )
    },
    {
      id: 'premium_catalog_8',
      category: 'Catálogos y Productos',
      name: 'Catálogo Minimalista Dark Fijo',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#18181b" width="100%">
          <Element is={HeadingComponent} text="ESSENTIALS" fontSize="24px" fontWeight="bold" color="#ffffff" margin="0 0 40px 0" tracking="4px" />
          <Element canvas is={Container} flexDirection="row" flexWrap="wrap" gap="20px" padding="0" background="transparent">
            <Element canvas is={Container} width="300px" padding="0" background="transparent">
              <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80" width="100%" borderRadius="8px" margin="0 0 15px 0" />
              <Element is={TextComponent} text="Minimal Watch" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 5px 0" />
              <Element is={TextComponent} text="$199.00" fontSize="14px" color="#a1a1aa" />
            </Element>
            <Element canvas is={Container} width="300px" padding="0" background="transparent">
              <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80" width="100%" borderRadius="8px" margin="0 0 15px 0" />
              <Element is={TextComponent} text="MacBook Pro Skin" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 5px 0" />
              <Element is={TextComponent} text="$29.00" fontSize="14px" color="#a1a1aa" />
            </Element>
            <Element canvas is={Container} width="300px" padding="0" background="transparent">
              <Element is={ImageComponent} imageUrl="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80" width="100%" borderRadius="8px" margin="0 0 15px 0" />
              <Element is={TextComponent} text="Gaming Mouse" fontSize="16px" fontWeight="bold" color="#ffffff" margin="0 0 5px 0" />
              <Element is={TextComponent} text="$89.00" fontSize="14px" color="#a1a1aa" />
            </Element>
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_catalog_9',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Glassmorphism',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="100px 5%" background="url(https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1600&q=80) center/cover" width="100%">
          <Element canvas is={Container} padding="40px" background="rgba(255,255,255,0.15)" borderRadius="30px" border="1px solid rgba(255,255,255,0.2)" boxShadow="0 25px 50px rgba(0,0,0,0.2)" width="100%">
            <Element is={HeadingComponent} text="Productos Destacados" fontSize="36px" fontWeight="bold" color="#ffffff" margin="0 0 30px 0" textAlign="center" />
            <Element is={ProductGridComponent} source="all" limit={4} colsDesktop="4" colsTablet="2" colsMobile="1" gap="gap-6" showImage={true} showName={true} showPrice={true} showBadge={false} showButton={true} />
          </Element>
        </Element>
      )
    },
    {
      id: 'premium_catalog_10',
      category: 'Catálogos y Productos',
      name: 'Grid Auto Apple-Style',
      isPremium: true,
      element: (
        <Element canvas is={Container} padding="80px 5%" background="#f5f5f7" width="100%" alignItems="center">
          <Element is={HeadingComponent} text="Lo último." fontSize="48px" fontWeight="bold" color="#1d1d1f" margin="0 0 10px 0" textAlign="center" />
          <Element is={TextComponent} text="Descubre lo que tenemos para ti." fontSize="20px" color="#515154" margin="0 0 40px 0" textAlign="center" />
          <Element is={ProductGridComponent} source="all" limit={6} colsDesktop="3" colsTablet="2" colsMobile="1" gap="gap-8" showImage={true} showName={true} showPrice={true} showBadge={false} showButton={true} />
        </Element>
      )
    }
  ];
};
