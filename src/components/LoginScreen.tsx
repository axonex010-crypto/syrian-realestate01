import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Building2, Lock, Mail, AlertCircle } from 'lucide-react';
import { signIn } from '../utils/supabaseClient';

interface LoginScreenProps {
  onLogin: (user: any) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await signIn(email, password);

    if (result.success) {
      onLogin(result.data.user);
    } else {
      setError(result.error || 'حدث خطأ');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-4" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-amber-400/30 rounded-2xl blur-xl" />
            <div className="relative bg-gradient-to-br from-[#0c0c14] to-[#09090b] p-4 rounded-2xl border border-amber-500/30">
              <Building2 className="w-12 h-12 text-amber-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
            العقاري السوري
          </h1>
          <p className="text-amber-400/70 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
            منصة العقارات الذكية
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleLogin}
          className="bg-[#0c0c14] rounded-2xl p-6 border border-amber-500/20"
        >
          <h2 className="text-xl font-bold text-white mb-6 text-center" style={{ fontFamily: 'Cairo, sans-serif' }}>
            تسجيل الدخول
          </h2>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/20"
            >
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {error}
              </span>
            </motion.div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>
                البريد الإلكتروني
              </Label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                  className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 pr-10"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>
                كلمة المرور
              </Label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 pr-10"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 mt-4"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-black border-t-transparent rounded-full"
                />
              ) : (
                'دخول'
              )}
            </Button>
          </div>
        </motion.form>

        <p className="text-center text-gray-500 text-xs mt-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
          فقط الحسابات المضافة من قبل المسؤول يمكنها الدخول
        </p>
      </motion.div>
    </div>
  );
};