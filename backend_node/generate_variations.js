const pool = require('./config/db');

const variations = [
    {
        name: "Zapatería Urbana",
        primaryColor: "#f97316", // Orange
        fontHeadline: "Montserrat",
        heroTitle: "Step into the Streets.",
        heroSubtitle: "Premium sneakers and urban footwear for the modern explorer.",
        catName: "Urban Collection",
        img1: "https://placehold.co/800x1200/1e293b/f97316?text=Urban+Sneaker",
        img2: "https://placehold.co/800x1200/1e293b/f97316?text=Streetwear",
        img3: "https://placehold.co/800x1200/1e293b/f97316?text=High+Tops",
        img4: "https://placehold.co/800x1200/1e293b/f97316?text=Accessories"
    },
    {
        name: "Restaurante Gourmet",
        primaryColor: "#b91c1c", // Red
        fontHeadline: "Playfair Display",
        heroTitle: "A Culinary Experience.",
        heroSubtitle: "Taste the finest ingredients crafted by world-class chefs.",
        catName: "Menu Highlights",
        img1: "https://placehold.co/800x1200/27272a/b91c1c?text=Signature+Dish",
        img2: "https://placehold.co/800x1200/27272a/b91c1c?text=Fine+Wine",
        img3: "https://placehold.co/800x1200/27272a/b91c1c?text=Dessert",
        img4: "https://placehold.co/800x1200/27272a/b91c1c?text=Appetizer"
    },
    {
        name: "Joyería Elegante",
        primaryColor: "#d97706", // Gold
        fontHeadline: "Cinzel",
        heroTitle: "Timeless Brilliance.",
        heroSubtitle: "Discover exquisite craftsmanship and luxurious designs.",
        catName: "Bridal & Luxury",
        img1: "https://placehold.co/800x1200/fafafa/d97706?text=Diamond+Ring",
        img2: "https://placehold.co/800x1200/fafafa/d97706?text=Gold+Necklace",
        img3: "https://placehold.co/800x1200/fafafa/d97706?text=Pearl+Earrings",
        img4: "https://placehold.co/800x1200/fafafa/d97706?text=Luxury+Watch"
    },
    {
        name: "Barbería Vintage",
        primaryColor: "#b45309", // Amber/Brown
        fontHeadline: "Oswald",
        heroTitle: "Classic Cuts & Shaves.",
        heroSubtitle: "Traditional grooming for the modern gentleman.",
        catName: "Grooming Essentials",
        img1: "https://placehold.co/800x1200/27272a/b45309?text=Classic+Cut",
        img2: "https://placehold.co/800x1200/27272a/b45309?text=Straight+Razor",
        img3: "https://placehold.co/800x1200/27272a/b45309?text=Beard+Oil",
        img4: "https://placehold.co/800x1200/27272a/b45309?text=Pomade"
    },
    {
        name: "Ropa Deportiva",
        primaryColor: "#16a34a", // Green
        fontHeadline: "Anton",
        heroTitle: "Push Your Limits.",
        heroSubtitle: "High-performance activewear designed to keep you moving.",
        catName: "Performance Gear",
        img1: "https://placehold.co/800x1200/171717/16a34a?text=Running+Shoes",
        img2: "https://placehold.co/800x1200/171717/16a34a?text=Activewear",
        img3: "https://placehold.co/800x1200/171717/16a34a?text=Gym+Bag",
        img4: "https://placehold.co/800x1200/171717/16a34a?text=Smart+Watch"
    },
    {
        name: "Cosmética Natural",
        primaryColor: "#4d7c0f", // Sage Green
        fontHeadline: "Quicksand",
        heroTitle: "Pure & Organic Beauty.",
        heroSubtitle: "Nourish your skin with 100% natural and cruelty-free ingredients.",
        catName: "Skincare Line",
        img1: "https://placehold.co/800x1200/f0fdf4/4d7c0f?text=Face+Serum",
        img2: "https://placehold.co/800x1200/f0fdf4/4d7c0f?text=Organic+Cream",
        img3: "https://placehold.co/800x1200/f0fdf4/4d7c0f?text=Essential+Oils",
        img4: "https://placehold.co/800x1200/f0fdf4/4d7c0f?text=Body+Lotion"
    },
    {
        name: "Muebles Modernos",
        primaryColor: "#1d4ed8", // Blue
        fontHeadline: "Lato",
        heroTitle: "Design Your Space.",
        heroSubtitle: "Minimalist and modern furniture to elevate your home.",
        catName: "Living Room",
        img1: "https://placehold.co/800x1200/f8fafc/1d4ed8?text=Modern+Sofa",
        img2: "https://placehold.co/800x1200/f8fafc/1d4ed8?text=Coffee+Table",
        img3: "https://placehold.co/800x1200/f8fafc/1d4ed8?text=Floor+Lamp",
        img4: "https://placehold.co/800x1200/f8fafc/1d4ed8?text=Armchair"
    },
    {
        name: "Mascotas Felices",
        primaryColor: "#db2777", // Pink
        fontHeadline: "Nunito",
        heroTitle: "Everything for Your Best Friend.",
        heroSubtitle: "Premium toys, food, and accessories for happy pets.",
        catName: "Pet Supplies",
        img1: "https://placehold.co/800x1200/fdf2f8/db2777?text=Premium+Food",
        img2: "https://placehold.co/800x1200/fdf2f8/db2777?text=Chew+Toys",
        img3: "https://placehold.co/800x1200/fdf2f8/db2777?text=Cozy+Bed",
        img4: "https://placehold.co/800x1200/fdf2f8/db2777?text=Leashes"
    }
];

async function generate() {
    try {
        const [rows] = await pool.query('SELECT html_content FROM html_templates WHERE name = "Boutique Minimalista"');
        if (rows.length === 0) {
            void("Base template not found.");
            process.exit(1);
        }
        
        const baseHtml = rows[0].html_content;

        for (const v of variations) {
            let html = baseHtml;
            
            // Replace primary color in tailwind config (approximate hack)
            html = html.replace(/"primary": "#003fb1"/g, `"primary": "${v.primaryColor}"`);
            html = html.replace(/#1353d8/g, v.primaryColor);
            
            // Replace fonts
            html = html.replace(/Playfair Display/g, v.fontHeadline);
            
            // Replace Texts
            html = html.replace(/Elegance in Simplicity\./g, v.heroTitle);
            html = html.replace(/Discover curated pieces designed for the modern minimalist\. Effortless style meets meticulous craftsmanship\./g, v.heroSubtitle);
            html = html.replace(/Curated Collection/g, v.catName);
            html = html.replace(/Minimalist Boutique Catalog/g, v.name);
            
            // Replace images using a naive approach
            const imgRegex = /https:\/\/lh3\.googleusercontent\.com\/aida-public\/[a-zA-Z0-9_-]+/g;
            let imgCount = 0;
            html = html.replace(imgRegex, (match) => {
                imgCount++;
                if (imgCount === 1) return v.img1;
                if (imgCount === 2) return v.img2;
                if (imgCount === 3) return v.img3;
                return v.img4; // fallback
            });

            await pool.query('UPDATE html_templates SET html_content = ? WHERE name = ?', [html, v.name]);
            void(`Updated template: ${v.name}`);
        }
        void("All done.");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

generate();
