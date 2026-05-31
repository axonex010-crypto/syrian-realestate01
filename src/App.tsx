import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, MessageSquare, Calculator, FileText, LogOut, User } from 'lucide-react';
import { AIChat } from './components/AIChat';
import { PropertyEvaluator } from './components/PropertyEvaluator';
import { ContractGenerator } from './components/ContractGenerator';
import { LoginForm } from './components/LoginForm';
import { isAuthenticated, getCurrentUser, signOut } from './utils/api';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated();
      setIsLoggedIn(authenticated);
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    signOut();
    setIsLoggedIn(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginForm onLogin={handleLogin} />;
  }

  const user = getCurrentUser();
  const tabs = [
    { icon: MessageSquare, label: 'المساعد الذكي' },
    { icon: Calculator, label: 'تقييم العقارات' },
    { icon: FileText, label: 'منشئ العقود' }
  ];

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col" dir="rtl">
      {/* Header */}
      <header className="bg-[#0c0c14] border-b border-amber-500/20 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center">
            <Home className="w-5 h-5 text-amber-400" />
          </div>
          <h1 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
            العقارات السورية
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2 text-gray-400 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <User className="w-4 h-4" />
              <span>{user.email}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden pb-20">
        <AnimatePresence mode="wait">
          {activeTab === 0 && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full"
            >
              <AIChat />
            </motion.div>
          )}
          {activeTab === 1 && (
            <motion.div
              key="evaluator"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full overflow-y-auto"
            >
              <PropertyEvaluator />
            </motion.div>
          )}
          {activeTab === 2 && (
            <motion.div
              key="contracts"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full overflow-y-auto"
            >
              <ContractGenerator />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#0c0c14] border-t border-amber-500/20 px-4 py-2">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === index;
            return (
              <motion.button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-amber-500/20 text-amber-400' 
                    : 'text-gray-500 hover:text-gray-300'
                }`}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {tab.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 w-12 h-1 bg-amber-500 rounded-t-full"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}