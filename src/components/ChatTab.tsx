import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { MessageSquare, Send, Sparkles, TrendingUp, FileText, Building, Trash2 } from 'lucide-react';
import { Message } from '../types';
import { callGeminiAPI } from '../utils/api';
import { generateId, saveToLocalStorage, loadFromLocalStorage } from '../utils/helpers';
import { STORAGE_KEYS } from '../utils/constants';

const QUICK_PROMPTS = [
  { icon: TrendingUp, text: 'تحليل السوق', prompt: 'ما هو تحليلك لسوق العقارات السوري الحالي؟' },
  { icon: FileText, text: 'شروط جزائية', prompt: 'اكتب نموذج شروط جزائية لعقد بيع عقاري.' },
  { icon: Building, text: 'نصائح التسعير', prompt: 'أعطني نصائح لتسعير العقار.' }
];

export const ChatTab: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => loadFromLocalStorage<Message>(STORAGE_KEYS.CHAT_HISTORY));
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { saveToLocalStorage(STORAGE_KEYS.CHAT_HISTORY, messages); }, [messages]);

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;
    const userMessage: Message = { id: generateId(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    try {
      const response = await callGeminiAPI(`أنت مساعد عقاري سوري خبير. ${text}`);
      setMessages(prev => [...prev, { id: generateId(), role: 'assistant', content: response, timestamp: new Date() }]);
    } catch (e) {
      setMessages(prev => [...prev, { id: generateId(), role: 'assistant', content: 'حدث خطأ، يرجى المحاولة مرة أخرى.', timestamp: new Date() }]);
    }
    setIsLoading(false);
  };

  const clearChat = () => {
    if (confirm('هل أنت متأكد من مسح المحادثة؟')) {
      setMessages([]);
      saveToLocalStorage(STORAGE_KEYS.CHAT_HISTORY, []);
    }
  };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      <div className="flex items-center justify-between p-4 border-b border-amber-500/20 bg-[#0c0c14]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>المساعد العقاري الذكي</h2>
        </div>
        {messages.length > 0 && <Button onClick={clearChat} variant="ghost" size="sm" className="text-gray-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></Button>}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mb-6"><Sparkles className="w-16 h-16 text-amber-400" /></motion.div>
            <p className="text-gray-400 mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>كيف يمكنني مساعدتك؟</p>
            <div className="grid grid-cols-1 gap-2 w-full max-w-xs">
              {QUICK_PROMPTS.map((p, i) => {
                const Icon = p.icon;
                return (
                  <motion.button key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} onClick={() => handleSend(p.prompt)} className="flex items-center gap-2 p-3 rounded-xl bg-[#0c0c14] border border-amber-500/20 hover:border-amber-500/40 text-gray-300 hover:text-amber-400 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    <Icon className="w-4 h-4" />{p.text}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl ${m.role === 'user' ? 'bg-amber-500/20 border border-amber-500/30 text-white' : 'bg-[#0c0c14] border border-gray-700/50 text-gray-200'}`} style={{ fontFamily: 'Cairo, sans-serif' }}>
                <p className="text-sm whitespace-pre-wrap">{m.content}</p>
              </div>
            </motion.div>
          ))
        )}
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end">
            <div className="bg-[#0c0c14] border border-gray-700/50 p-3 rounded-2xl">
              <div className="flex gap-1">{[0, 1, 2].map(i => <motion.div key={i} className="w-2 h-2 bg-amber-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }} />)}</div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-amber-500/20 bg-[#0c0c14]">
        <div className="flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="اكتب سؤالك..." disabled={isLoading} className="flex-1 bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }} />
          <Button onClick={() => handleSend()} disabled={!input.trim() || isLoading} className="bg-amber-500 hover:bg-amber-400 text-black px-4"><Send className="w-5 h-5" /></Button>
        </div>
      </div>
    </div>
  );
};