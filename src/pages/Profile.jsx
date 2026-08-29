import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../services/api";
import Swal from "sweetalert2";
import { FiEdit, FiLock, FiCamera, FiSave, FiX, FiUser, FiPhone, FiMail, FiCreditCard } from "react-icons/fi";
import { uploadImageToFirebase } from "../utils/uploadImage";

function Profile() {
  const { user: authUser, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [newImage, setNewImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: "",
    phone: ""
  });
  const [passwordError, setPasswordError] = useState("");
  const isGoogleAuth = localStorage.getItem('nicaspot_google_auth') === 'true';

  useEffect(() => {
    fetchProfile();
  }, [authUser]);

  const fetchProfile = async () => {
    if (!authUser) return;
    try {
      const resp = await apiFetch('users/me');
      if (resp.success) {
        setProfile(resp.data);
        setEditData({
          name: resp.data.name || "",
          phone: resp.data.phone || ""
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRemainingDays = (expirationDate) => {
    if (!expirationDate) return 0;
    const expDate = new Date(expirationDate);
    const today = new Date();
    const diffTime = expDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Swal.fire("Error", "Las contraseñas no coinciden.", "error");
      return;
    }

    try {
      const resp = await apiFetch('users/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      
      if (resp.success) {
        Swal.fire("Éxito", "Contraseña actualizada. Por favor inicia sesión de nuevo.", "success").then(() => {
          localStorage.removeItem('nicaspot_google_auth');
          window.location.href = "/login";
        });
      } else {
        setPasswordError(resp.message);
      }
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  };

  const handleImageUpload = async () => {
    if (!newImage) return;

    setUploading(true);
    try {
      // 1. Subir imagen a Firebase
      const imageUrl = await uploadImageToFirebase(newImage, 'profile');
      
      if (imageUrl) {
        // 2. Actualizar URL en el perfil del usuario
        const updateResp = await apiFetch(`users/${profile.id}/update`, {
          method: 'PUT',
          body: JSON.stringify({ profileImageUrl: imageUrl })
        });

        if (updateResp.success) {
          setProfile((prev) => ({ ...prev, profileImageUrl: imageUrl }));
          
          if (authUser && setUser) {
            const updatedUser = { ...authUser, profileImageUrl: imageUrl };
            setUser(updatedUser);
            localStorage.setItem('nicaspot_user', JSON.stringify(updatedUser));
          }

          Swal.fire("Éxito", "Imagen de perfil actualizada.", "success");
          setShowImageModal(false);
        }
      }
    } catch (error) {
      Swal.fire("Error", "No se pudo subir la imagen.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleEditProfile = async () => {
    try {
      const resp = await apiFetch(`users/${profile.id}/update`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editData.name,
          phone: editData.phone
        })
      });
      
      if (resp.success) {
        setProfile(prev => ({
          ...prev,
          name: editData.name,
          phone: editData.phone
        }));
        setEditing(false);
        Swal.fire("Éxito", "Perfil actualizado correctamente", "success");
      }
    } catch (error) {
      Swal.fire("Error", "No se pudo actualizar el perfil", "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="bg-surface-container-lowest rounded-[32px] shadow-sm overflow-hidden border border-outline-variant/30">
            <div className="bg-primary p-8 md:p-12 text-on-primary">
              <div className="h-10 bg-white/20 animate-pulse rounded w-48 mb-4"></div>
              <div className="h-6 bg-white/20 animate-pulse rounded w-64"></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 md:p-12">
              <div className="lg:col-span-1 border-r border-outline-variant/20 pr-0 lg:pr-12">
                <div className="flex flex-col items-center">
                  <div className="w-48 h-48 bg-gray-200 animate-pulse rounded-full border-4 border-surface shadow-sm mb-6"></div>
                  <div className="h-6 bg-gray-200 animate-pulse rounded w-32 mb-2"></div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div>
                  <div className="mt-10 w-full space-y-4">
                    <div className="h-12 bg-gray-200 animate-pulse rounded-full w-full"></div>
                    <div className="h-12 bg-gray-200 animate-pulse rounded-full w-full"></div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="mb-10">
                  <div className="h-8 bg-gray-200 animate-pulse rounded w-48 mb-6"></div>
                  <div className="space-y-6">
                    <div>
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-32 mb-2"></div>
                      <div className="h-12 bg-gray-200 animate-pulse rounded w-full"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-32 mb-2"></div>
                      <div className="h-12 bg-gray-200 animate-pulse rounded w-full"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-32 mb-2"></div>
                      <div className="h-12 bg-gray-200 animate-pulse rounded w-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="bg-surface-container-lowest rounded-[32px] shadow-sm overflow-hidden border border-outline-variant/30">
          <div className="bg-primary p-8 md:p-12 text-on-primary">
            <h1 className="text-display-sm font-bold">Mi Perfil</h1>
            <p className="text-body-lg text-on-primary/80 mt-2">Administra tu información personal y configuración de la cuenta</p>
          </div>

          {profile && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 md:p-12">
              <div className="lg:col-span-1 border-r border-outline-variant/20 pr-0 lg:pr-12">
                <div className="flex flex-col items-center">
                  <div className="relative group">
                    <img
                      src={profile.profileImageUrl || "https://placehold.co/400x400?text=Avatar"}
                      alt="Foto de perfil"
                      className="w-48 h-48 rounded-full object-cover border-4 border-surface shadow-sm cursor-pointer"
                      onClick={() => setShowImageModal(true)}
                    />
                    <div className="absolute inset-0 bg-on-background/40 backdrop-blur-[2px] rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      <FiCamera className="text-white text-3xl" />
                    </div>
                  </div>
                  
                  <h3 className="mt-6 text-headline-sm font-bold text-on-surface text-center">{profile.name}</h3>
                  <p className="text-label-md font-bold text-primary mt-1 uppercase tracking-wider">{profile.role === 'admin' ? 'Administrador' : 'Cliente'}</p>

                  <div className="mt-10 w-full space-y-4">
                    <button
                      onClick={() => setShowImageModal(true)}
                      className="w-full flex items-center justify-center py-3.5 px-6 bg-surface-container-low text-on-surface font-label-md font-bold rounded-full hover:bg-surface-container-high transition-colors"
                    >
                      <FiCamera className="mr-2 text-[20px]" />
                      Actualizar Foto
                    </button>

                    {!isGoogleAuth && (
                    <button
                      onClick={() => setShowPasswordModal(true)}
                      className="w-full flex items-center justify-center py-3.5 px-6 bg-surface-container-low text-on-surface font-label-md font-bold rounded-full hover:bg-surface-container-high transition-colors"
                    >
                      <FiLock className="mr-2 text-[20px]" />
                      Cambiar contraseña
                    </button>
                    )}

                    <div className="border-t border-outline-variant/20 pt-4 mt-4">
                        {editing ? (
                        <div className="flex gap-2">
                            <button onClick={handleEditProfile} className="flex-1 bg-primary text-on-primary py-3.5 rounded-full flex items-center justify-center font-label-md font-bold shadow-sm hover:bg-primary/90 transition-transform hover:scale-[1.02]"><FiSave className="mr-2 text-[20px]"/> Guardar</button>
                            <button onClick={() => setEditing(false)} className="w-14 bg-error-container text-on-error-container rounded-full flex items-center justify-center hover:bg-error hover:text-on-error transition-colors"><FiX className="text-[24px]"/></button>
                        </div>
                        ) : (
                        <button onClick={() => setEditing(true)} className="w-full flex items-center justify-center py-3.5 px-6 bg-primary text-on-primary rounded-full hover:bg-primary/90 transition-transform hover:scale-[1.02] font-label-md font-bold shadow-sm"><FiEdit className="mr-2 text-[20px]"/> Editar Datos</button>
                        )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-8">
                  <div className="bg-surface-container-low/30 p-8 rounded-[24px] border border-outline-variant/20">
                      <h2 className="text-headline-sm font-bold mb-6 flex items-center text-on-surface"><FiUser className="mr-2 text-primary"/> Datos Generales</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                              <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-2">Nombre</label>
                              {editing ? (
                                  <input className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-lowest text-on-surface font-body-lg transition-all" value={editData.name} onChange={e => setEditData({...editData, name: e.target.value})} />
                              ) : (
                                  <p className="font-body-lg p-4 bg-surface-container-lowest border border-outline-variant/20 rounded-[16px] text-on-surface">{profile.name}</p>
                              )}
                          </div>
                          <div>
                              <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-2">Email (No editable)</label>
                              <p className="font-body-lg p-4 bg-surface-container border border-outline-variant/20 rounded-[16px] text-on-surface-variant">{profile.email}</p>
                          </div>
                          <div className="md:col-span-2">
                              <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-2">Teléfono</label>
                              {editing ? (
                                  <input className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-lowest text-on-surface font-body-lg transition-all" value={editData.phone} onChange={e => setEditData({...editData, phone: e.target.value})} />
                              ) : (
                                  <p className="font-body-lg p-4 bg-surface-container-lowest border border-outline-variant/20 rounded-[16px] text-on-surface">{profile.phone || 'No registrado'}</p>
                              )}
                          </div>
                      </div>
                  </div>

                  {profile.subscription && (
                      <div className="bg-primary-container/20 p-8 rounded-[24px] border border-primary-container">
                          <h2 className="text-headline-sm font-bold mb-6 flex items-center text-on-surface"><FiCreditCard className="mr-2 text-primary"/> Mi Suscripción</h2>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                              <div className="bg-surface-container-lowest p-4 rounded-[16px] border border-outline-variant/20">
                                  <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-1">Plan</label>
                                  <p className="font-headline-sm font-bold text-primary">{profile.subscription.typeName}</p>
                              </div>
                              <div className="bg-surface-container-lowest p-4 rounded-[16px] border border-outline-variant/20">
                                  <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-1">Estado</label>
                                  <p className="font-label-lg font-bold text-tertiary uppercase">{profile.subscription.status}</p>
                              </div>
                              <div className="bg-surface-container-lowest p-4 rounded-[16px] border border-outline-variant/20">
                                  <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-1">Días restantes</label>
                                  <p className="font-display-sm font-bold text-on-surface">{getRemainingDays(profile.subscription.expirationDate)}</p>
                              </div>
                          </div>
                      </div>
                  )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Contraseña */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-on-background/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-surface-container-lowest p-8 rounded-[32px] w-full max-w-md shadow-lg border border-outline-variant/30">
                <h2 className="text-headline-sm font-bold mb-6 text-on-surface">Cambiar Contraseña</h2>
                <div className="space-y-4">
                    <input type="password" placeholder="Contraseña Actual" className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-low text-on-surface transition-all" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                    <input type="password" placeholder="Nueva Contraseña" className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-low text-on-surface transition-all" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                    <input type="password" placeholder="Confirmar Nueva" className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-low text-on-surface transition-all" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                    {passwordError && <p className="text-error font-label-md mt-2">{passwordError}</p>}
                </div>
                <div className="mt-8 flex gap-3">
                    <button onClick={() => setShowPasswordModal(false)} className="flex-1 py-3.5 bg-surface-container-low text-on-surface rounded-full font-label-md font-bold hover:bg-surface-container-high transition-colors">Cancelar</button>
                    <button onClick={handleChangePassword} className="flex-1 py-3.5 bg-primary text-on-primary rounded-full font-label-md font-bold hover:bg-primary/90 transition-transform hover:scale-[1.02]">Actualizar</button>
                </div>
            </div>
        </div>
      )}

      {/* Modal Imagen */}
      {showImageModal && (
        <div className="fixed inset-0 bg-on-background/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-surface-container-lowest p-8 rounded-[32px] w-full max-w-sm text-center shadow-lg border border-outline-variant/30">
                <h2 className="text-headline-sm font-bold mb-6 text-on-surface">Actualizar foto</h2>
                
                <div className="relative group cursor-pointer w-40 h-40 mx-auto mb-6">
                  <input type="file" accept="image/*" onChange={e => setNewImage(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  {newImage ? (
                      <img src={URL.createObjectURL(newImage)} className="w-40 h-40 mx-auto rounded-full object-cover border-4 border-surface shadow-sm" />
                  ) : (
                      <div className="w-40 h-40 mx-auto bg-surface-container-low rounded-full flex flex-col items-center justify-center border-4 border-dashed border-outline-variant/50 group-hover:border-primary group-hover:text-primary transition-colors text-outline">
                        <FiCamera size={40} className="mb-2"/>
                        <span className="font-label-sm font-bold">Subir foto</span>
                      </div>
                  )}
                </div>
                
                <div className="flex gap-3">
                    <button onClick={() => {setShowImageModal(false); setNewImage(null);}} className="flex-1 py-3.5 bg-surface-container-low text-on-surface rounded-full font-label-md font-bold hover:bg-surface-container-high transition-colors">Cancelar</button>
                    <button onClick={handleImageUpload} disabled={!newImage || uploading} className="flex-1 py-3.5 bg-primary text-on-primary rounded-full font-label-md font-bold hover:bg-primary/90 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none">
                        {uploading ? 'Subiendo...' : 'Guardar'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
