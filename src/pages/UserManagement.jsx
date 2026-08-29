import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Select from "react-select";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../services/api";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeTab, setActiveTab] = useState("general");
  const [userCatalogs, setUserCatalogs] = useState([]);
  const [subscriptionType, setSubscriptionType] = useState("1");
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [showMassNotificationModal, setShowMassNotificationModal] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    message: "",
    link: "",
    target: "all",
    selectedUser: null,
  });
  
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  const [newUser, setNewUser] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    role: "customer",
    profileImage: null,
    imagePreview: null,
  });

  const [editUserData, setEditUserData] = useState({
    name: "",
    email: "",
    phone: "",
    profileImage: null,
    imagePreview: null,
  });

  const [showEditModal, setShowEditModal] = useState(false);

  // Verificación de Admin simplificada usando el context
  useEffect(() => {
    if (!authUser) {
      navigate("/login");
      return;
    }
    if (authUser.role === "admin") {
      setIsAdmin(true);
      fetchUsers();
    } else {
      navigate("/catalogs");
    }
  }, [authUser]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const resp = await apiFetch('users/list');
      if (resp.success) {
        setUsers(resp.data);
        applyFilter(activeFilter, resp.data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      Swal.fire("Error", "No se pudieron cargar los usuarios", "error");
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (filter, usersList = users) => {
    let filtered = [];
    switch (filter) {
      case "expiring":
         // Lógica simplificada para dias restantes
         filtered = usersList.filter(u => getRemainingDays(u.subscription?.expirationDate) <= 5 && getRemainingDays(u.subscription?.expirationDate) > 0);
         break;
      case "suspended":
        filtered = usersList.filter((u) => u.status === "suspended");
        break;
      case "admins":
        filtered = usersList.filter((u) => u.role === "admin");
        break;
      default:
        filtered = [...usersList];
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          (u.name && u.name.toLowerCase().includes(term)) ||
          (u.email && u.email.toLowerCase().includes(term))
      );
    }
    setFilteredUsers(filtered);
  };

  useEffect(() => {
    applyFilter(activeFilter);
  }, [searchTerm, activeFilter, users]);

  const getRemainingDays = (expirationDate) => {
    if (!expirationDate) return 0;
    const expDate = new Date(expirationDate);
    const today = new Date();
    const diffTime = expDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const uploadImage = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('file', file);
    const resp = await apiFetch('upload', { method: 'POST', body: formData });
    return resp.success ? resp.data.url : null;
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (newUser.password !== newUser.confirmPassword) {
      Swal.fire("Error", "Las contraseñas no coinciden", "error");
      return;
    }

    try {
      setLoading(true);
      const profileImageUrl = await uploadImage(newUser.profileImage);
      
      const resp = await apiFetch('users/create', {
        method: 'POST',
        body: JSON.stringify({ ...newUser, profileImageUrl })
      });

      if (resp.success) {
        Swal.fire("Éxito", "Usuario creado correctamente", "success");
        setShowCreateModal(false);
        fetchUsers();
      }
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleAccountStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    try {
      const resp = await apiFetch(`users/update/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      if (resp.success) {
        setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
        Swal.fire("Éxito", "Estado actualizado", "success");
      }
    } catch (error) {
       Swal.fire("Error", error.message, "error");
    }
  };

  const toggleAdminRole = async (userId, currentRole) => {
    const newRole = currentRole === "admin" ? "customer" : "admin";
    try {
      const resp = await apiFetch(`users/update/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      });
      if (resp.success) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        Swal.fire("Éxito", "Rol actualizado", "success");
      }
    } catch (error) {
       Swal.fire("Error", error.message, "error");
    }
  };

  const deleteUserAction = async (userId) => {
    const { isConfirmed } = await Swal.fire({
      title: "¿Eliminar usuario?",
      text: "Esta acción es irreversible.",
      icon: "warning",
      showCancelButton: true
    });

    if (isConfirmed) {
      try {
        const resp = await apiFetch(`users/delete/${userId}`, { method: 'DELETE' });
        if (resp.success) {
          setUsers(users.filter(u => u.id !== userId));
          Swal.fire("Eliminado", "Usuario borrado", "success");
        }
      } catch (error) {
        Swal.fire("Error", error.message, "error");
      }
    }
  };

  const createSubscription = async () => {
    if (!selectedUser) return;
    const months = parseInt(subscriptionType);
    const expirationDate = new Date();
    expirationDate.setMonth(expirationDate.getMonth() + months);

    const subscription = {
      type: subscriptionType,
      typeName: `${months} Mes(es)`,
      startDate: new Date().toISOString(),
      expirationDate: expirationDate.toISOString(),
      status: "active"
    };

    const history = [...(selectedUser.subscriptionHistory || []), subscription];

    try {
      const resp = await apiFetch(`users/subscription/${selectedUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({ subscription, history })
      });
      if (resp.success) {
        setUsers(users.map(u => u.id === selectedUser.id ? { ...u, subscription, subscriptionHistory: history } : u));
        setSelectedUser({ ...selectedUser, subscription, subscriptionHistory: history });
        Swal.fire("Éxito", "Suscripción activada", "success");
      }
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  };

  const sendMassNotification = async () => {
     if (!notificationData.title || !notificationData.message) return;
     try {
       const userToNotify = notificationData.target === 'all' ? users : [notificationData.selectedUser];
       for (const u of userToNotify) {
         await apiFetch('notifications/create', {
           method: 'POST',
           body: JSON.stringify({ userId: u.id, title: notificationData.title, message: notificationData.message })
         });
       }
       Swal.fire("Éxito", "Notificaciones enviadas", "success");
       setShowMassNotificationModal(false);
     } catch (error) {
       Swal.fire("Error", error.message, "error");
     }
  };

  // UI (Se mantiene la estructura original pero simplificada para el ejemplo de refactor)
  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-6">Gestión de Usuarios (Admin)</h1>
        
        <div className="flex gap-4 mb-6">
          <button onClick={() => setShowCreateModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Nuevo Usuario</button>
          <button onClick={() => setShowMassNotificationModal(true)} className="bg-purple-600 text-white px-4 py-2 rounded">Notificación Masiva</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-2">Nombre</th>
                <th className="p-2">Email</th>
                <th className="p-2">Rol</th>
                <th className="p-2">Estado</th>
                <th className="p-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedUser(u)}>
                  <td className="p-2">{u.name}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2 capitalize">{u.role}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${u.status === 'suspended' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {u.status === 'suspended' ? 'Suspendido' : 'Activo'}
                    </span>
                  </td>
                  <td className="p-2 flex gap-2">
                    <button onClick={(e) => { e.stopPropagation(); toggleAccountStatus(u.id, u.status); }} className="text-xs text-blue-600">Cambiar Estado</button>
                    <button onClick={(e) => { e.stopPropagation(); deleteUserAction(u.id); }} className="text-xs text-red-600">Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panel lateral de detalle simplificado */}
      {selectedUser && (
        <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl p-6 overflow-y-auto z-40">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-xl font-bold">Detalle de Usuario</h2>
             <button onClick={() => setSelectedUser(null)}>Cerrar</button>
          </div>
          <p><strong>ID:</strong> {selectedUser.id}</p>
          <p><strong>Email:</strong> {selectedUser.email}</p>
          <p><strong>Suscripción:</strong> {selectedUser.subscription ? selectedUser.subscription.typeName : 'Ninguna'}</p>
          
          <div className="mt-8 border-t pt-4">
             <h3 className="font-bold mb-2">Asignar Suscripción</h3>
             <select value={subscriptionType} onChange={(e) => setSubscriptionType(e.target.value)} className="w-full border mb-2 p-1">
                <option value="1">1 Mes</option>
                <option value="3">3 Meses</option>
                <option value="12">1 Año</option>
             </select>
             <button onClick={createSubscription} className="bg-green-600 text-white w-full py-2 rounded">Activar</button>
          </div>
        </div>
      )}
      
      {/* Modal Nuevo Usuario */}
      {showCreateModal && (
        <div style={{ zIndex: 9999 }} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6 border-2 border-blue-500">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Crear Nuevo Usuario</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-500">&times;</button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <input type="text" placeholder="Nombre Completo" className="w-full border p-3 rounded-lg" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required />
              <input type="email" placeholder="Email" className="w-full border p-3 rounded-lg" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
              <input type="password" placeholder="Contraseña de acceso" className="w-full border p-3 rounded-lg" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
              <input type="password" placeholder="Repetir Contraseña" className="w-full border p-3 rounded-lg" value={newUser.confirmPassword} onChange={e => setNewUser({...newUser, confirmPassword: e.target.value})} required />
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-600">Nivel de Acceso</label>
                <select className="w-full border p-3 rounded-lg" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                  <option value="customer">Customer / Cliente</option>
                  <option value="admin">Administrator / Admin</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                 <label className="text-xs font-semibold text-gray-600">Imagen de Perfil</label>
                 <input type="file" accept="image/*" className="w-full text-sm" onChange={e => setNewUser({...newUser, profileImage: e.target.files[0]})} />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-5 py-2 border rounded-lg hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-lg font-bold disabled:opacity-50" disabled={loading}>{loading ? 'Procesando...' : 'Guardar Usuario'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Notificación Masiva */}
      {showMassNotificationModal && (
        <div style={{ zIndex: 9999 }} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6 border-2 border-purple-500">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Enviar Notificación Push</h2>
              <button onClick={() => setShowMassNotificationModal(false)} className="text-gray-500">&times;</button>
            </div>
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-600">Destinatario</label>
                <select className="w-full border p-3 rounded-lg" value={notificationData.target} onChange={e => setNotificationData({...notificationData, target: e.target.value})}>
                  <option value="all">Notificar a TODOS los usuarios</option>
                  <option value="specific">Notificar a un usuario específico</option>
                </select>
              </div>
              
              {notificationData.target === 'specific' && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Seleccionar Usuario</label>
                  <Select 
                    options={users.map(u => ({ value: u.id, label: `${u.name} (${u.email})`, user: u }))} 
                    onChange={opt => setNotificationData({...notificationData, selectedUser: opt.user})}
                    placeholder="Escribe para buscar..."
                    className="text-sm"
                  />
                </div>
              )}
              
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-600">Título del mensaje</label>
                <input type="text" placeholder="Ej: Nueva actualización" className="w-full border p-3 rounded-lg" value={notificationData.title} onChange={e => setNotificationData({...notificationData, title: e.target.value})} />
              </div>
              
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-600">Contenido</label>
                <textarea placeholder="Escribe el mensaje aquí..." className="w-full border p-3 rounded-lg" rows="4" value={notificationData.message} onChange={e => setNotificationData({...notificationData, message: e.target.value})}></textarea>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button onClick={() => setShowMassNotificationModal(false)} className="px-5 py-2 border rounded-lg hover:bg-gray-50">Cancelar</button>
                <button onClick={sendMassNotification} className="px-5 py-2 bg-purple-600 text-white rounded-lg font-bold">Enviar Ahora</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
