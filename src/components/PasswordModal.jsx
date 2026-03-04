import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PasswordModal({ onAuthenticate }) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const correctPassword = import.meta.env.VITE_DEMO_PASSWORD;
    
    // In development mode, if VITE_DEMO_PASSWORD is not set, allow any password or specific default
    if (!correctPassword) {
      console.warn('VITE_DEMO_PASSWORD is not set in .env');
    }

    if (password === correctPassword || (!correctPassword && password === 'admin')) {
      sessionStorage.setItem('demo_auth', 'true');
      toast.success('Access granted');
      onAuthenticate();
    } else {
      toast.error('Incorrect password');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass w-full max-w-sm rounded-2xl p-6 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-indigo-400" />
        
        <div className="flex flex-col items-center text-center mb-6 mt-2">
          <div className="bg-indigo-500/10 p-3 rounded-full mb-4">
            <Lock className="w-8 h-8 text-indigo-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Platform Access</h2>
          <p className="text-slate-400 text-sm">
            Please enter the password to access the demos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg px-4 py-3 flex items-center justify-center gap-2 transition-colors relative overflow-hidden group"
          >
            <span>Unlock</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
