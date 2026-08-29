import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, storage } from "../services/firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
  arrayUnion,
  arrayRemove,
  addDoc,
  increment,
  writeBatch,
  deleteDoc,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { useAuth } from "../context/AuthContext";
import {
  AiOutlinePlus,
  AiOutlineEdit,
  AiOutlineCamera,
  AiOutlineSearch,
  AiOutlineDelete,
  AiOutlineFolderOpen,
  AiOutlineShoppingCart,
  AiOutlineShareAlt,
} from "react-icons/ai";

import {
  FaBox,
  FaBoxOpen,
  FaStore, // Para productos
  FaImages,
  FaPhotoVideo,
  FaCamera, // Para galerÃ­a
  FaEnvelope,
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaTwitter,
  FaShareAlt,
  FaLinkedin,
  FaYoutube,
  FaTiktok,
  FaGoogle,
  FaYelp, // Para contacto
} from "react-icons/fa";

import { QRCodeSVG } from "qrcode.react";
import Swal from "sweetalert2";
import imageCompression from "browser-image-compression";
import { Helmet } from "react-helmet-async";
import Fancybox from "../components/Fancybox"; // Componente para la galerÃ­a de fotos
import GoogleMap from "../components/GoogleMap"; // Componente para el mapa de Google
import { useCart } from "../context/CartContext";
import DynamicCatalogRenderer from "../components/editor/DynamicCatalogRenderer";
import { apiFetch } from "../services/api";
import HtmlTemplateRenderer from "../components/editor/HtmlTemplateRenderer";
import ProductFormModal from "../components/products/ProductFormModal";

const QuantitySelector = ({ product, onClose, onAddToCart }) => {
  const [localQuantity, setLocalQuantity] = useState(1);

  const handleIncrement = () => {
    setLocalQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    if (localQuantity > 1) {
      setLocalQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    onAddToCart(product, localQuantity);
    onClose();
  };

  return (
    <div className="absolute top-0 left-0 right-0 bg-white p-3 shadow-lg rounded-md z-10 border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">Cantidad:</span>
        <div className="flex items-center">
          <button
            onClick={handleDecrement}
            className="w-8 h-8 flex items-center justify-center border rounded-l-md bg-gray-100 hover:bg-gray-200"
            disabled={localQuantity <= 1}
          >
            -
          </button>
          <span className="w-10 h-8 flex items-center justify-center border-t border-b bg-white">
            {localQuantity}
          </span>
          <button
            onClick={handleIncrement}
            className="w-8 h-8 flex items-center justify-center border rounded-r-md bg-gray-100 hover:bg-gray-200"
          >
            +
          </button>
        </div>
      </div>
      <button
        onClick={handleAddToCart}
        className="w-full py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
      >
        Agregar al carrito
      </button>
    </div>
  );
};

function CatalogDetails({ defaultSlug }) {
  const { id, slug: paramSlug } = useParams();
  const slug = paramSlug || defaultSlug;
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState(null);
  const [palette, setPalette] = useState(null);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [palettes, setPalettes] = useState([]);
  const [isOwner, setIsOwner] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedCatalog, setEditedCatalog] = useState({});
  const [coverPreview, setCoverPreview] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [catalogOwner, setCatalogOwner] = useState(null);
  const [ownerLoading, setOwnerLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [isCategoriesModalOpen, setIsCategoriesModalOpen] = useState(false);
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [editCategory, setEditCategory] = useState({ id: "", name: "" });

  const { user } = useAuth();
  const { cart, addToCart, removeFromCart, updateQuantity, cartTotal } =
    useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // FunciÃ³n modificada para agregar al carrito
  const handleAddToCart = (product, quantity = 1) => {
    addToCart(product, quantity, id);
    setSelectedProduct(null);

    Swal.fire({
      position: "top-end",
      icon: "success",
      title: `${quantity} ${
        quantity === 1 ? "producto" : "productos"
      } agregado(s) al carrito`,
      showConfirmButton: false,
      timer: 1000,
    });
  };

  // FunciÃ³n para manejar el clic en el carrito
  const handleCartClick = (e, product) => {
    e.stopPropagation();
    setSelectedProduct(product);
  };

  // Estado para las redes sociales
  const [socialLinks, setSocialLinks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [newSocialLink, setNewSocialLink] = useState({
    name: "",
    url: "",
    icon: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  // Estado para las pestaÃ±as
  const [activeTab, setActiveTab] = useState("productos");

  // Estados del modal de productos
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  // Estado para la galerÃ­a de fotos
  const [gallery, setGallery] = useState([]);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  // Estado para el contacto
  const [contactInfo, setContactInfo] = useState({
    phones: [],
    emails: [],
    address: "",
  });
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [newContactInfo, setNewContactInfo] = useState({
    phone: "",
    email: "",
    address: "",
  });

  // Estados para modales independientes
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("");

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setSelectedCategory(categoryId);

    // Filtrar productos basado en la categorÃ­a seleccionada
    const filtered = categoryId
      ? products.filter((product) =>
          product.categories?.some((cat) =>
            typeof cat === "string" ? cat === categoryId : cat.id === categoryId
          )
        )
      : products;

    setFilteredProducts(filtered);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let catalogData = null;

        // 1. Intentar obtener desde la API de Node (MySQL)
        try {
          let resp;
          if (slug) {
            resp = await apiFetch(`public/catalogs/by-slug/${slug}`);
          } else if (id) {
            resp = await apiFetch(`public/catalogs/${id}`);
          }
          if (resp && resp.success && resp.data) {
            catalogData = resp.data;
            if (typeof catalogData.layout_data === 'string') {
               catalogData.layout = JSON.parse(catalogData.layout_data);
            } else if (catalogData.layout_data) {
               catalogData.layout = catalogData.layout_data;
            } else if (typeof catalogData.layout === 'string') {
               catalogData.layout = JSON.parse(catalogData.layout);
            }
          }
        } catch (e) {
          void("No encontrado en API Node, intentando Firebase...", e);
        }

        // 2. Si no estÃ¡, obtener de Firebase
        if (!catalogData && id) {
          const catalogDoc = await getDoc(doc(db, "Catalogs", id));
          if (catalogDoc.exists()) {
            catalogData = { id: catalogDoc.id, ...catalogDoc.data() };
          }
        }

        if (catalogData) {
          setCatalog(catalogData);
          if (catalogData.products && Array.isArray(catalogData.products)) {
            setProducts(catalogData.products);
            setFilteredProducts(catalogData.products);
          }
          if (catalogData.categories && Array.isArray(catalogData.categories)) {
            setCategories(catalogData.categories);
          }
          setEditedCatalog({ ...catalogData });
          setSocialLinks(catalogData.socialLinks || []);
          setGallery(catalogData.gallery || []);
          setContactInfo(
            catalogData.contactInfo || { phones: [], emails: [], address: "" }
          );
          document.title = catalogData.name || catalogData.title || 'CatÃ¡logo';
          
          if (catalogData.logoUrl || catalogData.logo_url) {
             const favicon = document.getElementById("favicon") || document.querySelector("link[rel*='icon']");
             if (favicon) {
                favicon.href = catalogData.logoUrl || catalogData.logo_url;
             }
          }

          // Verificar si el usuario es el propietario
          if (user && user.uid === catalogData.userId) {
            setIsOwner(true);
          }

          // Obtener la paleta de colores
          if (catalogData.palette?.id) {
            const paletteDoc = await getDoc(
              doc(db, "Palettes", catalogData.palette.id)
            );
            if (paletteDoc.exists()) {
              setPalette(paletteDoc.data());
            }
          }

          // Obtener el dueño del catálogo
          if (catalogData.userId) {
            const userDoc = await getDoc(doc(db, "users", catalogData.userId));
            if (userDoc.exists()) {
              setCatalogOwner({ id: userDoc.id, ...userDoc.data() });
            }
          }

          // Registrar visita en Firebase (solo si tenemos el ID en Firebase)
          if (catalogData.id && (!user || (user.uid !== catalogData.userId && user.role !== "admin"))) {
             try {
                const today = new Date().toISOString().split("T")[0];
                const catalogRef = doc(db, "Catalogs", catalogData.id);
                await updateDoc(catalogRef, {
                  "stats.views": increment(1),
                  [`stats.viewsByDate.${today}`]: increment(1),
                });
             } catch(e) {
                console.warn("Could not register view in Firebase", e);
             }
          }
        } else {
          setCatalog(null);
        }
      } catch (error) {
        console.error("Error fetching catalog details:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchPalettes = async () => {
      if (!isOwner) return;
      try {
        const resp = await apiFetch('palettes/list');
        if (resp && resp.success) {
          setPalettes(resp.data);
        }
      } catch (error) {
        console.error("Error fetching palettes:", error);
      }
    };

    fetchData();
    if (id) {
       fetchPalettes();
    }
  }, [id, slug, user, isOwner]);

  useEffect(() => {
    const handlePrint = async () => {
      if (!user) {
        // Solo registrar si no estÃ¡ logueado
        try {
          const today = new Date().toISOString().split("T")[0];
          const catalogRef = doc(db, "Catalogs", id);

          await updateDoc(catalogRef, {
            "stats.prints": increment(1),
            [`stats.printsByDate.${today}`]: increment(1),
          });
        } catch (error) {
          console.error("Error tracking print:", error);
        }
      }
    };

    window.addEventListener("beforeprint", handlePrint);

    return () => {
      window.removeEventListener("beforeprint", handlePrint);
    };
  }, [id, user]);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCategory) {
      Swal.fire(
        "Error",
        "Por favor, ingresa un nombre para la categorÃ­a.",
        "error"
      );
      return;
    }

    try {
      const catalogRef = doc(db, "Catalogs", id);
      const newCategoryRef = await addDoc(
        collection(catalogRef, "categories"),
        {
          name: newCategory,
        }
      );

      // Actualizar el estado local
      setCategories([
        ...categories,
        { id: newCategoryRef.id, name: newCategory },
      ]);
      setNewCategory("");
      setIsAddCategoryModalOpen(false);
      Swal.fire("Ã‰xito", "CategorÃ­a agregada correctamente.", "success");
    } catch (error) {
      console.error("Error adding category:", error);
      Swal.fire("Error", "Hubo un problema al agregar la categorÃ­a.", "error");
    }
  };

  const updateCategory = async () => {
    if (!editCategory.name || !editCategory.name.trim()) {
      Swal.fire(
        "Error",
        "Por favor, ingresa un nombre para la categorÃ­a.",
        "error"
      );
      return;
    }

    try {
      const categoryRef = doc(
        db,
        "Catalogs",
        id,
        "categories",
        editCategory.id
      );
      await updateDoc(categoryRef, {
        name: editCategory.name.trim(),
      });

      // Actualizar el estado local
      setCategories(
        categories.map((cat) =>
          cat.id === editCategory.id
            ? { ...cat, name: editCategory.name.trim() }
            : cat
        )
      );

      setIsEditCategoryModalOpen(false);
      Swal.fire("Ã‰xito", "CategorÃ­a actualizada correctamente.", "success");
    } catch (error) {
      console.error("Error editing category:", error);
      Swal.fire(
        "Error",
        "Hubo un problema al actualizar la categorÃ­a.",
        "error"
      );
    }
  };

  const handleEditCategory = (category) => {
    setEditCategory({ id: category.id, name: category.name });
    setIsEditCategoryModalOpen(true);
  };

  // Dentro del componente CatalogDetails
  const handleProductClick = async (productId) => {
    if (!user) {
      // Solo registrar si el usuario no estÃ¡ logueado
      try {
        const today = new Date().toISOString().split("T")[0];
        const catalogRef = doc(db, "Catalogs", id);

        // Actualizar estadÃ­sticas de clicks
        await updateDoc(catalogRef, {
          "stats.clicks": increment(1),
          [`stats.clicksByDate.${today}`]: increment(1),
        });

        // Si quieres registrar clicks por producto tambiÃ©n
        const productRef = doc(db, "Catalogs", id, "products", productId);
        await updateDoc(productRef, {
          "stats.clicks": increment(1),
          [`stats.clicksByDate.${today}`]: increment(1),
        });
      } catch (error) {
        console.error("Error tracking click:", error);
      }
    }
  };
  const deleteCategory = async (categoryId) => {
    const result = await Swal.fire({
      title: "Â¿EstÃ¡s seguro?",
      text: "Â¡Esta acciÃ³n eliminarÃ¡ la categorÃ­a y la quitarÃ¡ de todos los productos asociados!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "SÃ­, eliminar",
    });
  
    if (result.isConfirmed) {
      try {
        // 1. Primero, obtener todos los productos que tienen esta categorÃ­a
        const productsSnapshot = await getDocs(
          collection(db, "Catalogs", id, "products")
        );
        
        // 2. Actualizar cada producto para eliminar la referencia a esta categorÃ­a
        const batch = writeBatch(db);
        
        productsSnapshot.forEach((productDoc) => {
          const productData = productDoc.data();
          if (productData.categories && productData.categories.includes(categoryId)) {
            const productRef = doc(db, "Catalogs", id, "products", productDoc.id);
            batch.update(productRef, {
              categories: arrayRemove(categoryId)
            });
          }
        });
        
        // 3. Ejecutar todas las actualizaciones de productos en un solo lote
        await batch.commit();
        
        // 4. Eliminar la categorÃ­a
        const resp = await apiFetch(`categories/${categoryId}`, { method: 'DELETE' });
        if (!resp.success) {
            throw new Error(resp.message || "Error eliminando categorÃ­a");
        }
  
        // 5. Actualizar el estado local
        setCategories(categories.filter((cat) => cat.id !== categoryId));
        
        Swal.fire("Ã‰xito", "CategorÃ­a eliminada correctamente.", "success");
      } catch (error) {
        console.error("Error deleting category:", error);
        Swal.fire(
          "Error",
          "Hubo un problema al eliminar la categorÃ­a.",
          "error"
        );
      }
    }
  };

  // FunciÃ³n para abrir el modal de agregar red social
  const openModal = () => {
    setIsModalOpen(true);
  };

  // FunciÃ³n para cerrar el modal
  const closeModal = () => {
    setIsModalOpen(false);
    setNewSocialLink({ name: "", url: "", icon: "" }); // Limpiar el formulario
  };

  const addProduct = async (product) => {
    try {
      const catalogRef = doc(db, "Catalogs", id);
      await addDoc(collection(catalogRef, "products"), {
        ...product,
        category: selectedCategory, // AsegÃºrate de incluir la categorÃ­a
      });
      // Actualizar la lista de productos
      fetchProducts();
    } catch (error) {
      console.error("Error adding product:", error);
    }
  };

  const savePhone = async (e) => {
    e.preventDefault();
    if (!newContactInfo.phone) {
      Swal.fire("Error", "Por favor, ingresa un nÃºmero de telÃ©fono.", "error");
      return;
    }

    try {
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        "contactInfo.phones": arrayUnion(newContactInfo.phone),
      });

      // Actualizar el estado local
      setContactInfo((prevContactInfo) => ({
        ...prevContactInfo,
        phones: [...prevContactInfo.phones, newContactInfo.phone],
      }));

      // Limpiar el campo de telÃ©fono
      setNewContactInfo((prevInfo) => ({
        ...prevInfo,
        phone: "",
      }));

      // Cerrar el modal y mostrar alerta de Ã©xito
      setIsPhoneModalOpen(false);
      Swal.fire("Ã‰xito", "TelÃ©fono agregado correctamente.", "success");
    } catch (error) {
      console.error("Error saving phone:", error);
      Swal.fire("Error", "Hubo un problema al guardar el telÃ©fono.", "error");
    }
  };

  // FunciÃ³n para guardar un nuevo correo
  const saveEmail = async (e) => {
    e.preventDefault();
    if (!newContactInfo.email) {
      Swal.fire("Error", "Por favor, ingresa un correo electrÃ³nico.", "error");
      return;
    }

    try {
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        "contactInfo.emails": arrayUnion(newContactInfo.email),
      });

      // Actualizar el estado local
      setContactInfo((prevContactInfo) => ({
        ...prevContactInfo,
        emails: [...prevContactInfo.emails, newContactInfo.email],
      }));

      // Limpiar el campo de correo
      setNewContactInfo((prevInfo) => ({
        ...prevInfo,
        email: "",
      }));

      // Cerrar el modal y mostrar alerta de Ã©xito
      setIsEmailModalOpen(false);
      Swal.fire("Ã‰xito", "Correo agregado correctamente.", "success");
    } catch (error) {
      console.error("Error saving email:", error);
      Swal.fire("Error", "Hubo un problema al guardar el correo.", "error");
    }
  };

  // FunciÃ³n para guardar la direcciÃ³n
  const saveAddress = async (e) => {
    e.preventDefault();
    if (!newContactInfo.address) {
      Swal.fire("Error", "Por favor, ingresa una direcciÃ³n.", "error");
      return;
    }

    try {
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        "contactInfo.address": newContactInfo.address,
      });

      // Actualizar el estado local
      setContactInfo((prevContactInfo) => ({
        ...prevContactInfo,
        address: newContactInfo.address,
      }));

      // Limpiar el campo de direcciÃ³n
      setNewContactInfo((prevInfo) => ({
        ...prevInfo,
        address: "",
      }));

      // Cerrar el modal y mostrar alerta de Ã©xito
      setIsAddressModalOpen(false);
      Swal.fire("Ã‰xito", "DirecciÃ³n actualizada correctamente.", "success");
    } catch (error) {
      console.error("Error saving address:", error);
      Swal.fire("Error", "Hubo un problema al guardar la direcciÃ³n.", "error");
    }
  };
  // FunciÃ³n para guardar una nueva red social
  const saveSocialLink = async () => {
    if (!newSocialLink.name || !newSocialLink.url || !newSocialLink.icon) {
      Swal.fire("Error", "Por favor, completa todos los campos.", "error");
      return;
    }

    setIsSaving(true);

    try {
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        socialLinks: arrayUnion(newSocialLink),
      });

      // Actualizar el estado local
      setSocialLinks([...socialLinks, newSocialLink]);

      // Cerrar el modal y mostrar alerta de Ã©xito
      closeModal();
      Swal.fire("Ã‰xito", "Red social agregada correctamente.", "success");
    } catch (error) {
      console.error("Error saving social link:", error);
      Swal.fire("Error", "Hubo un problema al guardar la red social.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageChange = async (e, type) => {
    const file = e.target.files[0];
    
    if (!file) return;
    
    // Validar tipo de archivo
    if (!file.type.match("image.*")) {
      Swal.fire({
        icon: "error",
        title: "Formato invÃ¡lido",
        text: "Por favor selecciona un archivo de imagen (JPEG, PNG, etc.)",
      });
      return;
    }
    
    // Validar tamaÃ±o (ejemplo: mÃ¡ximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "Archivo muy grande",
        text: "La imagen no debe exceder los 5MB",
      });
      return;
    }
  
    try {
      // Mostrar loading
      Swal.fire({
        title: "Subiendo imagen...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });
  
      // PrevisualizaciÃ³n
      const reader = new FileReader();
      reader.onload = (event) => {
        if (type === "cover") {
          setCoverPreview(event.target.result);
        } else {
          setLogoPreview(event.target.result);
        }
      };
      reader.readAsDataURL(file);
  
      // Comprimir imagen antes de subir (opcional)
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: type === "cover" ? 1920 : 800,
        useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
  
      // Subir a Firebase Storage
      const storageRef = ref(
        storage,
        `catalogs/${id}/${type}/${Date.now()}_${compressedFile.name}`
      );
      await uploadBytes(storageRef, compressedFile);
      const downloadURL = await getDownloadURL(storageRef);
  
      // Actualizar en Firestore
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        [type === "cover" ? "coverImageUrl" : "logoUrl"]: downloadURL,
      });
  
      // Actualizar estado local
      setCatalog({
        ...catalog,
        [type === "cover" ? "coverImageUrl" : "logoUrl"]: downloadURL,
      });
  
      Swal.close();
      Swal.fire({
        icon: "success",
        title: "Â¡Ã‰xito!",
        text: `Imagen de ${type === "cover" ? "portada" : "logo"} actualizada`,
        timer: 1500,
      });
    } catch (error) {
      console.error(`Error updating ${type} image:`, error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: `No se pudo actualizar la imagen: ${error.message}`,
      });
    }
  };

  // FunciÃ³n para eliminar una red social
  const deleteSocialLink = async (index) => {
    const result = await Swal.fire({
      title: "Â¿EstÃ¡s seguro?",
      text: "Â¡No podrÃ¡s revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "SÃ­, eliminarlo",
    });

    if (result.isConfirmed) {
      const linkToDelete = socialLinks[index];
      try {
        const catalogRef = doc(db, "Catalogs", id);
        await updateDoc(catalogRef, {
          socialLinks: arrayRemove(linkToDelete),
        });

        // Actualizar el estado local
        setSocialLinks(socialLinks.filter((_, i) => i !== index));
        Swal.fire("Ã‰xito", "Red social eliminada correctamente.", "success");
      } catch (error) {
        console.error("Error deleting social link:", error);
        Swal.fire(
          "Error",
          "Hubo un problema al eliminar la red social.",
          "error"
        );
      }
    }
  };

  const deleteProduct = async (productId) => {
    const result = await Swal.fire({
      title: "Â¿EstÃ¡s seguro?",
      text: "Â¡No podrÃ¡s revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "SÃ­, eliminarlo",
    });

    if (result.isConfirmed) {
      try {
        const resp = await apiFetch(`products/${productId}`, { method: 'DELETE' });
        if (resp.success) {
          // Actualizar el estado local
          setProducts(products.filter((product) => product.id !== productId));
          setFilteredProducts(
            filteredProducts.filter((product) => product.id !== productId)
          );
          Swal.fire("Ã‰xito", "Producto eliminado correctamente.", "success");
        } else {
          Swal.fire("Error", resp.message || "Error al eliminar producto.", "error");
        }
      } catch (error) {
        console.error("Error deleting product:", error);
        Swal.fire(
          "Error",
          "Hubo un problema al eliminar el producto.",
          "error"
        );
      }
    }
  };

  // Renderizar botones de editar y eliminar en cada producto
  const renderProductActions = (product) => {
    if (!isOwner) return null;

    return (
      <div className="flex gap-2 mt-2">
        <button
          onClick={() => {
            setEditingProductId(product.id);
            setIsProductModalOpen(true);
          }}
          className="px-2 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          <AiOutlineEdit />
        </button>
        <button
          onClick={() => deleteProduct(product.id)}
          className="px-2 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
        >
          <AiOutlineDelete />
        </button>
      </div>
    );
  };

  // FunciÃ³n para editar una red social
  const editSocialLink = async (index) => {
    const linkToEdit = socialLinks[index];
    setNewSocialLink(linkToEdit);
    setIsModalOpen(true);
  };

  // FunciÃ³n para manejar cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewSocialLink({ ...newSocialLink, [name]: value });
  };

  // FunciÃ³n para seleccionar un Ã­cono
  const selectIcon = (icon) => {
    setNewSocialLink({ ...newSocialLink, icon });
  };

  // FunciÃ³n para buscar productos
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    setFilteredProducts(
      products.filter((product) => product.name.toLowerCase().includes(term))
    );
  };

  // FunciÃ³n para subir imÃ¡genes a la galerÃ­a
  const uploadImages = async () => {
    if (selectedImages.length === 0) {
      Swal.fire("Error", "Por favor, selecciona al menos una imagen.", "error");
      return;
    }

    setIsUploading(true);

    try {
      const catalogRef = doc(db, "Catalogs", id);

      // Comprimir y subir cada imagen
      const uploadPromises = selectedImages.map(async (image) => {
        // Opciones de compresiÃ³n
        const options = {
          maxSizeMB: 1, // TamaÃ±o mÃ¡ximo en MB
          maxWidthOrHeight: 1024, // ResoluciÃ³n mÃ¡xima
          useWebWorker: true, // Usar un hilo separado para la compresiÃ³n
          fileType: "image/jpeg", // Formato de salida
        };

        // Comprimir la imagen
        const compressedFile = await imageCompression(image, options);

        // Subir la imagen comprimida a Firebase Storage
        const storageRef = ref(
          storage,
          `catalogs/${id}/gallery/${compressedFile.name}`
        );
        await uploadBytes(storageRef, compressedFile);

        // Obtener la URL de la imagen subida
        const url = await getDownloadURL(storageRef);
        return url;
      });

      // Esperar a que todas las imÃ¡genes se suban
      const urls = await Promise.all(uploadPromises);

      // Actualizar el catÃ¡logo con las nuevas URLs de las imÃ¡genes
      await updateDoc(catalogRef, {
        gallery: arrayUnion(...urls),
      });

      // Actualizar el estado local
      setGallery([...gallery, ...urls]);
      setSelectedImages([]);
      setIsGalleryModalOpen(false);

      // Mostrar alerta de Ã©xito
      Swal.fire("Ã‰xito", "ImÃ¡genes subidas correctamente.", "success");
    } catch (error) {
      console.error("Error uploading images:", error);
      Swal.fire("Error", "Hubo un problema al subir las imÃ¡genes.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  // FunciÃ³n para eliminar una imagen de la galerÃ­a
  const deleteImage = async (imageUrl) => {
    const result = await Swal.fire({
      title: "Â¿EstÃ¡s seguro?",
      text: "Â¡No podrÃ¡s revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "SÃ­, eliminarla",
    });

    if (result.isConfirmed) {
      try {
        // Eliminar la imagen de Firebase Storage
        const imageRef = ref(storage, imageUrl);
        await deleteObject(imageRef);

        // Eliminar la URL de la galerÃ­a en Firestore
        const catalogRef = doc(db, "Catalogs", id);
        await updateDoc(catalogRef, {
          gallery: arrayRemove(imageUrl),
        });

        // Actualizar el estado local
        setGallery(gallery.filter((img) => img !== imageUrl));
        Swal.fire("Ã‰xito", "Imagen eliminada correctamente.", "success");
      } catch (error) {
        console.error("Error deleting image:", error);
        Swal.fire("Error", "Hubo un problema al eliminar la imagen.", "error");
      }
    }
  };

  // FunciÃ³n para agregar informaciÃ³n de contacto
  const saveContactInfo = async () => {
    if (!newContactInfo.address) {
      Swal.fire("Error", "Por favor, ingresa una direcciÃ³n.", "error");
      return;
    }

    try {
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        contactInfo: {
          phones: newContactInfo.phone
            ? [...contactInfo.phones, newContactInfo.phone]
            : contactInfo.phones,
          emails: newContactInfo.email
            ? [...contactInfo.emails, newContactInfo.email]
            : contactInfo.emails,
          address: newContactInfo.address,
        },
      });

      // Actualizar el estado local
      setContactInfo({
        phones: newContactInfo.phone
          ? [...contactInfo.phones, newContactInfo.phone]
          : contactInfo.phones,
        emails: newContactInfo.email
          ? [...contactInfo.emails, newContactInfo.email]
          : contactInfo.emails,
        address: newContactInfo.address,
      });

      // Cerrar el modal y mostrar alerta de Ã©xito
      setIsContactModalOpen(false);
      Swal.fire(
        "Ã‰xito",
        "InformaciÃ³n de contacto actualizada correctamente.",
        "success"
      );
    } catch (error) {
      console.error("Error saving contact info:", error);
      Swal.fire(
        "Error",
        "Hubo un problema al guardar la informaciÃ³n de contacto.",
        "error"
      );
    }
  };

  // FunciÃ³n para eliminar un telÃ©fono o correo
  const deleteContactInfo = async (type, index) => {
    try {
      const catalogRef = doc(db, "Catalogs", id);
      const updatedInfo = { ...contactInfo };
      if (type === "phone") {
        updatedInfo.phones.splice(index, 1);
      } else if (type === "email") {
        updatedInfo.emails.splice(index, 1);
      }

      await updateDoc(catalogRef, {
        contactInfo: updatedInfo,
      });

      // Actualizar el estado local
      setContactInfo(updatedInfo);
      Swal.fire("Ã‰xito", "InformaciÃ³n eliminada correctamente.", "success");
    } catch (error) {
      console.error("Error deleting contact info:", error);
      Swal.fire(
        "Error",
        "Hubo un problema al eliminar la informaciÃ³n.",
        "error"
      );
    }
  };

  const handleShareCatalog = async () => {
    const catalogUrl = `${window.location.origin}/#/catalogs/${id}`;
    const shareTitle = catalog.title;
    const shareText = catalog.description || "Echa un vistazo a este catÃ¡logo";

    // Generar el QR una sola vez si no existe
    if (!qrCodeData) {
      setQrCodeData({
        url: catalogUrl,
        title: shareTitle,
        text: shareText,
      });
    }

    // FunciÃ³n para copiar el enlace al portapapeles
    const copyToClipboard = () => {
      navigator.clipboard
        .writeText(catalogUrl)
        .then(() => {
          Swal.fire({
            icon: "success",
            title: "Enlace copiado",
            text: "El enlace ha sido copiado al portapapeles",
            timer: 1500,
            showConfirmButton: false,
          });
        })
        .catch(() => {
          // Fallback para navegadores antiguos
          const input = document.createElement("input");
          input.value = catalogUrl;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
          Swal.fire({
            icon: "success",
            title: "Enlace copiado",
            text: "El enlace ha sido copiado al portapapeles",
            timer: 1500,
            showConfirmButton: false,
          });
        });
    };

    // FunciÃ³n mejorada para descargar QR
    const downloadQR = () => {
      if (!qrCodeData) return;

      // Crear un canvas temporal
      const canvas = document.createElement("canvas");
      const size = 256; // TamaÃ±o del QR
      canvas.width = size;
      canvas.height = size;

      // Obtener el contexto del canvas
      const ctx = canvas.getContext("2d");

      // Dibujar fondo blanco
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, size, size);

      // Crear SVG string con react-qr-code
      const svgString = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${size - 16}" height="${
        size - 16
      }" viewBox="0 0 ${size - 16} ${size - 16}">
          ${document.getElementById("qr-canvas").innerHTML}
        </svg>
      `;

      // Crear imagen para dibujar en el canvas
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 8, 8, size - 16, size - 16);

        // Convertir a PNG y descargar
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `qr-${catalog.title.replace(/[^a-z0-9]/gi, "_")}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, "image/png");
      };

      img.src =
        "data:image/svg+xml;base64," +
        btoa(unescape(encodeURIComponent(svgString)));
    };

    // Mostrar el modal de compartir
    Swal.fire({
      title: "Compartir catÃ¡logo",
      html: `
        <div class="text-center">
          <div class="mb-4">
            <img src="${catalog.coverImageUrl}" 
                 alt="${catalog.title}" 
                 class="w-full h-40 object-cover mb-3 rounded-lg mx-auto">
            <h3 class="text-lg font-bold">${shareTitle}</h3>
            <p class="text-gray-600 text-sm">${shareText}</p>
          </div>
          
          
          <div class="mb-3">
            <input 
              type="text" 
              readonly 
              value="${catalogUrl}" 
              class="w-full p-2 border rounded text-sm mb-2 bg-gray-50"
            >
            <button 
              id="copy-link-btn"
              class="w-full px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm transition-colors"
            >
              Copiar enlace
            </button>
          </div>
          
          
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      width: "90%",
      maxWidth: "400px",
      didOpen: () => {
        // Agregar eventos a los botones
        document
          .getElementById("copy-link-btn")
          ?.addEventListener("click", copyToClipboard);
        document
          .getElementById("download-qr-btn")
          ?.addEventListener("click", downloadQR);

        // Si no hay QR generado, generarlo
        if (!qrCodeData) {
          setQrCodeData({
            url: catalogUrl,
            title: shareTitle,
            text: shareText,
          });
        }
      },
      willClose: () => {
        // Limpiar event listeners
        document
          .getElementById("copy-link-btn")
          ?.removeEventListener("click", copyToClipboard);
        document
          .getElementById("download-qr-btn")
          ?.removeEventListener("click", downloadQR);
      },
    });
  };

  // FunciÃ³n para editar datos generales del catÃ¡logo
  const saveCatalogDetails = async () => {
    if (!editedCatalog.title || !editedCatalog.description) {
      Swal.fire("Error", "Por favor, completa todos los campos.", "error");
      return;
    }

    try {
      const catalogRef = doc(db, "Catalogs", id);
      await updateDoc(catalogRef, {
        title: editedCatalog.title,
        description: editedCatalog.description,
      });

      // Actualizar el estado local
      setCatalog({ ...catalog, ...editedCatalog });
      setEditMode(false);
      Swal.fire(
        "Ã‰xito",
        "Datos del catÃ¡logo actualizados correctamente.",
        "success"
      );
    } catch (error) {
      console.error("Error saving catalog details:", error);
      Swal.fire(
        "Error",
        "Hubo un problema al guardar los datos del catÃ¡logo.",
        "error"
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Navbar Skeleton */}
        <div className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
              <div className="w-32 h-6 bg-gray-200 animate-pulse rounded"></div>
            </div>
            <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header & Search */}
          <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="w-full md:w-1/3">
              <div className="h-10 bg-gray-200 animate-pulse rounded-full w-full"></div>
            </div>
            <div className="w-full md:w-1/4">
              <div className="h-10 bg-gray-200 animate-pulse rounded-full w-full"></div>
            </div>
          </div>
          
          {/* Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={`skel-${n}`} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col h-full">
                <div className="w-full h-48 bg-gray-200 animate-pulse rounded-xl mb-4"></div>
                <div className="h-5 bg-gray-200 animate-pulse rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 animate-pulse rounded w-full mb-1"></div>
                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2 mb-4"></div>
                <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div className="h-6 bg-gray-200 animate-pulse rounded w-1/3"></div>
                  <div className="h-10 w-24 bg-gray-200 animate-pulse rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!catalog) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500 text-xl">No se encontrÃ³ el catÃ¡logo.</p>
      </div>
    );
  }

  if (catalogOwner?.status === "suspended") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500 text-xl">
          Este catÃ¡logo no estÃ¡ disponible porque la cuenta del propietario ha
          sido suspendida.
        </p>
      </div>
    );
  }
  // Craft.js layouts are typically objects mapping node IDs, or a JSON string.
  const hasCraftLayout = catalog.layout && (typeof catalog.layout === 'object' ? Object.keys(catalog.layout).length > 0 : catalog.layout.length > 0);
  
  if (hasCraftLayout) {
    return (
      <div className="relative">
        <Helmet>
          <title>{catalog.title}</title>
          <meta name="description" content={catalog.description} />
        </Helmet>
        <DynamicCatalogRenderer 
          layout={catalog.layout} 
          products={filteredProducts}
          logoUrl={catalog.logoUrl || catalog.logo_url || ''}
          catalogTitle={catalog.title || catalog.name || ''}
        />
        
        {/* Floating Admin Controls for Catalog Owner */}
        {isOwner && (
          <div className="fixed bottom-6 left-6 z-[9000] flex flex-col gap-3">
            <button
              onClick={() => {
                setEditingProductId(null);
                setIsProductModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-2xl transition-transform hover:scale-110 flex items-center justify-center group relative"
              title="AÃ±adir Producto"
            >
              <AiOutlinePlus className="w-6 h-6" />
              <span className="absolute left-16 bg-gray-900 text-white text-sm px-3 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity">
                AÃ±adir Producto
              </span>
            </button>
            <button
              onClick={() => window.open(`/#/catalogs/edit/${catalog.uuid || id}`, '_blank')}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-4 shadow-2xl transition-transform hover:scale-110 flex items-center justify-center group relative"
              title="Editar DiseÃ±o (Nueva pestaÃ±a)"
            >
              <AiOutlineEdit className="w-6 h-6" />
              <span className="absolute left-16 bg-gray-900 text-white text-sm px-3 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity">
                Editar DiseÃ±o
              </span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 relative">
      
<Helmet>
  <title>{catalog.seo_title || catalog.title || catalog.name || 'CatÃ¡logo Digital'}</title>
  <meta name="description" content={catalog.seo_description || catalog.description || ''} />
  {catalog.seo_keywords && <meta name="keywords" content={catalog.seo_keywords} />}
  
  {/* Canonical Link */}
  <link rel="canonical" href={catalog.custom_domain ? `https://${catalog.custom_domain}` : (catalog.subdomain ? `https://${catalog.subdomain}.nicaspotni.com` : window.location.href)} />

  {/* Open Graph - Google / Facebook / WhatsApp */}
  <meta property="og:title" content={catalog.seo_title || catalog.title || catalog.name} />
  <meta property="og:description" content={catalog.seo_description || catalog.description} />
  <meta property="og:image" content={catalog.seo_image_url || catalog.seoImageUrl || catalog.cover_image_url || catalog.coverImageUrl} />
  <meta property="og:url" content={catalog.custom_domain ? `https://${catalog.custom_domain}` : window.location.href} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="NicaSpot CatÃ¡logos" />
  
  {/* Twitter Card */}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={catalog.seo_title || catalog.title || catalog.name} />
  <meta name="twitter:description" content={catalog.seo_description || catalog.description} />
  <meta name="twitter:image" content={catalog.seo_image_url || catalog.seoImageUrl || catalog.cover_image_url || catalog.coverImageUrl} />
</Helmet>
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-lg"
        style={{ backgroundImage: `url(${catalog.coverImageUrl})` }}
      ></div>
      <div className="relative max-w-full sm:max-w-[90%] mx-auto bg-white bg-opacity-40 rounded-lg shadow-md p-4 sm:p-6">
        {/* Imagen de portada */}
        <div className="relative w-full h-48 sm:h-72">
          <img
            src={coverPreview || catalog.coverImageUrl}
            alt={catalog.title}
            className="w-full h-48 sm:h-72 object-cover rounded-md"
          />
          {isOwner && (
            <label className="absolute bottom-2 right-2 p-2 rounded-full bg-white cursor-pointer shadow-lg">
              <AiOutlineCamera  size={24} />
              <input
  type="file"
  accept="image/*"
  className="hidden"
  onChange={(e) => handleImageChange(e, "cover")}
/>
            </label>
          )}
        </div>
        {/* Logo y tÃ­tulo */}
        <div className="flex flex-col sm:flex-row items-center mt-4 text-center sm:text-left">
          <div className="relative w-16 h-16 sm:w-24 sm:h-24">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-md bg-gray-100 overflow-hidden flex items-center justify-center">
              <img
                src={logoPreview || catalog.logoUrl}
                alt="Logo"
                className="max-w-full max-h-full object-contain p-1"
              />
            </div>
            {isOwner && (
              <label className="absolute bottom-0 right-0 bg-white p-1 sm:p-2 rounded-full cursor-pointer shadow-lg">
                <AiOutlineCamera size={16} className="sm:w-5 sm:h-5" />
                <input
  type="file"
  accept="image/*"
  className="hidden"
  onChange={(e) => handleImageChange(e, "logo")}
/>
              </label>
            )}
          </div>
          <div className="flex flex-col items-center sm:items-start mt-2 sm:mt-0 sm:ml-4">
            {/* TÃ­tulo */}
            <h1
              className="text-2xl sm:text-3xl font-bold"
              style={{ color: palette?.colors[0] }}
            >
              {catalog.title}
            </h1>

            {/* BotÃ³n "Compartir" (ahora debajo del tÃ­tulo) */}
            <button
              style={{
                backgroundColor: palette?.colors[2],
                color: palette?.colors[3] || "white", // Color de texto contrastante
              }}
              onClick={handleShareCatalog}
              className="mt-2 px-3 py-1 bg-blue-500 text-white text-sm rounded-lg flex items-center gap-1"
            >
              <AiOutlineShareAlt size={14} /> Compartir
            </button>
          </div>
        </div>
        {/* Redes sociales */}
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          {socialLinks.map((link, index) => (
            <div key={index} className="flex flex-col items-center">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-2xl hover:opacity-75 transition-opacity"
                style={{ color: palette?.colors[0] }}
              >
                {link.icon === "facebook" && <FaFacebook />}
                {link.icon === "instagram" && <FaInstagram />}
                {link.icon === "linkedin" && <FaLinkedin />}
                {link.icon === "youtube" && <FaYoutube />}
                {link.icon === "tiktok" && <FaTiktok />}
                {link.icon === "google" && <FaGoogle />}
                {link.icon === "yelp" && <FaYelp />}
              </a>
              {isOwner && (
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => editSocialLink(index)}
                    className="text-sm text-blue-500 hover:text-blue-700"
                  >
                    <AiOutlineEdit />
                  </button>
                  <button
                    onClick={() => deleteSocialLink(index)}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    <AiOutlineDelete />
                  </button>
                </div>
              )}
            </div>
          ))}
          {isOwner && (
            <button
              onClick={openModal}
              className="text-2xl hover:opacity-75 transition-opacity"
              style={{ color: palette?.colors[0] }}
              title="Agregar red social"
            >
              <AiOutlinePlus />
            </button>
          )}
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => setActiveTab("productos")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              activeTab === "productos"
                ? "bg-gray-300 opacity-95"
                : "bg-gray-200 opacity-50"
            }`}
          >
            <FaBox className="md:hidden" />
            <span className="hidden md:inline">Productos y Servicios</span>
          </button>

          <button
            onClick={() => setActiveTab("galeria")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              activeTab === "galeria"
                ? "bg-gray-300 opacity-95"
                : "bg-gray-200 opacity-50"
            }`}
          >
            <FaImages className="md:hidden" />
            <span className="hidden md:inline">GalerÃ­a de Fotos</span>
          </button>

          <button
            onClick={() => setActiveTab("contacto")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              activeTab === "contacto"
                ? "bg-gray-300 opacity-95"
                : "bg-gray-200 opacity-50"
            }`}
          >
            <FaEnvelope className="md:hidden" />
            <span className="hidden md:inline">Contacto</span>
          </button>
        </div>
        {/* Contenido de las pestaÃ±as */}
        {activeTab === "productos" && (
          <>
            {/* DescripciÃ³n */}
            <p
              className="mt-2 text-center sm:text-left"
              style={{ color: palette?.colors[1] }}
            >
              {catalog.description}
            </p>

            {/* BotÃ³n de agregar producto */}
            {isOwner && (
              <button
                style={{
                  backgroundColor: palette?.colors[2],
                  color: palette?.colors[3] || "white", // Color de texto contrastante
                }}
                onClick={() => {
                  setEditingProductId(null);
                  setIsProductModalOpen(true);
                }}
                className="mt-4 px-4 py-2 font-semibold rounded-lg w-full sm:w-auto"
              >
                <AiOutlinePlus className="mr-2 inline" /> AÃ±adir Producto
              </button>
            )}

            {isOwner && (
              <button
                onClick={() => setIsCategoriesModalOpen(true)}
                className=" z-40 fixed lg:bottom-5 bottom-20 right-4 p-4 bg-purple-500 text-white rounded-full shadow-lg hover:bg-purple-600 transition-colors"
                title="Categorias"
              >
                <AiOutlineFolderOpen size={24} />
              </button>
            )}

            {/* Barra de bÃºsqueda */}
            {/* Barra de bÃºsqueda y filtro por categorÃ­as - ahora en la misma lÃ­nea */}
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearch}
                  placeholder="Buscar productos..."
                  className="w-full p-2 pl-10 bg-white bg-opacity-40 backdrop-blur-md border rounded-md"
                />
                <AiOutlineSearch className="absolute left-3 top-3 text-gray-600" />
              </div>
              <div className="relative flex-1">
                <select
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                  className="w-full p-2 pl-10 bg-white bg-opacity-40 backdrop-blur-md border rounded-md appearance-none"
                >
                  <option value="">Todas las categorÃ­as</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <AiOutlineFolderOpen className="absolute left-3 top-3 text-gray-600" />
              </div>
            </div>
            {isCategoriesModalOpen && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h2 className="text-xl font-bold mb-4">CategorÃ­as</h2>
                  <ul className="mb-4">
                    {categories.map((category) => (
                      <li
                        key={category.id}
                        className="flex justify-between items-center mb-2"
                      >
                        <span>{category.name}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditCategory(category)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <AiOutlineEdit />
                          </button>
                          <button
                            onClick={() => deleteCategory(category.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <AiOutlineDelete />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsCategoriesModalOpen(false)}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                    >
                      Cerrar
                    </button>
                    <button
                      onClick={() => setIsAddCategoryModalOpen(true)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg"
                    >
                      Agregar CategorÃ­a
                    </button>
                  </div>
                </div>
              </div>
            )}

            {isAddCategoryModalOpen && (
              <div className="z-50 fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h2 className="text-xl font-bold mb-4">Agregar CategorÃ­a</h2>
                  <form onSubmit={addCategory}>
                    {" "}
                    {/* Usar onSubmit en el formulario */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-1">
                        Nombre
                      </label>
                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full p-2 border rounded-md"
                        placeholder="Ej: Ropa"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button" // Cambiar a type="button" para evitar el envÃ­o del formulario
                        onClick={() => setIsAddCategoryModalOpen(false)}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit" // Este botÃ³n enviarÃ¡ el formulario
                        className="px-4 py-2 bg-green-500 text-white rounded-lg"
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {isEditCategoryModalOpen && (
              <div className="z-50 fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h2 className="text-xl font-bold mb-4">Editar CategorÃ­a</h2>
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      value={editCategory.name}
                      onChange={(e) =>
                        setEditCategory({
                          ...editCategory,
                          name: e.target.value,
                        })
                      }
                      className="w-full p-2 border rounded-md"
                      placeholder="Nombre de la categorÃ­a"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsEditCategoryModalOpen(false)}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={updateCategory}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg"
                    >
                      Guardar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Lista de productos */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 z-0">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="p-4 rounded-lg shadow-lg bg-white bg-opacity-50 backdrop-blur-md cursor-pointer transition-transform transform hover:scale-105 relative"
                >
                  <div
                    onClick={() => {
                      handleProductClick(product.id);
                      navigate(`/catalogs/${id}/products/${product.id}`);
                    }}
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-64 object-cover rounded-md"
                    />
                    <h2
                      className="mt-2 text-xl font-bold"
                      style={{
                        color: palette?.colors[0],
                        textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", // Ajusta los valores segÃºn necesites
                      }}
                    >
                      {product.name}
                    </h2>
                    <p className="text-gray-700">
                      {product.price !== null
                        ? `C$${product.price.toFixed(2)}`
                        : "Precio no disponible"}
                    </p>
                  </div>
                  {/* BotÃ³n de agregar al carrito */}
                  <button
                    style={{
                      backgroundColor: palette?.colors[2],
                      color: palette?.colors[3] || "white", // Color de texto contrastante
                    }}
                    onClick={(e) => handleCartClick(e, product)}
                    className="absolute top-2 right-2 p-2 rounded-full"
                    title="Agregar al carrito"
                  >
                    <AiOutlineShoppingCart />
                  </button>

                  {/* Selector de cantidad */}
                  {selectedProduct?.id === product.id && (
                    <QuantitySelector
                      product={product}
                      onClose={() => setSelectedProduct(null)}
                      onAddToCart={handleAddToCart}
                    />
                  )}

                  {renderProductActions(product)}
                </div>
              ))}
            </div>
          </>
        )}
        {activeTab === "galeria" && (
          <>
            {/* GalerÃ­a de fotos */}
            {isOwner && (
              <button
                onClick={() => setIsGalleryModalOpen(true)}
                className="mt-4 px-4 py-2 bg-green-500 text-white font-semibold rounded-lg w-full sm:w-auto"
              >
                <AiOutlinePlus className="mr-2 inline" /> Agregar a GalerÃ­a
              </button>
            )}
            <Fancybox>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gallery.map((image, index) => (
                  <div key={index} className="relative">
                    <a
                      href={image}
                      data-fancybox="gallery"
                      className="block w-full h-72 sm:h-72 rounded-lg overflow-hidden"
                    >
                      <img
                        src={image}
                        alt={`Gallery ${index}`}
                        className="w-full h-full object-cover"
                      />
                    </a>
                    {isOwner && (
                      <button
                        onClick={() => deleteImage(image)}
                        className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <AiOutlineDelete />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </Fancybox>
          </>
        )}
        {activeTab === "contacto" && (
          <>
            {/* Mapa de Google */}
            {/* <div className="mt-6 w-full h-96 mb-8">
              <GoogleMap address={contactInfo.address} />
            </div> */}

            {/* InformaciÃ³n de contacto */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* TelÃ©fonos */}
              <div>
                <h3
                  style={{
                    color: palette?.colors[0],
                  }}
                  className="text-xl font-bold mb-2"
                >
                  TelÃ©fonos
                </h3>
                <ul>
                  {contactInfo.phones.map((phone, index) => (
                    <li
                      key={index}
                      style={{
                        color: palette?.colors[0],
                      }}
                      className="flex items-center justify-between mb-2"
                    >
                      <a href={`tel:${phone}`} className="hover:underline">
                        {phone}
                      </a>
                      {isOwner && (
                        <button
                          onClick={() => deleteContactInfo("phone", index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <AiOutlineDelete />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                {isOwner && (
                  <button
                    onClick={() => setIsPhoneModalOpen(true)}
                    className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg"
                  >
                    <AiOutlinePlus className="mr-2 inline" /> Agregar TelÃ©fono
                  </button>
                )}
              </div>

              {/* Correos */}
              <div>
                <h3
                  style={{
                    color: palette?.colors[0],
                  }}
                  className="text-xl font-bold mb-2"
                >
                  Correos
                </h3>
                <ul>
                  {contactInfo.emails.map((email, index) => (
                    <li
                      style={{
                        color: palette?.colors[0],
                      }}
                      key={index}
                      className="flex items-center justify-between mb-2"
                    >
                      <a href={`mailto:${email}`} className="hover:underline">
                        {email}
                      </a>
                      {isOwner && (
                        <button
                          onClick={() => deleteContactInfo("email", index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <AiOutlineDelete />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                {isOwner && (
                  <button
                    onClick={() => setIsEmailModalOpen(true)}
                    className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg"
                  >
                    <AiOutlinePlus className="mr-2 inline" /> Agregar Correo
                  </button>
                )}
              </div>
            </div>

            {/* BotÃ³n para editar direcciÃ³n */}
            {/* {isOwner && (
              <button
                onClick={() => setIsAddressModalOpen(true)}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg"
              >
                <AiOutlineEdit className="mr-2 inline" /> Editar DirecciÃ³n
              </button>
            )} */}
          </>
        )}
        {isPhoneModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Agregar TelÃ©fono</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    TelÃ©fono
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={newContactInfo.phone}
                    onChange={(e) =>
                      setNewContactInfo({
                        ...newContactInfo,
                        phone: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: +123456789"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsPhoneModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={savePhone}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {isEmailModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Agregar Correo</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    Correo
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={newContactInfo.email}
                    onChange={(e) =>
                      setNewContactInfo({
                        ...newContactInfo,
                        email: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: correo@ejemplo.com"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsEmailModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={saveEmail}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {isAddressModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Editar DirecciÃ³n</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    DirecciÃ³n
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={newContactInfo.address}
                    onChange={(e) =>
                      setNewContactInfo({
                        ...newContactInfo,
                        address: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: Calle Falsa 123"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsAddressModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={saveAddress}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Modal para agregar red social */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Agregar Red Social</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newSocialLink.name}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: Facebook"
                    disabled={isSaving}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">URL</label>
                  <input
                    type="url"
                    name="url"
                    value={newSocialLink.url}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: https://facebook.com/tu-perfil"
                    disabled={isSaving}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    Ãcono
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => selectIcon("facebook")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "facebook"
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaFacebook />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectIcon("instagram")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "instagram"
                          ? "bg-pink-500 text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaInstagram />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectIcon("linkedin")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "linkedin"
                          ? "bg-blue-700 text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaLinkedin />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectIcon("youtube")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "youtube"
                          ? "bg-red-500 text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaYoutube />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectIcon("tiktok")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "tiktok"
                          ? "bg-black text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaTiktok />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectIcon("google")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "google"
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaGoogle />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectIcon("yelp")}
                      className={`p-2 rounded-lg ${
                        newSocialLink.icon === "yelp"
                          ? "bg-red-500 text-white"
                          : "bg-gray-200"
                      }`}
                      disabled={isSaving}
                    >
                      <FaYelp />
                    </button>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                    disabled={isSaving}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={saveSocialLink}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                    disabled={isSaving}
                  >
                    {isSaving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Modal para agregar imÃ¡genes a la galerÃ­a */}
        {isGalleryModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Agregar a GalerÃ­a</h2>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setSelectedImages([...e.target.files])}
                className="mb-4"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsGalleryModalOpen(false)}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={uploadImages}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  disabled={isUploading}
                >
                  {isUploading ? "Subiendo..." : "Subir"}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Modal para agregar telÃ©fono */}
        {isPhoneModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Agregar TelÃ©fono</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    TelÃ©fono
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={newContactInfo.phone}
                    onChange={(e) =>
                      setNewContactInfo({
                        ...newContactInfo,
                        phone: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: +123456789"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsPhoneModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={savePhone}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Modal para agregar correo */}
        {isEmailModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Agregar Correo</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    Correo
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={newContactInfo.email}
                    onChange={(e) =>
                      setNewContactInfo({
                        ...newContactInfo,
                        email: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: correo@ejemplo.com"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsEmailModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={saveEmail}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Modal para editar direcciÃ³n */}
        {isAddressModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Editar DirecciÃ³n</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    DirecciÃ³n
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={newContactInfo.address}
                    onChange={(e) =>
                      setNewContactInfo({
                        ...newContactInfo,
                        address: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                    placeholder="Ej: Calle Falsa 123"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsAddressModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={saveAddress}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Modal para editar datos generales del catÃ¡logo */}
        {editMode && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Editar CatÃ¡logo</h2>
              <form>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={editedCatalog.title}
                    onChange={(e) =>
                      setEditedCatalog({
                        ...editedCatalog,
                        title: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded-md"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={saveCatalogDetails}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* BotÃ³n para editar datos generales del catÃ¡logo */}
        <p className="text-gray-500 mt-4 text-sm">
          Este catÃ¡logo funciona con NicaSpot
        </p>
      </div>

      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProductId(null);
        }}
        onSuccess={() => {
          // Refetch data after successfully adding/editing a product
          fetchCatalogDetails();
        }}
        catalogId={id}
        productId={editingProductId}
      />
    </div>
  );
}

export default CatalogDetails;

