import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import logo from '../assets/nicaspot.png';
import 'react-quill/dist/quill.snow.css'; // Just for standard styles

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const BlogPost = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/blog/posts/${slug}`);
      if (res.data.success) {
        setPost(res.data.data);
        document.title = `${res.data.data.title} - Blog NicaSpot`;
      }
    } catch (e) {
      setError('Artículo no encontrado o no disponible.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#647214]"></div></div>;
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-3xl font-bold mb-4">{error}</h1>
        <Link to="/blog" className="text-[#647214] font-bold underline">Volver al Blog</Link>
      </div>
    );
  }

  return (
    <div className="bg-[#faf9fb] text-gray-900 min-h-screen flex flex-col font-sans">
      <header className="bg-white w-full top-0 sticky border-b border-gray-200 z-50">
        <div className="flex justify-between items-center px-4 md:px-10 py-2 max-w-[1440px] mx-auto h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="NicaSpot Logo" className="h-10 w-auto" />
            <span className="text-xl font-bold text-[#647214] hidden sm:block">NicaSpot</span>
          </Link>
          <div className="flex items-center gap-4">
             <Link to="/blog" className="text-[#647214] font-bold transition-colors">Volver al Blog</Link>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-4xl mx-auto px-4 py-12 md:py-20">
        <div className="mb-10 text-center">
          {post.category_name && (
            <span className="inline-block bg-[#647214]/10 text-[#647214] font-bold px-4 py-1.5 rounded-full text-sm mb-6">
              {post.category_name}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
            {post.title}
          </h1>
          <div className="text-gray-500 font-medium">
            Publicado el {new Date(post.created_at).toLocaleDateString('es-NI', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {post.cover_image && (
          <div className="w-full h-64 md:h-[450px] rounded-3xl overflow-hidden mb-12 shadow-lg">
            <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div 
          className="prose prose-lg max-w-none ql-editor"
          style={{ padding: 0 }}
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
        
        <div className="mt-16 pt-8 border-t border-gray-200 flex justify-between items-center">
           <Link to="/blog" className="flex items-center gap-2 text-gray-600 hover:text-[#647214] font-bold transition-colors">
              <span className="material-symbols-outlined">arrow_back</span> Ver más artículos
           </Link>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="flex flex-col justify-center items-center py-8">
           <p className="text-gray-400 text-sm">© {new Date().getFullYear()} NicaSpot.</p>
        </div>
      </footer>
    </div>
  );
};

export default BlogPost;
