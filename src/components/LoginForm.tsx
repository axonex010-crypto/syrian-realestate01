import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Home, Loader2, AlertCircle } from 'lucide-react';
import { signIn } from '../utils/api';

interface LoginFormProps {
  onLogin: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setIsLoading(true);

    try {
      const result = await signIn(email, password);
      
      if (result.success) {
        onLogin();
      } else {
        setError(result.error || 'فشل تسجيل الدخول');
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4" dir="rtl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20"
          >
            <Home className="w-10 h-10 text-black" />
          </motion.div>
          <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
            العقارات السورية
          </h1>
          <p className="text-gray-400" style={{ fontFamily: 'Cairo, sans-serif' }}>
            منصة العقارات الفاخرة
          </p>
        </div>

        {/* Login Form */}
        <motion.form
          onSubmit={handleSubmit}
          className="bg-[#0c0c14] border border-amber-500/20 rounded-2xl p-6 space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-xl font-bold text-white text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
            تسجيل الدخول
          </h2>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</span>
            </motion.div>
          )}

          <div className="space-y-2">
            <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
              البريد الإلكتروني
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 focus:border-amber-400"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
              كلمة المرور
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 focus:border-amber-400"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold py-3"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'دخول'
            )}
          </Button>
        </motion.form>

        <p className="text-center text-gray-500 text-sm mt-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
          فقط الحسابات المضافة من قبل المسؤول يمكنها الدخول
        </p>
      </motion.div>
    </div>
  );
};