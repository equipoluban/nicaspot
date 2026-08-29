import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

/**
 * Genera y descarga un archivo Excel (.xlsx) nativo del inventario
 */
export const exportInventoryToExcel = ({ products, catalogName = 'Catálogo General', clientName = '', movements = [] }) => {
    try {
        const wb = XLSX.utils.book_new();

        // 1. Hoja de Productos / Inventario Actual
        let totalUnits = 0;
        let totalValuation = 0;

        const inventoryData = products.map((p, idx) => {
            const stock = p.stock !== null && p.stock !== undefined ? parseInt(p.stock) : 0;
            const price = parseFloat(p.is_offer === 1 ? p.offer_price : p.price) || 0;
            const valuation = stock * price;

            totalUnits += stock;
            totalValuation += valuation;

            return {
                'N°': idx + 1,
                'ID': p.id,
                'Producto': p.name,
                'Categoría': p.category_name || 'Sin categoría',
                'Precio Regular ($)': parseFloat(p.price) || 0,
                '¿En Oferta?': p.is_offer === 1 ? 'SÍ' : 'NO',
                'Precio Oferta ($)': p.is_offer === 1 ? (parseFloat(p.offer_price) || 0) : '-',
                'Precio Aplicado ($)': price,
                'Stock Actual (Uds)': stock,
                'Valor Inventario ($)': valuation,
                'Estado': p.status === 'available' ? 'Disponible' : (p.status === 'out_of_stock' ? 'Agotado' : p.status),
                'Fecha Registro': p.created_at ? new Date(p.created_at).toLocaleDateString('es-NI') : '-'
            };
        });

        // Agregar fila de totales
        inventoryData.push({
            'N°': '',
            'ID': '',
            'Producto': 'TOTALES GENERALES',
            'Categoría': '',
            'Precio Regular ($)': '',
            '¿En Oferta?': '',
            'Precio Oferta ($)': '',
            'Precio Aplicado ($)': '',
            'Stock Actual (Uds)': totalUnits,
            'Valor Inventario ($)': totalValuation,
            'Estado': '',
            'Fecha Registro': ''
        });

        const wsInventory = XLSX.utils.json_to_sheet(inventoryData);

        // Anchos de columna automáticos
        wsInventory['!cols'] = [
            { wch: 6 },  // N°
            { wch: 8 },  // ID
            { wch: 32 }, // Producto
            { wch: 20 }, // Categoría
            { wch: 18 }, // Precio Regular
            { wch: 14 }, // Oferta
            { wch: 16 }, // Precio Oferta
            { wch: 18 }, // Precio Aplicado
            { wch: 18 }, // Stock
            { wch: 20 }, // Valor Inventario
            { wch: 14 }, // Estado
            { wch: 16 }  // Fecha
        ];

        XLSX.utils.book_append_sheet(wb, wsInventory, 'Inventario Actual');

        // 2. Hoja de Movimientos de Stock (si existen)
        if (movements && movements.length > 0) {
            const movementsData = movements.map((m, idx) => {
                const typeLabels = {
                    restock: 'Reabastecimiento (+)',
                    purchase: 'Compra Proveedor (+)',
                    external_sale: 'Venta Externa (-)',
                    sale: 'Venta Catálogo (-)',
                    adjustment: 'Ajuste / Conteo (=)',
                    damage: 'Merma / Dañado (-)',
                    return: 'Devolución (+)'
                };

                return {
                    'N°': idx + 1,
                    'ID Mov.': m.id,
                    'Fecha y Hora': m.created_at ? new Date(m.created_at).toLocaleString('es-NI') : '-',
                    'Producto': m.product_name || `Producto #${m.product_id}`,
                    'Tipo de Movimiento': typeLabels[m.type] || m.type,
                    'Cantidad Ajustada': m.quantity > 0 ? `+${m.quantity}` : `${m.quantity}`,
                    'Stock Anterior': m.previous_stock ?? '-',
                    'Stock Resultante': m.new_stock ?? '-',
                    'Referencia': m.reference || 'Manual',
                    'Motivo / Notas': m.notes || '-'
                };
            });

            const wsMovements = XLSX.utils.json_to_sheet(movementsData);
            wsMovements['!cols'] = [
                { wch: 6 },
                { wch: 10 },
                { wch: 22 },
                { wch: 30 },
                { wch: 24 },
                { wch: 18 },
                { wch: 16 },
                { wch: 16 },
                { wch: 28 },
                { wch: 35 }
            ];
            XLSX.utils.book_append_sheet(wb, wsMovements, 'Historial Movimientos');
        }

        // Descarga
        const dateStr = new Date().toISOString().split('T')[0];
        const filename = `Reporte_Inventario_${dateStr}.xlsx`;
        XLSX.writeFile(wb, filename);
        return true;
    } catch (err) {
        console.error("Error exporting to Excel:", err);
        throw err;
    }
};

/**
 * Genera y descarga un PDF profesional con diseño ejecutivo
 */
export const exportInventoryToPDF = ({ products, catalogName = 'Catálogo General', clientName = '', movements = [] }) => {
    try {
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const now = new Date();
        const dateFormatted = now.toLocaleDateString('es-NI', { year: 'numeric', month: 'long', day: 'numeric' });
        const timeFormatted = now.toLocaleTimeString('es-NI', { hour: '2-digit', minute: '2-digit' });

        // Totales y métricas
        let totalUnits = 0;
        let totalValuation = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;

        products.forEach(p => {
            const stock = p.stock !== null && p.stock !== undefined ? parseInt(p.stock) : 0;
            const price = parseFloat(p.is_offer === 1 ? p.offer_price : p.price) || 0;
            totalUnits += stock;
            totalValuation += (stock * price);
            if (stock === 0) outOfStockCount++;
            else if (stock <= 5) lowStockCount++;
        });

        // 1. Encabezado elegante
        doc.setFillColor(15, 23, 42); // Slate 900
        doc.rect(0, 0, pageWidth, 28, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('NICASPOT', 14, 12);

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text('REPORTE OFICIAL DE INVENTARIO Y STOCK', 14, 18);

        doc.setFontSize(8);
        doc.text(`Emisión: ${dateFormatted} - ${timeFormatted}`, pageWidth - 14, 12, { align: 'right' });
        if (clientName) {
            doc.text(`Cliente: ${clientName}`, pageWidth - 14, 18, { align: 'right' });
        }

        // Subtítulo
        let startY = 36;
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text(catalogName, 14, startY);

        // 2. Tarjetas KPI de resumen
        startY += 5;
        const boxWidth = (pageWidth - 28 - 9) / 4;
        const boxHeight = 16;
        const kpis = [
            { label: 'PRODUCTOS', val: `${products.length}`, color: [241, 245, 249], border: [203, 213, 225], text: [15, 23, 42] },
            { label: 'STOCK TOTAL', val: `${totalUnits} uds`, color: [236, 253, 245], border: [167, 243, 208], text: [4, 120, 87] },
            { label: 'VALOR TOTAL', val: `$${totalValuation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: [239, 246, 255], border: [191, 219, 254], text: [29, 78, 216] },
            { label: 'BAJO / AGOTADO', val: `${lowStockCount + outOfStockCount} prods`, color: [254, 242, 242], border: [254, 202, 202], text: [185, 28, 28] }
        ];

        kpis.forEach((k, i) => {
            const x = 14 + i * (boxWidth + 3);
            doc.setFillColor(...k.color);
            doc.setDrawColor(...k.border);
            doc.roundedRect(x, startY, boxWidth, boxHeight, 2, 2, 'FD');

            doc.setFontSize(6.5);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(100, 116, 139);
            doc.text(k.label, x + 3, startY + 5);

            doc.setFontSize(10);
            doc.setTextColor(...k.text);
            doc.text(k.val, x + 3, startY + 12);
        });

        // 3. Tabla de Productos (jsPDF-AutoTable)
        const tableBody = products.map((p, idx) => {
            const stock = p.stock !== null && p.stock !== undefined ? parseInt(p.stock) : 0;
            const price = parseFloat(p.is_offer === 1 ? p.offer_price : p.price) || 0;
            const valuation = stock * price;
            return [
                idx + 1,
                p.name,
                p.category_name || '-',
                `$${price.toFixed(2)}`,
                `${stock} uds`,
                `$${valuation.toFixed(2)}`,
                stock === 0 ? 'Agotado' : (p.status === 'available' ? 'Disponible' : p.status)
            ];
        });

        doc.autoTable({
            startY: startY + boxHeight + 6,
            head: [['#', 'Producto', 'Categoría', 'Precio', 'Stock', 'Valor Stock', 'Estado']],
            body: tableBody,
            foot: [['', 'TOTALES GENERALES', '', '', `${totalUnits} uds`, `$${totalValuation.toFixed(2)}`, '']],
            theme: 'grid',
            headStyles: {
                fillColor: [37, 99, 235], // Primary Blue
                textColor: [255, 255, 255],
                fontSize: 8,
                fontStyle: 'bold',
                halign: 'left'
            },
            footStyles: {
                fillColor: [241, 245, 249],
                textColor: [15, 23, 42],
                fontSize: 8,
                fontStyle: 'bold'
            },
            bodyStyles: {
                fontSize: 7.5,
                textColor: [30, 41, 59]
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252]
            },
            columnStyles: {
                0: { cellWidth: 8, halign: 'center' },
                1: { cellWidth: 'auto', fontStyle: 'bold' },
                2: { cellWidth: 28 },
                3: { cellWidth: 20, halign: 'right' },
                4: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
                5: { cellWidth: 24, halign: 'right' },
                6: { cellWidth: 22, halign: 'center' }
            },
            didDrawPage: (data) => {
                // Pie de página
                const pageCount = doc.internal.getNumberOfPages();
                doc.setFontSize(7.5);
                doc.setTextColor(148, 163, 184);
                doc.text(
                    `Página ${data.pageNumber} de ${pageCount} | Generado por NicaSpot - Sistema de Catálogos e Inventario`,
                    pageWidth / 2,
                    doc.internal.pageSize.getHeight() - 8,
                    { align: 'center' }
                );
            }
        });

        // Descarga
        const dateStr = now.toISOString().split('T')[0];
        doc.save(`Reporte_Inventario_${dateStr}.pdf`);
        return true;
    } catch (err) {
        console.error("Error generating PDF:", err);
        throw err;
    }
};
