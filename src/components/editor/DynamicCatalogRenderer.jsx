import React from 'react';
import { Editor, Frame } from '@craftjs/core';
import { Container } from './craft/Container';
import { TextComponent } from './craft/TextComponent';
import { ButtonComponent } from './craft/ButtonComponent';
import { ImageComponent } from './craft/ImageComponent';
import { ProductGridComponent } from './craft/ProductGridComponent';
import { HeadingComponent } from './craft/HeadingComponent';
import { DividerComponent } from './craft/DividerComponent';
import { SpacerComponent } from './craft/SpacerComponent';
import { VideoComponent } from './craft/VideoComponent';
import { AccordionComponent } from './craft/AccordionComponent';
import { MapComponent } from './craft/MapComponent';
import { CarouselComponent } from './craft/CarouselComponent';
import { CheckoutComponent } from './craft/CheckoutComponent';
import { PricingTableComponent } from './craft/PricingTableComponent';
import { CountdownComponent } from './craft/CountdownComponent';
import { LottieComponent } from './craft/LottieComponent';
import { NavbarComponent } from './craft/NavbarComponent';
import { IconComponent } from './craft/IconComponent';
import { GridComponent } from './craft/GridComponent';
import { SocialWidgetComponent } from './craft/SocialWidgetComponent';

/**
 * Inyecta el logoUrl y catalogTitle del catálogo en todos los nodos NavbarComponent del layout JSON.
 * Esto garantiza que el logo y nombre del catálogo siempre se muestren correctamente,
 * incluso si el layout guardado tiene valores vacíos o desactualizados.
 */
function injectLogoIntoLayout(layoutJson, logoUrl, catalogTitle) {
  if (!logoUrl && !catalogTitle) return layoutJson;

  try {
    const parsed = typeof layoutJson === 'string' ? JSON.parse(layoutJson) : layoutJson;

    Object.keys(parsed).forEach(nodeId => {
      const node = parsed[nodeId];
      if (
        node?.type?.resolvedName === 'NavbarComponent' ||
        node?.type === 'NavbarComponent'
      ) {
        if (!node.props) node.props = {};
        // Siempre sincronizar el logo actual del catálogo
        if (logoUrl) node.props.logoUrl = logoUrl;
        // Usar el título del catálogo como texto de logo si no hay imagen
        if (catalogTitle && !node.props.logoText) {
          node.props.logoText = catalogTitle;
        }
      }
    });

    return JSON.stringify(parsed);
  } catch (e) {
    console.warn('DynamicCatalogRenderer: No se pudo inyectar logo en layout', e);
    return typeof layoutJson === 'string' ? layoutJson : JSON.stringify(layoutJson);
  }
}

const DynamicCatalogRenderer = ({ layout, products, logoUrl, catalogTitle }) => {
  if (!layout) return null;

  // Inyectar logo y nombre del catálogo en nodos NavbarComponent
  const jsonLayout = injectLogoIntoLayout(layout, logoUrl, catalogTitle);

  return (
    <div className="w-full min-h-screen view-only-mode">
      <Editor 
        enabled={false} 
        resolver={{ Container, TextComponent, ButtonComponent, ImageComponent, ProductGridComponent, HeadingComponent, DividerComponent, SpacerComponent, VideoComponent, AccordionComponent, MapComponent, CarouselComponent, CheckoutComponent, PricingTableComponent, CountdownComponent, LottieComponent, NavbarComponent, IconComponent, GridComponent, SocialWidgetComponent }}
      >
        <Frame data={jsonLayout} />
      </Editor>
    </div>
  );
};

export default DynamicCatalogRenderer;
