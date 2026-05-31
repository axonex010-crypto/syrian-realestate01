import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Calculator, FileText } from 'lucide-react';

interface BottomNavProps {
  activeTab: number;
  onTabChange: (index: number) => void;
}

const tabs = [
  { icon: MessageSquare, label: 'المساعد الذكي' },
  { icon: Calculator, label: 'مقيم العقارات' },
  { icon: FileText, label: 'منشئ العقود' }
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0c0c14] border-t border-amber-500/20 px-4 py-2 z-50" dir="rtl">
      <div className="flex justify-around items-center max-w-lg mx-auto">
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          const isActive = activeTab === index;
          
          return (
            <motion.button
              key={index}
              onClick={() => onTabChange(index)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-300 ${
                isActive 
                  ? 'text-amber-400' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <div className="relative">
                <Icon className="w-6 h-6" />
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-amber-400 rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </div>
              <span className="text-xs font-medium" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};