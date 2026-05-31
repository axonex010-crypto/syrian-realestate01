import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Send, Loader2, Image, X, Sparkles, AlertCircle } from 'lucide-react';
import { ChatMessage } from '../types';
import { streamAI } from '../utils/api';
import { generateId } from '../utils/helpers';

const QUICK_ACTIONS = [
  { id: '1', label: 'تحليل السوق', prompt: 'ما هو تحليلك لسوق العقارات السوري الحالي؟' },
  { id: '2', label: 'أسعار الصرف', prompt: 'ما هي أسعار صرف الدولار اليوم؟' },
  { id: '3', label: 'الشروط الجزائية', prompt: 'ما هي الشروط الجزائية المناسبة لعقد البيع؟' },
  { id: '4', label: 'إجراءات الطابو', prompt: 'ما هي إجراءات تسجيل العقار؟' }
];

export const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    setError(null);

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const assistantMessageId = generateId();
    let accumulatedContent = '';

    try {
      await new Promise<void>((resolve, reject) => {
        streamAI(
          input,
          messages,
          (chunk: string) => {
            accumulatedContent += chunk;
            setMessages(prev => {
              const exists = prev.find(m => m.id === assistantMessageId);
              if (exists) {
                return prev.map(m => 
                  m.id === assistantMessageId 
                    ? { ...m, content: accumulatedContent }
                    : m
                );
              }
              return [...prev, { 
                id: assistantMessageId, 
                role: 'assistant' as const, 
                content: accumulatedContent, 
                timestamp: new Date() 
              }];
            });
          },
          () => {
            setIsLoading(false);
            resolve();
          },
          (errorMessage: string) => {
            setError(errorMessage);
            setIsLoading(false);
            reject(new Error(errorMessage));
          }
        );
      });
    } catch (err) {
      // Error already handled
    }
  };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      {/* Header */}
      <div className="p-4 border-b border-amber-500/20 bg-[#0c0c14]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
            المساعد العقاري الذكي
          </h2>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-3 border-b border-amber-500/10 bg-[#09090b]/50 overflow-x-auto">
        <div className="flex gap-2">
          {QUICK_ACTIONS.map(action => (
            <Button
              key={action.id}
              onClick={() => setInput(action.prompt)}
              variant="outline"
              size="sm"
              className="bg-[#0c0c14] border-amber-500/30 text-amber-400 hover:bg-amber-500/10 whitespace-nowrap"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-4 mt-4 flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-8" style={{ fontFamily: 'Cairo, sans-serif' }}>
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-amber-500/50" />
            <p>ابدأ محادثة جديدة</p>
            <p className="text-sm mt-2">اختر من الإجراءات السريعة أو اكتب سؤالك</p>
          </div>
        )}
        
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex ${message.role === 'user' ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[85%] p-4 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-amber-500/20 border border-amber-500/30 text-white'
                    : 'bg-[#0c0c14] border border-gray-700 text-gray-200'
                }`}
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-end"
          >
            <div className="bg-[#0c0c14] border border-gray-700 p-4 rounded-2xl">
              <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-amber-500/20 bg-[#0c0c14]">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="اكتب سؤالك هنا..."
            className="flex-1 bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 focus:border-amber-400"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-amber-500 hover:bg-amber-600 text-black px-4"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};