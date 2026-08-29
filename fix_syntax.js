const fs = require('fs');
let content = fs.readFileSync('src/pages/CatalogDetails.jsx', 'utf-8');

const regex = /                  <\/button>\s*        onSuccess=\(\) => \{/g;
const replacement =                   </button>
                </div>
              </form>
            </div>
          </div>
        )}
        <p className="text-gray-500 mt-4 text-sm">
          Este catálogo funciona con NicaSpot
        </p>
      </footer>
      
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProductId(null);
        }}
        onSuccess={() => {;

content = content.replace(regex, replacement);
fs.writeFileSync('src/pages/CatalogDetails.jsx', content, 'utf-8');
