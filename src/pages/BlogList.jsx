import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer'; // Wait, let's just use the layout used in LandingPage.jsx
import logo from '../assets/nicaspot.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const BlogList = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Blog - NicaSpot";
    fetchCategories();
    fetchPosts();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/blog/categories`);
      if (res.data.success) setCategories(res.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPosts = async (catSlug = '') => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/blog/posts${catSlug ? `?category_slug=${catSlug}` : ''}`);
      if (res.data.success) setPosts(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (slug) => {
    setSelectedCategory(slug);
    fetchPosts(slug);
  };

  return (
    <div className="bg-[#faf9fb] text-gray-900 min-h-screen flex flex-col font-sans">
      {/* TopAppBar (similiar to LandingPage) */}
      <header className="bg-white w-full top-0 sticky border-b border-gray-200 z-50">
        <div className="flex justify-between items-center px-4 md:px-10 py-2 max-w-[1440px] mx-auto h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="NicaSpot Logo" className="h-10 w-auto" />
            <span className="text-xl font-bold text-[#647214] hidden sm:block">NicaSpot</span>
          </Link>
          <div className="flex items-center gap-4">
             <Link to="/blog" className="text-[#647214] font-bold transition-colors">Blog</Link>
             <Link to="/login" className="text-gray-600 font-semibold hover:text-[#647214] transition-colors">
                Iniciar Sesión
             </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-10 py-12">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">Blog de NicaSpot</h1>
          <p className="text-xl text-gray-600">Recursos, estrategias y consejos para potenciar tu e-commerce y vender más.</p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button 
            onClick={() => handleCategorySelect('')}
            className={`px-5 py-2 rounded-full font-bold transition-all shadow-sm ${selectedCategory === '' ? 'bg-[#647214] text-white' : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-400'}`}
          >
            Todos
          </button>
          {categories.map(c => (
            <button 
              key={c.id}
              onClick={() => handleCategorySelect(c.slug)}
              className={`px-5 py-2 rounded-full font-bold transition-all shadow-sm ${selectedCategory === c.slug ? 'bg-[#647214] text-white' : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-400'}`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#647214]"></div></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(post => (
              <Link to={`/blog/${post.slug}`} key={post.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col h-full">
                <div className="h-56 overflow-hidden bg-gray-100 relative">
                  {post.cover_image ? (
                    <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                       <span className="material-symbols-outlined text-4xl">image</span>
                    </div>
                  )}
                  {post.category_name && (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-[#647214] shadow-sm">
                      {post.category_name}
                    </div>
                  )}
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="text-sm text-gray-400 mb-2 font-medium">
                    {new Date(post.created_at).toLocaleDateString('es-NI', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#647214] transition-colors leading-snug">
                    {post.title}
                  </h2>
                  <p className="text-gray-600 line-clamp-3 mb-6 flex-grow text-sm">
                    {post.excerpt || 'Haz clic para leer el artículo completo...'}
                  </p>
                  <div className="text-[#647214] font-bold flex items-center gap-1 text-sm mt-auto">
                    Leer más <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
        
        {!loading && posts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <span className="material-symbols-outlined text-5xl text-gray-300 mb-4">article</span>
            <h3 className="text-xl font-bold text-gray-700">No hay artículos disponibles</h3>
            <p className="text-gray-500 mt-2">Pronto publicaremos nuevo contenido.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="flex flex-col justify-between items-center px-4 md:px-10 py-12 gap-8 max-w-[1440px] mx-auto">
          <div className="flex flex-col items-center gap-4">
            <Link to="/" className="flex items-center gap-2 grayscale hover:grayscale-0 transition-all opacity-80 hover:opacity-100">
                <img src={logo} alt="NicaSpot" className="h-8 w-auto" />
                <span className="font-bold text-gray-800 text-lg">NicaSpot</span>
            </Link>
          </div>
          <div className="mt-4 border-t border-gray-100 pt-8 w-full text-center">
            <p className="text-gray-400 text-sm">© {new Date().getFullYear()} NicaSpot. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BlogList;
