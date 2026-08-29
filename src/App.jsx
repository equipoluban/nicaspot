import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import AppRouter from './routes/AppRouter'
import { AuthProvider } from './context/AuthContext'
import { HelmetProvider } from "react-helmet-async";
import { CartProvider } from './context/CartContext'
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { ThemeProvider } from './context/ThemeContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
function App() {
  const defaultTitle = "Nica Spot";

  useEffect(() => {
    return () => {
      document.title = defaultTitle;
    };
  }, [])
  
  return (    
    <HelmetProvider>
      <AuthProvider>
        <ThemeProvider>
          <CartProvider>
            <DndProvider backend={HTML5Backend}>
              <AppRouter />
            </DndProvider>
          </CartProvider>
        </ThemeProvider>
      </AuthProvider>      
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </HelmetProvider>
  )
}

export default App
