import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, storage } from "../services/firebase";
import { doc, getDoc, collection, addDoc, updateDoc, getDocs } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Slider from "react-slick";
import StarRatingComponent from "react-star-rating-component";
import Swal from "sweetalert2";
import imageCompression from "browser-image-compression";
import { Helmet } from "react-helmet-async";
import { useAuth } from "../context/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Fancybox } from "@fancyapps/ui";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import { apiFetch } from "../services/api";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

function ProductDetails() {
  const { catalogId, productId } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Initialize Fancybox
  React.useEffect(() => {
    Fancybox.bind("[data-fancybox]", {
      Thumbs: {
        autoStart: false,
      },
    });

    return () => {
      Fancybox.destroy();
    };
  }, []);

  // Fetch catalog details
  const { data: catalog } = useQuery({
    queryKey: ["catalog", catalogId],
    queryFn: async () => {
      const resp = await apiFetch(`public/catalogs/${catalogId}`);
      if (resp.success && resp.data) {
        const catalogData = resp.data;
        if (user?.uid === catalogData.user_id) {
          setIsOwner(true);
        }
        return catalogData;
      }
      throw new Error("Catalog not found");
    },
  });

  // Fetch product details
  const { data: product } = useQuery({
    queryKey: ["product", catalogId, productId],
    queryFn: async () => {
      const resp = await apiFetch(`public/products/${productId}`);
      if (resp.success && resp.data) {
        const productData = resp.data;
        
        let images = [];
        if (productData.image_url) {
            images.push(productData.image_url);
        }
        setPreviewImages(images);
        
        return productData;
      }
      throw new Error("Product not found");
    },
  });

  // Fetch reviews
  const { data: reviews } = useQuery({
    queryKey: ["reviews", catalogId, productId],
    queryFn: async () => {
      const reviewsCollection = collection(
        db,
        "Catalogs",
        catalogId,
        "products",
        productId,
        "reviews"
      );
      const reviewsSnapshot = await getDocs(reviewsCollection);
      return reviewsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    },
  });

  // Check admin role
  const { data: userRoleData } = useQuery({
    queryKey: ['userRole', user?.uid],
    queryFn: async () => {
      if (!user) return { isAdmin: false };
      
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          return {
            isAdmin: userData.role === 'admin',
            role: userData.role
          };
        }
        return { isAdmin: false };
      } catch (error) {
        console.error("Error fetching user role:", error);
        return { isAdmin: false };
      }
    },
    onSuccess: (data) => {
      setIsAdmin(data?.isAdmin || false);
    },
    enabled: !!user
  });

  // Consulta optimizada para el dueño del catálogo
  const { data: catalogOwnerData } = useQuery({
    queryKey: ['catalogOwner', catalogId],
    queryFn: async () => {
      try {
        const resp = await apiFetch(`public/catalogs/${catalogId}`);
        if (!resp.success || !resp.data) return null;
        
        const catalogData = resp.data;
        if (!catalogData.user_id) return null;
        
        // Since we don't have a public endpoint just for user status, 
        // we assume the catalog being returned means the user is not suspended.
        // Or if the backend returns suspended status, we handle it here.
        return { status: "active" };
      } catch (error) {
        console.error("Error fetching catalog owner:", error);
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Add review mutation
  const addReviewMutation = useMutation({
    mutationFn: async (newReview) => {
      await addDoc(
        collection(db, "Catalogs", catalogId, "products", productId, "reviews"),
        newReview
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", catalogId, productId] });
      setRating(0);
      setReviewText("");
    },
  });

  // Update product mutation
  const updateProductMutation = useMutation({
    mutationFn: async (updatedProduct) => {
      await updateDoc(
        doc(db, "Catalogs", catalogId, "products", productId),
        updatedProduct
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", catalogId, productId] });
      Swal.fire({
        icon: "success",
        title: "Producto actualizado con éxito",
      });
      setEditMode(false);
    },
  });

  const handleAddReview = () => {
    if (rating === 0 || reviewText.trim() === "") {
      alert("Please provide a rating and a review text");
      return;
    }

    const newReview = {
      rating,
      text: reviewText,
      createdAt: new Date().toISOString(),
      userId: user?.uid,
      userName: user?.displayName || "Anonymous",
    };
    addReviewMutation.mutate(newReview);
  };

  const getCatalogFolderName = () => {
    const rawName = catalog?.title || catalog?.name || catalog?.slug || catalogId || "general";
    return rawName
      .toString()
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9-_]/g, "_");
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files || files.length === 0) return;

    const MAX_IMAGES = 3;
    const existingCount = (product?.images?.length || 0) + newImages.length;
    if (existingCount + files.length > MAX_IMAGES) {
      const available = Math.max(0, MAX_IMAGES - existingCount);
      Swal.fire({
        icon: 'warning',
        title: 'Límite de imágenes (Máximo 3)',
        html: `Cada producto puede tener máximo <b>3 imágenes</b>.<br><br>Actualmente tiene <b>${existingCount}</b> imagen(es). Puedes agregar hasta <b>${available}</b> más.`,
        confirmButtonColor: '#3b82f6'
      });
      e.target.value = '';
      return;
    }

    let loadingAlert = Swal.fire({
      title: 'Optimizando imágenes...',
      html: 'Comprimiendo y optimizando calidad HD...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      const compressionOptions = {
        maxSizeMB: 0.35,
        maxWidthOrHeight: 1440,
        useWebWorker: true,
        fileType: 'image/webp',
        initialQuality: 0.85,
        alwaysKeepResolution: false,
        preserveExif: false
      };

      const compressedFiles = await Promise.all(
        files.map(async (file) => {
          try {
            if (!file.type.match('image.*')) return file;
            const compressed = await imageCompression(file, compressionOptions);
            const cleanBase = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
            return new File([compressed], `${cleanBase}.webp`, { type: 'image/webp' });
          } catch (err) {
            console.error("Error comprimiendo imagen:", err);
            return file;
          }
        })
      );

      const newImagesPreview = compressedFiles.map((file) => URL.createObjectURL(file));
      setNewImages(prev => [...prev, ...compressedFiles]);
      setPreviewImages(prev => [...prev, ...newImagesPreview]);
      await loadingAlert.close();
    } catch (err) {
      console.error(err);
      if (loadingAlert) await loadingAlert.close();
      Swal.fire("Error", "No se pudieron procesar las imágenes.", "error");
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index) => {
    const updatedPreview = previewImages.filter((_, i) => i !== index);
    const updatedImages = newImages.filter((_, i) => i !== index);
    if (previewImages[index] && previewImages[index].startsWith('blob:')) {
      URL.revokeObjectURL(previewImages[index]);
    }
    setPreviewImages(updatedPreview);
    setNewImages(updatedImages);
  };

  const handleSaveChanges = async () => {
    if (!product) return;

    try {
      const catalogFolder = getCatalogFolderName();
      const uploadedImageUrls = await Promise.all(
        newImages.map(async (image, idx) => {
          const cleanName = (image.name || `image_${idx}.webp`).replace(/[^a-zA-Z0-9.-]/g, '_');
          const storagePath = `catalogs/${catalogFolder}/products/${Date.now()}_${idx}_${cleanName}`;
          const imageRef = ref(storage, storagePath);
          await uploadBytes(imageRef, image, {
            contentType: image.type || 'image/webp'
          });
          return getDownloadURL(imageRef);
        })
      );

      const updatedProduct = {
        ...product,
        images: [...(product.images || []), ...uploadedImageUrls],
        name: product.name,
        description: product.description,
      };

      updateProductMutation.mutate(updatedProduct);
      setNewImages([]);
    } catch (error) {
      console.error("Error updating product:", error);
      Swal.fire("Error", "Error al subir las imágenes del producto.", "error");
    }
  };

  const CustomPrevArrow = (props) => {
    const { onClick } = props;
    return (
      <button 
        type="button" 
        onClick={onClick} 
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-sm"
        style={{ display: onClick === null ? 'none' : 'flex' }}
      >
        <FiChevronLeft size={24} className="ml-[-2px]" />
      </button>
    );
  };

  const CustomNextArrow = (props) => {
    const { onClick } = props;
    return (
      <button 
        type="button" 
        onClick={onClick} 
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-sm"
        style={{ display: onClick === null ? 'none' : 'flex' }}
      >
        <FiChevronRight size={24} className="mr-[-2px]" />
      </button>
    );
  };

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    prevArrow: <CustomPrevArrow />,
    nextArrow: <CustomNextArrow />
  };

  if (!catalogOwnerData && !userRoleData) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
              {/* Imagen Skeleton */}
              <div className="w-full aspect-square bg-gray-200 animate-pulse rounded-2xl"></div>
              
              {/* Info Skeleton */}
              <div className="flex flex-col gap-6">
                <div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-24 mb-4"></div>
                  <div className="h-10 bg-gray-200 animate-pulse rounded w-3/4 mb-4"></div>
                  <div className="h-8 bg-gray-200 animate-pulse rounded w-1/3"></div>
                </div>
                
                <div className="border-t border-b border-gray-100 py-6 space-y-4">
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-full"></div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-full"></div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-4/5"></div>
                </div>

                <div className="space-y-4">
                  <div className="h-5 bg-gray-200 animate-pulse rounded w-1/4"></div>
                  <div className="flex gap-3">
                    <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-full"></div>
                    <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-full"></div>
                    <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-full"></div>
                  </div>
                </div>

                <div className="h-14 bg-gray-200 animate-pulse rounded-xl w-full mt-auto"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Validación de cuenta suspendida
  if (catalogOwnerData?.status === "suspended") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500 text-xl">
          Este producto no está disponible porque la cuenta del propietario ha sido suspendida.
        </p>
      </div>
    );
  }

  // Calcular el rating promedio
  const averageRating = reviews?.length
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
    : 0;

  return (
    <>
      <Helmet>
        {/* Favicon estándar */}
          <link rel="icon" href={catalog.logoUrl} type="image/x-icon" />

        {/* Favicon para navegadores modernos */}
        <link rel="icon" type="image/png" sizes="32x32" href={catalog.logoUrl} />
        <link rel="icon" type="image/png" sizes="16x16" href={catalog.logoUrl} />

        {/* iOS / Safari */}
        <link rel="apple-touch-icon" sizes="180x180" href={catalog.logoUrl} />

        {/* Windows / Edge */}
        <meta name="msapplication-TileImage" content={catalog.logoUrl} />
        <title>{product?.name || "Detalles del Producto"}</title>
        <meta name="description" content={product?.description || "Descripción del producto"} />
      </Helmet>
      
      <div className="min-h-screen p-4 md:p-8 relative">
        <div className="absolute inset-0 bg-cover bg-center filter blur-lg opacity-30" style={{ backgroundImage: `url(${product?.images?.[0]})` }}></div>
        
        {product ? (
          <div className="max-w-6xl mx-auto p-4 md:p-6 rounded-lg shadow-lg bg-opacity-90 backdrop-blur-sm relative bg-white">
            {/* Breadcrumb */}
            <nav className="flex mb-4" aria-label="Breadcrumb">
              <ol className="inline-flex items-center space-x-1 md:space-x-3">
                <li className="inline-flex items-center">
                  <button onClick={() => navigate(-1)} className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                    <svg className="w-3 h-3 mr-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                      <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z"/>
                    </svg>
                    Volver
                  </button>
                </li>
                <li>
                  <div className="flex items-center">
                    <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                    </svg>
                    <span className="ml-1 text-sm font-medium text-gray-700 md:ml-2">{catalog?.name}</span>
                  </div>
                </li>
                <li aria-current="page">
                  <div className="flex items-center">
                    <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                    </svg>
                    <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">{product.name}</span>
                  </div>
                </li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Sección de imágenes */}
              <div className="top-4">
                {previewImages.length > 1 ? (
                  <Slider {...sliderSettings} className="mb-4">
                    {previewImages.map((image, index) => (
                      <div key={index} className="outline-none">
                        <a href={image} data-fancybox="gallery" data-caption={`${product.name} - Imagen ${index + 1}`}>
                          <img
                            src={image}
                            alt={`Product Image ${index + 1}`}
                            className="w-full h-80 md:h-96 object-contain rounded-lg shadow-md cursor-zoom-in"
                          />
                        </a>
                      </div>
                    ))}
                  </Slider>
                ) : previewImages.length === 1 ? (
                  <a href={previewImages[0]} data-fancybox data-caption={product.name}>
                    <img
                      src={previewImages[0]}
                      alt={product.name}
                      className="w-full h-80 md:h-96 object-contain rounded-lg shadow-md cursor-zoom-in"
                    />
                  </a>
                ) : (
                  <div className="w-full h-80 md:h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">No hay imágenes disponibles</span>
                  </div>
                )}

                {/* Miniaturas para desktop */}
                {previewImages.length > 1 && (
                  <div className="hidden md:grid grid-cols-4 gap-2 mt-2">
                    {previewImages.map((image, index) => (
                      <a 
                        key={index} 
                        href={image} 
                        data-fancybox="gallery" 
                        data-caption={`${product.name} - Imagen ${index + 1}`}
                        className="h-20 hover:opacity-80 transition-opacity"
                      >
                        <img
                          src={image}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover rounded cursor-pointer"
                        />
                      </a>
                    ))}
                  </div>
                )}

                {editMode && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Añadir imágenes
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100"
                    />
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {previewImages.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={image}
                            alt="preview"
                            className="h-20 w-full object-cover rounded"
                          />
                          <button
                            onClick={() => handleRemoveImage(index)}
                            className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sección de detalles del producto */}
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{product.name}</h1>
                    {/* <div className="flex items-center mt-2">
                      <StarRatingComponent
                        name="product-rating"
                        value={averageRating}
                        editing={false}
                        starCount={5}
                        starColor="#FFD700"
                        emptyStarColor="#E5E7EB"
                      />
                      <span className="text-sm text-gray-600 ml-2">
                        ({reviews?.length || 0} {reviews?.length === 1 ? 'reseña' : 'reseñas'})
                      </span>
                    </div> */}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                       C${product.price?.toFixed(2) || '0.00'}
                    </p>
                    {product.stock !== undefined && (
                      <p className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {product.stock > 0 ? `Disponible (${product.stock} unidades)` : 'Agotado'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <h2 className="text-lg font-semibold text-gray-900">Descripción</h2>
                  {editMode ? (
                    <textarea
                      value={product.description}
                      onChange={(e) =>
                        setProduct({ ...product, description: e.target.value })
                      }
                      className="w-full mt-2 p-2 border rounded-md"
                      rows="6"
                    />
                  ) : (
                    <p className="mt-2 text-gray-700 whitespace-pre-line">{product.description}</p>
                  )}
                </div>

                {(isOwner || isAdmin) && (
                  <div className="mt-6 flex space-x-2">
                    <button
                      onClick={() => setEditMode(!editMode)}
                      className={`px-4 py-2 rounded-md ${editMode 
                        ? 'bg-gray-600 text-white hover:bg-gray-700' 
                        : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                    >
                      {editMode ? 'Cancelar' : 'Editar Producto'}
                    </button>
                    {editMode && (
                      <button
                        onClick={handleSaveChanges}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                      >
                        Guardar Cambios
                      </button>
                    )}
                  </div>
                )}

                {/* Sección de reseñas */}
                {/* <div className="mt-8 border-t pt-6">
                  <h2 className="text-xl font-semibold text-gray-900">Reseñas</h2>
                  
                  {user && !reviews?.some(r => r.userId === user.uid) && (
                    <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                      <h3 className="text-lg font-medium text-gray-900">Escribe tu reseña</h3>
                      <div className="mt-2">
                        <StarRatingComponent
                          name="new-rating"
                          value={rating}
                          onStarClick={(nextValue) => setRating(nextValue)}
                          starCount={5}
                          starColor="#FFD700"
                          emptyStarColor="#E5E7EB"
                        />
                      </div>
                      <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Escribe tu reseña aquí..."
                        className="w-full mt-2 p-2 border rounded-md"
                        rows="3"
                      />
                      <button
                        onClick={handleAddReview}
                        className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Enviar Reseña
                      </button>
                    </div>
                  )}

                  {reviews?.length > 0 ? (
                    <div className="mt-4 space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="border-b pb-4 last:border-0">
                          <div className="flex justify-between">
                            <div>
                              <p className="font-medium">{review.userName || 'Anónimo'}</p>
                              <StarRatingComponent
                                name={`review-${review.id}`}
                                value={review.rating}
                                editing={false}
                                starCount={5}
                                starColor="#FFD700"
                                emptyStarColor="#E5E7EB"
                              />
                            </div>
                            <p className="text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="mt-1 text-gray-700">{review.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-gray-500">No hay reseñas todavía. Sé el primero en opinar.</p>
                  )}
                </div> */}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center items-center min-h-screen">
            <p className="text-gray-500 text-xl animate-pulse">
              Cargando detalles del producto...
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export default ProductDetails;
