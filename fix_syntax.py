import re
with open('src/pages/CatalogDetails.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = re.sub(
    r'                  </button>\s*        onSuccess=\(\) => \{',
    '''                  </button>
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
        onSuccess={() => {''',
    content
)

with open('src/pages/CatalogDetails.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
