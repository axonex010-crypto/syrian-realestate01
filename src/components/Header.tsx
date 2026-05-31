import React from 'react';
import { motion } from 'framer-motion';
import { Building2, User } from 'lucide-react';

interface HeaderProps { userName?: string; }

export const Header: React.FC<HeaderProps> = ({ userName = 'وكيل عقاري' }) => {
  return (
    <motion.header initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="sticky top-0 z-50 bg-[#0c0c14] border-b border-amber-500/20 backdrop-blur-md" dir="rtl">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <motion.div className="relative" whileHover={{ scale: 1.05 }}>
            <div className="absolute inset-0 bg-amber-400/20 rounded-xl blur-lg" />
            <div className="relative bg-gradient-to-br from-[#09090b] to-[#0c0c14] p-2 rounded-xl border border-amber-500/30">
              <Building2 className="w-6 h-6 text-amber-400" />
            </div>
          </motion.div>
          <div>
            <h1 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>العقاري السوري</h1>
            <p className="text-xs text-amber-400/70" style={{ fontFamily: 'Cairo, sans-serif' }}>منصة العقارات الذكية</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#09090b] border border-amber-500/20">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
            <User className="w-4 h-4 text-black" />
          </div>
          <span className="text-sm text-white hidden sm:block" style={{ fontFamily: 'Cairo, sans-serif' }}>{userName}</span>
        </div>
      </div>
    </motion.header>
  );
};