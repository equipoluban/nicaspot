import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { storage } from '../../services/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const BlogManagement = () => {
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' or 'categories'
  
  // --- Categories State ---
  const [categories, setCategories] = useState([]);
  const [catForm, setCatForm] = useState({ id: null, name: '', slug: '' });
  
  // --- Posts State ---
  const [posts, setPosts] = useState([]);
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [postForm, setPostForm] = useState({
    id: null,
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    cover_image: '',
    category_id: '',
    is_published: false
  });
  const quillRef = useRef(null);
  
  useEffect(() => {
    fetchCategories();
    fetchPosts();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/superadmin/blog-categories`, { withCredentials: true });
      if (res.data.success) setCategories(res.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API_URL}/superadmin/blog-posts`, { withCredentials: true });
      if (res.data.success) setPosts(res.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  // --- Category Handlers ---
  const handleCatSubmit = async (e) => {
    e.preventDefault();
    try {
      if (catForm.id) {
        await axios.put(`${API_URL}/superadmin/blog-categories/${catForm.id}`, catForm, { withCredentials: true });
        toast.success('Categoría actualizada exitosamente');
      } else {
        await axios.post(`${API_URL}/superadmin/blog-categories`, catForm, { withCredentials: true });
        toast.success('Categoría creada exitosamente');
      }
      setCatForm({ id: null, name: '', slug: '' });
      fetchCategories();
    } catch (e) {
      toast.error('Error guardando categoría. Verifica que el slug no exista.');
    }
  };

  const handleCatDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "¡No podrás revertir esto! Se eliminará la categoría.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#647214',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });
    
    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/superadmin/blog-categories/${id}`, { withCredentials: true });
      toast.success('Categoría eliminada');
      fetchCategories();
    } catch (e) {
      toast.error('Error eliminando categoría');
    }
  };

  // --- Post Handlers ---
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    try {
      if (postForm.id) {
        await axios.put(`${API_URL}/superadmin/blog-posts/${postForm.id}`, postForm, { withCredentials: true });
        toast.success('Artículo actualizado exitosamente');
      } else {
        await axios.post(`${API_URL}/superadmin/blog-posts`, postForm, { withCredentials: true });
        toast.success('Artículo publicado exitosamente');
      }
      setIsEditingPost(false);
      setPostForm({ id: null, title: '', slug: '', excerpt: '', content: '', cover_image: '', category_id: '', is_published: false });
      fetchPosts();
    } catch (e) {
      toast.error('Error guardando post. Verifica que el slug no exista.');
    }
  };

  const handlePostDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "Se eliminará permanentemente este artículo.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#647214',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/superadmin/blog-posts/${id}`, { withCredentials: true });
      toast.success('Artículo eliminado');
      fetchPosts();
    } catch (e) {
      toast.error('Error eliminando post');
    }
  };

  const editPost = (post) => {
    setPostForm({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || '',
      content: post.content || '',
      cover_image: post.cover_image || '',
      category_id: post.category_id || '',
      is_published: !!post.is_published
    });
    setIsEditingPost(true);
  };

  // --- Image Upload Handler for React Quill ---
  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (file) {
        const storageRef = ref(storage, `blog/images/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            // Progreso
          },
          (error) => {
            console.error('Upload error:', error);
            toast.error('Error subiendo imagen a Firebase.');
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            const editor = quillRef.current.getEditor();
            const range = editor.getSelection();
            editor.insertEmbed(range ? range.index : 0, 'image', downloadURL);
          }
        );
      }
    };
  };

  // --- Firebase direct upload for cover image ---
  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const storageRef = ref(storage, `blog/covers/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);
    uploadTask.on(
        'state_changed',
        null,
        (error) => {
            console.error('Upload error:', error);
            toast.error('Error subiendo imagen de portada a Firebase.');
        },
        async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            setPostForm({...postForm, cover_image: downloadURL});
        }
    );
  };

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
        [{'list': 'ordered'}, {'list': 'bullet'}, {'indent': '-1'}, {'indent': '+1'}],
        ['link', 'image', 'video'],
        ['clean']
      ],
      handlers: {
        image: imageHandler
      }
    }
  }), []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Blog</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => { setActiveTab('posts'); setIsEditingPost(false); }}
            className={`px-4 py-2 rounded-lg font-bold ${activeTab === 'posts' ? 'bg-primary text-white' : 'bg-surface-container hover:bg-surface-container-high'}`}
          >
            Artículos
          </button>
          <button 
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-lg font-bold ${activeTab === 'categories' ? 'bg-primary text-white' : 'bg-surface-container hover:bg-surface-container-high'}`}
          >
            Categorías
          </button>
        </div>
      </div>

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-outline-variant/30">
            <h2 className="text-xl font-bold mb-4">{catForm.id ? 'Editar Categoría' : 'Nueva Categoría'}</h2>
            <form onSubmit={handleCatSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre</label>
                <input 
                  type="text" 
                  value={catForm.name} 
                  onChange={e => setCatForm({...catForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')})} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Slug</label>
                <input 
                  type="text" 
                  value={catForm.slug} 
                  onChange={e => setCatForm({...catForm, slug: e.target.value})} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-lg font-bold hover:bg-primary/90">
                  Guardar
                </button>
                {catForm.id && (
                  <button type="button" onClick={() => setCatForm({id: null, name: '', slug: ''})} className="px-4 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300">
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
          
          <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-outline-variant/30 overflow-x-auto">
             <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 font-bold text-gray-700">Nombre</th>
                    <th className="py-3 px-4 font-bold text-gray-700">Slug</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(c => (
                    <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">{c.name}</td>
                      <td className="py-3 px-4 text-gray-500 font-mono text-sm">{c.slug}</td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => setCatForm(c)} className="text-blue-600 hover:text-blue-800 mr-3">Editar</button>
                        <button onClick={() => handleCatDelete(c.id)} className="text-red-600 hover:text-red-800">Eliminar</button>
                      </td>
                    </tr>
                  ))}
                  {categories.length === 0 && (
                    <tr><td colSpan="3" className="py-4 text-center text-gray-500">No hay categorías.</td></tr>
                  )}
                </tbody>
             </table>
          </div>
        </div>
      )}

      {activeTab === 'posts' && !isEditingPost && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-outline-variant/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Artículos Publicados</h2>
            <button 
              onClick={() => {
                setPostForm({ id: null, title: '', slug: '', excerpt: '', content: '', cover_image: '', category_id: '', is_published: false });
                setIsEditingPost(true);
              }}
              className="bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-primary/90 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">add</span> Nuevo Post
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 font-bold text-gray-700">Título</th>
                    <th className="py-3 px-4 font-bold text-gray-700">Categoría</th>
                    <th className="py-3 px-4 font-bold text-gray-700">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map(p => (
                    <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{p.title}</td>
                      <td className="py-3 px-4">{p.category_name || '-'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full font-bold ${p.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>
                          {p.is_published ? 'Publicado' : 'Borrador'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => editPost(p)} className="text-blue-600 hover:text-blue-800 mr-3 font-medium">Editar</button>
                        <button onClick={() => handlePostDelete(p.id)} className="text-red-600 hover:text-red-800 font-medium">Eliminar</button>
                      </td>
                    </tr>
                  ))}
                  {posts.length === 0 && (
                    <tr><td colSpan="4" className="py-8 text-center text-gray-500">No hay artículos creados.</td></tr>
                  )}
                </tbody>
             </table>
          </div>
        </div>
      )}

      {activeTab === 'posts' && isEditingPost && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-outline-variant/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">{postForm.id ? 'Editar Post' : 'Nuevo Post'}</h2>
            <button onClick={() => setIsEditingPost(false)} className="text-gray-500 hover:text-gray-800 font-bold">Volver</button>
          </div>
          
          <form onSubmit={handlePostSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Título del Artículo</label>
                  <input 
                    type="text" 
                    value={postForm.title} 
                    onChange={e => setPostForm({...postForm, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')})} 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">URL (Slug)</label>
                  <input 
                    type="text" 
                    value={postForm.slug} 
                    onChange={e => setPostForm({...postForm, slug: e.target.value})} 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Categoría</label>
                  <select 
                    value={postForm.category_id} 
                    onChange={e => setPostForm({...postForm, category_id: e.target.value})} 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
                  >
                    <option value="">Ninguna</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Estado</label>
                  <div className="flex items-center mt-2">
                    <input 
                      type="checkbox" 
                      id="is_published"
                      checked={postForm.is_published}
                      onChange={e => setPostForm({...postForm, is_published: e.target.checked})}
                      className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary"
                    />
                    <label htmlFor="is_published" className="ml-2 font-medium text-gray-700">Publicar inmediatamente</label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Extracto (Resumen corto para la lista)</label>
                  <textarea 
                    value={postForm.excerpt}
                    onChange={e => setPostForm({...postForm, excerpt: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    rows="2"
                    maxLength="300"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Imagen de Portada (Sube directo a Firebase)</label>
                  <div className="flex gap-4 items-center">
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
                    {postForm.cover_image && (
                      <img src={postForm.cover_image} alt="Portada" className="h-16 w-16 object-cover rounded-lg border border-gray-200" />
                    )}
                  </div>
                </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Contenido (editor)</label>
              <div className="bg-white rounded-lg overflow-hidden border border-gray-300">
                <ReactQuill 
                  ref={quillRef}
                  theme="snow" 
                  value={postForm.content} 
                  onChange={(val) => setPostForm({...postForm, content: val})} 
                  modules={modules}
                  style={{ height: '500px', paddingBottom: '42px' }}
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-200">
               <button type="submit" className="bg-primary text-white px-8 py-3 rounded-lg font-bold text-lg hover:bg-primary/90 shadow-md">
                 Guardar Artículo
               </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};

export default BlogManagement;
