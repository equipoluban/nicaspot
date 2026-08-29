import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { db, storage } from "../services/firebase";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  addDoc,
  setDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Swal from "sweetalert2";
import { AiOutlinePlus, AiOutlineUpload, AiOutlineBgColors } from "react-icons/ai";
import { FiArrowLeft, FiCheck, FiImage, FiChevronRight, FiChevronLeft } from "react-icons/fi";
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import flags from 'react-phone-number-input/flags';
import { apiFetch } from '../services/api';

function NewCatalog() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [seoImage, setSeoImage] = useState(null);
  const [seoPreview, setSeoPreview] = useState(null);
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [phone, setPhone] = useState("");
  const [palettes, setPalettes] = useState([]);
  const [selectedPalette, setSelectedPalette] = useState(null);
  const [showPaletteModal, setShowPaletteModal] = useState(false);
  const [newPaletteName, setNewPaletteName] = useState("");
  const [newPaletteColors, setNewPaletteColors] = useState([
    '#3B82F6', // Azul principal
    '#1F2937', // Texto oscuro
    '#10B981', // Botón verde
    '#FFFFFF'  // Texto botón blanco
  ]);
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingPalette, setIsCreatingPalette] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  // Países permitidos
  const allowedCountries = ['CR', 'NI', 'US'];
  
  const countryNames = {
    NI: 'Nicaragua (+505)',
    CR: 'Costa Rica (+506)',
    US: 'Estados Unidos (+1)'
  };

  // Función para notificar a Google sobre el nuevo catálogo
  const notifyGoogleAboutNewCatalog = async (catalogId) => {
    try {
      const catalogUrl = `https://www.catalogosnicaspot.com/catalogs/${catalogId}`;
      
      void(`Notificando a Google sobre nuevo catálogo: ${catalogUrl}`);
      
      const response = await fetch('https://us-central1-catalogosnicaspot.cloudfunctions.net/notifyGoogle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          catalogId: catalogId,
          action: 'create',
          url: catalogUrl
        }),
      });

      if (response.ok) {
        void('✅ Google notificado exitosamente');
        return true;
      } else {
        console.warn('⚠️ No se pudo notificar a Google directamente, se usará el trigger de Firebase');
        return false;
      }
    } catch (error) {
      console.error('❌ Error notificando a Google:', error);
      return false;
    }
  };

  // Función alternativa para notificar a Google via ping
  const pingGoogleSitemap = async () => {
    try {
      const response = await fetch('https://www.google.com/ping?sitemap=https://www.catalogosnicaspot.com/sitemap.xml');
      if (response.ok) {
        void('✅ Sitemap pinged successfully');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Error pinging sitemap:', error);
      return false;
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
        }
      }
    };

    const fetchPalettes = async () => {
      if (!user) return;
      
      try {
        const q = query(
          collection(db, "Palettes"),
          where("userId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        const palettesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPalettes(palettesData);
      } catch (error) {
        console.error("Error fetching palettes:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudieron cargar las paletas",
        });
      }
    };

    fetchUserData();
    fetchPalettes();
  }, [user]);

  const handleImageChange = (e, setImage, setPreview) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: "error",
          title: "Archivo muy grande",
          text: "La imagen no debe superar los 5MB",
        });
        return;
      }
      
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNewColorChange = (index, value) => {
    const newColors = [...newPaletteColors];
    newColors[index] = value;
    setNewPaletteColors(newColors);
  };

  const handleCreatePalette = async () => {
    if (!newPaletteName || newPaletteColors.some(color => !color)) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Debes completar todos los campos de la paleta.",
      });
      return;
    }

    setIsCreatingPalette(true);

    try {
      Swal.fire({
        title: 'Creando paleta...',
        html: 'Por favor espera mientras se crea tu paleta de colores.',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const newPalette = {
        name: newPaletteName,
        colors: newPaletteColors,
        userId: user.uid
      };

      const docRef = await addDoc(collection(db, "Palettes"), newPalette);
      
      setPalettes([...palettes, { id: docRef.id, ...newPalette }]);
      setSelectedPalette(docRef.id);
      
      Swal.close();
      
      Swal.fire({
        icon: "success",
        title: "Paleta creada",
        text: "La paleta se ha guardado exitosamente.",
        timer: 1500,
        showConfirmButton: false
      }).then(() => {
        setShowPaletteModal(false);
        setNewPaletteName("");
        setNewPaletteColors(['#3B82F6', '#1F2937', '#10B981', '#FFFFFF']);
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Hubo un problema al crear la paleta.",
      });
      console.error("Error creating palette:", error);
    } finally {
      setIsCreatingPalette(false);
    }
  };

  const validateStep1 = () => {
    if (!title.trim()) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "El nombre del catálogo es obligatorio.",
      });
      return false;
    }
    if (!phone) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "El número de WhatsApp es obligatorio.",
      });
      return false;
    }
    if (!description.trim()) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "La descripción es obligatoria.",
      });
      return false;
    }
    if (!logo) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "El logo es obligatorio.",
      });
      return false;
    }
    if (!coverImage) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "La imagen de portada es obligatoria.",
      });
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!selectedPalette) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Debes seleccionar o crear una paleta de colores.",
      });
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (activeStep === 1 && !validateStep1()) return;
    if (activeStep === 2 && !validateStep2()) return;
    setActiveStep(prev => prev + 1);
  };

  const prevStep = () => {
    setActiveStep(prev => prev - 1);
  };

  // Función para mostrar el modal de revisión
  const showReviewBeforeCreate = () => {
    setShowReviewModal(true);
  };

  // Función para crear el catálogo (solo se llama cuando el usuario confirma)
  const confirmCreateCatalog = async () => {
    setShowReviewModal(false);
    await handleSubmit();
  };

  // Modificamos handleSubmit para que no se llame automáticamente
  const handleSubmit = async () => {
    if (!validateStep1() || !validateStep2()) {
      return;
    }

    setIsCreating(true);

    try {
      const userCatalogsQuery = query(
        collection(db, "Catalogs"),
        where("userId", "==", user.uid)
      );
      const userCatalogsSnapshot = await getDocs(userCatalogsQuery);
      
      if (userCatalogsSnapshot.size >= 5) {
        Swal.fire({
          icon: "error",
          title: "Límite alcanzado",
          text: "Has alcanzado el límite de 5 catálogos. Por favor elimina uno antes de crear uno nuevo.",
        });
        setIsCreating(false);
        return;
      }

      const normalizeString = (str) => {
        return str
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^\w\s./-]/g, '')
          .replace(/[\u{1F600}-\u{1F6FF}]/gu, '')
          .replace(/\s+/g, '-')
          .toLowerCase();
      };

      const baseId = normalizeString(title);
      const catalogsRef = collection(db, "Catalogs");
      const querySnapshot = await getDocs(catalogsRef);
      
      let finalId = baseId;
      let counter = 1;
      
      const existingIds = [];
      querySnapshot.forEach(doc => {
        if (doc.id.startsWith(baseId)) {
          existingIds.push(doc.id);
        }
      });
      
      if (existingIds.length > 0) {
        const sortedIds = existingIds.sort();
        const lastId = sortedIds[sortedIds.length - 1];
        
        if (lastId === baseId) {
          finalId = `${baseId}-1`;
        } else {
          const matches = lastId.match(new RegExp(`^${baseId}-(\\d+)$`));
          if (matches && matches[1]) {
            counter = parseInt(matches[1]) + 1;
            finalId = `${baseId}-${counter}`;
          } else {
            finalId = `${baseId}-${existingIds.length + 1}`;
          }
        }
      }

      Swal.fire({
        title: 'Creando catálogo...',
        html: 'Por favor espera mientras se crea tu catálogo.',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      // Subir imágenes
      const imageRef = ref(storage, `catalogCovers/${user.uid}/${Date.now()}_${coverImage.name}`);
      await uploadBytes(imageRef, coverImage);
      const coverImageUrl = await getDownloadURL(imageRef);

      const logoRef = ref(storage, `catalogLogos/${user.uid}/${Date.now()}_${logo.name}`);
      await uploadBytes(logoRef, logo);
      const logoUrl = await getDownloadURL(logoRef);

      let seoImageUrl = coverImageUrl; // Default to cover if no SEO image
      if (seoImage) {
        const seoRef = ref(storage, `catalogSeoImages/${user.uid}/${Date.now()}_${seoImage.name}`);
        await uploadBytes(seoRef, seoImage);
        seoImageUrl = await getDownloadURL(seoRef);
      }

      // Registrar en la galería de medios para reutilización futura
      try {
        await Promise.all([
          apiFetch('media/register', {
            method: 'POST',
            body: JSON.stringify({
              file_path: logoUrl,
              thumbnail_path: logoUrl,
              medium_path: logoUrl,
              original_name: logo.name,
              file_size: logo.size || 0,
              mime_type: logo.type || 'image/webp',
              category: 'logo'
            })
          }),
          apiFetch('media/register', {
            method: 'POST',
            body: JSON.stringify({
              file_path: coverImageUrl,
              thumbnail_path: coverImageUrl,
              medium_path: coverImageUrl,
              original_name: coverImage.name,
              file_size: coverImage.size || 0,
              mime_type: coverImage.type || 'image/webp',
              category: 'banner'
            })
          }),
          ...(seoImage ? [
            apiFetch('media/register', {
              method: 'POST',
              body: JSON.stringify({
                file_path: seoImageUrl,
                thumbnail_path: seoImageUrl,
                medium_path: seoImageUrl,
                original_name: seoImage.name,
                file_size: seoImage.size || 0,
                mime_type: seoImage.type || 'image/webp',
                category: 'banner' // Or a new category like 'seo'
              })
            })
          ] : [])
        ]);
      } catch (regErr) {
        console.warn("No se pudo registrar logo/portada en galería:", regErr);
      }

      const selectedPaletteData = palettes.find(p => p.id === selectedPalette);

      const catalogData = {
        title,
        description,
        logoUrl,
        coverImageUrl,
        seoImageUrl,
        userId: user.uid,
        phone,
        palette: {
          id: selectedPalette,
          name: selectedPaletteData.name,
          colors: selectedPaletteData.colors,
        },
        isPublic: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const catalogRef = doc(db, "Catalogs", finalId);
      await setDoc(catalogRef, catalogData);

      Swal.close();

      // 🔥 NOTIFICAR A GOOGLE SOBRE EL NUEVO CATÁLOGO
      Swal.fire({
        title: 'Indexando en Google...',
        html: 'Estamos notificando a Google sobre tu nuevo catálogo para que aparezca en los resultados de búsqueda.',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      try {
        const googleNotified = await notifyGoogleAboutNewCatalog(finalId);
        await pingGoogleSitemap();

        Swal.close();

        if (googleNotified) {
          Swal.fire({
            position: "center",
            icon: "success",
            title: "¡Catálogo creado e indexado!",
            html: `
              <p>Tu catálogo ha sido creado exitosamente y Google ha sido notificado.</p>
              <p class="text-sm text-gray-600 mt-2">Aparecerá en los resultados de búsqueda en los próximos días.</p>
            `,
            showConfirmButton: true,
            confirmButtonText: 'Ver Catálogo'
          }).then((result) => {
            navigate("/catalogs");
          });
        } else {
          Swal.fire({
            position: "center",
            icon: "success",
            title: "¡Catálogo creado exitosamente!",
            html: `
              <p>Tu catálogo ha sido creado exitosamente.</p>
              <p class="text-sm text-gray-600 mt-2">Google será notificado automáticamente en breve.</p>
            `,
            showConfirmButton: true,
            confirmButtonText: 'Ver Catálogo'
          }).then((result) => {
            navigate("/catalogs");
          });
        }

      } catch (indexingError) {
        console.error('Error en proceso de indexación:', indexingError);
        Swal.close();
        
        Swal.fire({
          position: "center",
          icon: "success",
          title: "¡Catálogo creado exitosamente!",
          html: `
            <p>Tu catálogo ha sido creado exitosamente.</p>
            <p class="text-sm text-yellow-600 mt-2">El proceso de indexación en Google se completará en breve.</p>
          `,
          showConfirmButton: true,
          confirmButtonText: 'Ver Catálogo'
        }).then((result) => {
          navigate("/catalogs");
        });
      }

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Error al crear el catálogo. Intente nuevamente.",
      });
      console.error("Error creating catalog:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const steps = [
    { number: 1, title: "Información Básica", completed: activeStep > 1 },
    { number: 2, title: "Diseño", completed: activeStep > 2 },
    { number: 3, title: "Revisar", completed: false }
  ];

  const renderStep1 = () => (
    <div className="space-y-6">
      <h2 id="step-1-title" className="text-2xl font-bold text-gray-900 border-b pb-4">
        Información del Catálogo
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Nombre del Catálogo *
          </label>
          <input
            id="catalog-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            placeholder="Ej: Mi Tienda Online"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            WhatsApp *
          </label>
          <PhoneInput
            id="catalog-phone"
            international
            defaultCountry="NI"
            countries={allowedCountries}
            flags={flags}
            labels={countryNames}
            value={phone}
            onChange={setPhone}
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-2">
            Solo se permiten números de Costa Rica, Nicaragua y Estados Unidos
          </p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Descripción *
        </label>
        <textarea
          id="catalog-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 h-32 resize-none"
          placeholder="Describe tu catálogo, productos o servicios..."
          required
        ></textarea>
      </div>

      {/* Imágenes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Logo del Catálogo *
          </label>
          <div id="logo-upload" className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e, setLogo, setLogoPreview)}
              className="hidden"
              id="logo-upload-input"
              required
            />
            <label htmlFor="logo-upload-input" className="cursor-pointer">
              {logoPreview ? (
                <div className="flex flex-col items-center">
                  <img
                    src={logoPreview}
                    alt="Vista previa del logo"
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  <span className="text-sm text-blue-600 mt-2">Cambiar logo</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <FiImage className="w-12 h-12 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Haz clic para subir tu logo</span>
                  <span className="text-xs text-gray-500 mt-1">Recomendado: 500x500px</span>
                </div>
              )}
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Imagen de Portada *
          </label>
          <div id="cover-upload" className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e, setCoverImage, setCoverPreview)}
              className="hidden"
              id="cover-upload-input"
              required
            />
            <label htmlFor="cover-upload-input" className="cursor-pointer">
              {coverPreview ? (
                <div className="flex flex-col items-center">
                  <img
                    src={coverPreview}
                    alt="Vista previa de portada"
                    className="w-full h-24 object-cover rounded-lg shadow-lg"
                  />
                  <span className="text-sm text-blue-600 mt-2">Cambiar portada</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <AiOutlineUpload className="w-12 h-12 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Haz clic para subir portada</span>
                  <span className="text-xs text-gray-500 mt-1">Recomendado: 1200x600px</span>
                </div>
              )}
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Imagen SEO / Redes (Opcional)
          </label>
          <div id="seo-upload" className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e, setSeoImage, setSeoPreview)}
              className="hidden"
              id="seo-upload-input"
            />
            <label htmlFor="seo-upload-input" className="cursor-pointer">
              {seoPreview ? (
                <div className="flex flex-col items-center">
                  <img
                    src={seoPreview}
                    alt="Vista previa SEO"
                    className="w-full h-24 object-cover rounded-lg shadow-lg"
                  />
                  <span className="text-sm text-blue-600 mt-2">Cambiar imagen SEO</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <AiOutlineUpload className="w-12 h-12 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Imagen para FB/WhatsApp</span>
                  <span className="text-xs text-gray-500 mt-1">1200x630px</span>
                </div>
              )}
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Paleta de Colores</h2>
          <p className="text-gray-600 mt-1">Selecciona o crea una paleta para tu catálogo</p>
        </div>
        <button
          type="button"
          onClick={() => setShowPaletteModal(true)}
          className="flex items-center bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <AiOutlinePlus className="mr-2" />
          Nueva Paleta
        </button>
      </div>

      {palettes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {palettes.map(palette => (
            <div
              key={palette.id}
              onClick={() => setSelectedPalette(palette.id)}
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                selectedPalette === palette.id
                  ? "border-blue-500 bg-blue-50 shadow-md transform scale-105"
                  : "border-gray-200 hover:border-gray-300 hover:shadow-md"
              }`}
            >
              <div className="flex justify-between items-center mb-3">
                <span className="font-semibold text-gray-800">{palette.name}</span>
                {selectedPalette === palette.id && (
                  <FiCheck className="text-blue-500" size={20} />
                )}
              </div>
              <div className="flex space-x-1">
                {palette.colors.map((color, i) => (
                  <div
                    key={i}
                    className="flex-1 h-8 rounded-lg border border-gray-200 shadow-sm"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
          <AiOutlineBgColors className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            No tienes paletas creadas
          </h3>
          <p className="text-gray-500 mb-6">
            Crea tu primera paleta de colores personalizada
          </p>
          <button
            type="button"
            onClick={() => setShowPaletteModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors duration-200"
          >
            <AiOutlinePlus className="inline mr-2" />
            Crear Mi Primera Paleta
          </button>
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 border-b pb-4">
        Resumen del Catálogo
      </h2>

      <div className="bg-gray-50 rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Información Básica</h3>
            <div className="space-y-2">
              <p><strong>Nombre:</strong> {title}</p>
              <p><strong>WhatsApp:</strong> {phone}</p>
              <p><strong>Descripción:</strong> {description}</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Diseño</h3>
            {selectedPalette && (
              <div className="space-y-2">
                <p><strong>Paleta seleccionada:</strong> {palettes.find(p => p.id === selectedPalette)?.name}</p>
                <div className="flex space-x-1 mt-2">
                  {palettes.find(p => p.id === selectedPalette)?.colors.map((color, i) => (
                    <div
                      key={i}
                      className="flex-1 h-6 rounded border border-gray-200"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Logo</h3>
            {logoPreview && (
              <img
                src={logoPreview}
                alt="Logo del catálogo"
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
              />
            )}
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Portada</h3>
            {coverPreview && (
              <img
                src={coverPreview}
                alt="Portada del catálogo"
                className="w-full h-32 object-cover rounded-lg shadow-lg"
              />
            )}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <p className="text-blue-700 text-sm">
          <strong>Nota:</strong> Revisa que toda la información sea correcta antes de crear el catálogo. 
          Tu catálogo será indexado automáticamente en Google para aparecer en los resultados de búsqueda.
        </p>
      </div>
    </div>
  );

  const renderNavigationButtons = () => (
    <div className="flex justify-between pt-8 border-t">
      {activeStep > 1 ? (
        <button
          type="button"
          onClick={prevStep}
          className="flex items-center px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors duration-200 shadow-lg"
        >
          <FiChevronLeft className="mr-2" />
          Anterior
        </button>
      ) : (
        <div></div>
      )}
      
      {activeStep < 3 ? (
        <button
          id="next-step-button"
          type="button"
          onClick={nextStep}
          className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 shadow-lg hover:shadow-xl"
        >
          Siguiente
          <FiChevronRight className="ml-2" />
        </button>
      ) : (
        <button
          type="button"
          onClick={showReviewBeforeCreate}
          disabled={isCreating}
          className="flex items-center px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiCheck className="mr-2" />
          Revisar y Crear Catálogo
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={() => navigate("/catalogs")}
            className="flex items-center text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <FiArrowLeft className="mr-2" />
            Volver a catálogos
          </button>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Crear Nuevo Catálogo
          </h1>
          <p className="text-lg text-gray-600">
            Diseña tu catálogo profesional y aparecerá en Google automáticamente
          </p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    step.completed || activeStep === step.number
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {step.completed ? <FiCheck size={20} /> : step.number}
                  </div>
                  <span className={`ml-3 font-medium hidden sm:block ${
                    step.completed || activeStep === step.number
                      ? 'text-blue-600'
                      : 'text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-4 ${
                    step.completed ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <form className="p-6 sm:p-8">
            {activeStep === 1 && renderStep1()}
            {activeStep === 2 && renderStep2()}
            {activeStep === 3 && renderStep3()}
            
            {renderNavigationButtons()}
          </form>
        </div>
      </div>

      {/* Modal para crear nueva paleta */}
      {showPaletteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Crear Nueva Paleta</h3>
              <p className="text-gray-600 mt-1">Define los colores de tu marca</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nombre de la paleta *
                </label>
                <input
                  type="text"
                  value={newPaletteName}
                  onChange={(e) => setNewPaletteName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ej: Colores Corporativos"
                  required
                  disabled={isCreatingPalette}
                />
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Color Principal', desc: 'Títulos y elementos destacados' },
                  { label: 'Color de Texto', desc: 'Texto principal y contenido' },
                  { label: 'Color de Botón', desc: 'Botones y acciones principales' },
                  { label: 'Texto de Botón', desc: 'Texto dentro de los botones' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <input
                      type="color"
                      value={newPaletteColors[index]}
                      onChange={(e) => handleNewColorChange(index, e.target.value)}
                      className="h-10 w-10 border-none rounded-lg cursor-pointer shadow-sm"
                      disabled={isCreatingPalette}
                    />
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700">
                        {item.label}
                      </label>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <input
                      type="text"
                      value={newPaletteColors[index]}
                      onChange={(e) => handleNewColorChange(index, e.target.value)}
                      className="w-20 p-2 text-xs border border-gray-300 rounded-md font-mono"
                      disabled={isCreatingPalette}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => !isCreatingPalette && setShowPaletteModal(false)}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200 disabled:opacity-50"
                  disabled={isCreatingPalette}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleCreatePalette}
                  disabled={isCreatingPalette}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 flex items-center"
                >
                  {isCreatingPalette ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Creando...
                    </>
                  ) : (
                    'Guardar Paleta'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de revisión antes de crear */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900">Revisa tu catálogo</h3>
              <p className="text-gray-600 mt-1">Confirma que toda la información sea correcta antes de crear tu catálogo</p>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Información básica */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="font-semibold text-blue-800 mb-3 text-lg">Información Básica</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p><strong>Nombre:</strong> {title}</p>
                    <p><strong>WhatsApp:</strong> {phone}</p>
                  </div>
                  <div>
                    <p><strong>Descripción:</strong></p>
                    <p className="text-sm text-gray-600 mt-1">{description}</p>
                  </div>
                </div>
              </div>

              {/* Diseño */}
              {selectedPalette && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="font-semibold text-purple-800 mb-3 text-lg">Diseño</h4>
                  <div className="flex items-center space-x-4">
                    <div>
                      <p><strong>Paleta:</strong> {palettes.find(p => p.id === selectedPalette)?.name}</p>
                    </div>
                    <div className="flex space-x-1">
                      {palettes.find(p => p.id === selectedPalette)?.colors.map((color, i) => (
                        <div
                          key={i}
                          className="w-8 h-8 rounded border border-gray-200 shadow-sm"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Imágenes */}
              <div className="bg-green-50 rounded-xl p-4">
                <h4 className="font-semibold text-green-800 mb-3 text-lg">Imágenes</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="font-medium mb-2">Logo</p>
                    {logoPreview && (
                      <img
                        src={logoPreview}
                        alt="Logo"
                        className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg mx-auto"
                      />
                    )}
                  </div>
                  <div className="text-center">
                    <p className="font-medium mb-2">Portada</p>
                    {coverPreview && (
                      <img
                        src={coverPreview}
                        alt="Portada"
                        className="w-full h-20 object-cover rounded-lg shadow-lg"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Nota importante */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">Importante</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Tu catálogo será público y aparecerá en los resultados de Google</li>
                  <li>• Podrás editar la información después de crear el catálogo</li>
                  <li>• Los cambios pueden tardar unos minutos en reflejarse</li>
                </ul>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <div className="flex justify-between space-x-4">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors duration-200"
                >
                  Volver a Editar
                </button>
                <button
                  type="button"
                  onClick={confirmCreateCatalog}
                  disabled={isCreating}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center"
                >
                  {isCreating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Creando Catálogo...
                    </>
                  ) : (
                    'Confirmar y Crear Catálogo'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NewCatalog;
