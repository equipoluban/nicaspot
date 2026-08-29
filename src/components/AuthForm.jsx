import React from 'react';
import { motion } from 'framer-motion';

const AuthForm = ({ title, onSubmit, children, loading = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md mx-auto p-6"
    >
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          {title}
        </h2>
        
        <form onSubmit={onSubmit} className="space-y-6">
          {children}
        </form>
      </div>
    </motion.div>
  );
};

export default AuthForm;
