export const ItemTypes = {
  WIDGET: 'widget'
};

export const WidgetRegistry = {
  text: {
    type: 'text',
    label: 'Texto',
    icon: 'FaFont',
    defaultStyles: {
      color: '#000000',
      fontSize: '16px',
      textAlign: 'left',
      padding: '10px',
      margin: '0px'
    },
    defaultContent: 'Nuevo bloque de texto'
  },
  image: {
    type: 'image',
    label: 'Imagen',
    icon: 'FaImage',
    defaultStyles: {
      width: '100%',
      height: 'auto',
      borderRadius: '0px',
      padding: '10px',
      margin: '0px',
      objectFit: 'cover'
    },
    defaultContent: 'https://placehold.co/300x200?text=Imagen'
  },
  spacer: {
    type: 'spacer',
    label: 'Espaciador',
    icon: 'FaArrowsAltV',
    defaultStyles: {
      height: '50px',
      width: '100%'
    }
  },
  productGrid: {
    type: 'productGrid',
    label: 'Productos',
    icon: 'FaTh',
    defaultStyles: {
      padding: '10px',
      gap: '16px',
      columns: '3'
    }
  }
};
