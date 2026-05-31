import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { FileText, Copy, Printer, Check, Loader2, History, AlertCircle } from 'lucide-react';
import { Contract } from '../types';
import { callAI } from '../utils/api';
import { generateId, saveToLocalStorage, loadFromLocalStorage, formatDate, copyToClipboard, printContent } from '../utils/helpers';

const CONTRACT_TYPES = [
  { id: 'sale', label: 'عقد بيع قطعي' },
  { id: 'rent', label: 'عقد إيجار سكني' }
];

export const ContractGenerator: React.FC = () => {
  const [formData, setFormData] = useState({
    contractType: 'sale',
    firstParty: '',
    secondParty: '',
    propertyDetails: '',
    price: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Contract | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<Contract[]>(() => 
    loadFromLocalStorage<Contract>('contracts')
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    setError(null);
    
    if (!formData.firstParty || !formData.secondParty || !formData.propertyDetails || !formData.price) {
      setError('يرجى ملء جميع الحقول');
      return;
    }

    setIsLoading(true);

    const contractTypeText = formData.contractType === 'sale' ? 'عقد بيع قطعي' : 'عقد إيجار سكني';
    
    const prompt = `اكتب ${contractTypeText} سوري قانوني كامل ومفصل باللغة العربية يتضمن:

الطرف الأول (البائع/المؤجر): ${formData.firstParty}
الطرف الثاني (المشتري/المستأجر): ${formData.secondParty}
تفاصيل العقار: ${formData.propertyDetails}
الثمن/الأجرة: ${formData.price}

يجب أن يتضمن العقد:
- مقدمة العقد
- تعريف الأطراف
- وصف العقار بالتفصيل
- الثمن وشروط الدفع
- الضمانات والالتزامات
- الشروط الجزائية
- أحكام عامة
- خاتمة العقد

اكتب العقد بشكل قانوني رسمي بدون أي ملاحظات إضافية.`;

    try {
      const response = await callAI(prompt);
      
      const contract: Contract = {
        id: generateId(),
        contractType: formData.contractType as 'sale' | 'rent',
        firstParty: formData.firstParty,
        secondParty: formData.secondParty,
        propertyDetails: formData.propertyDetails,
        price: formData.price,
        content: response,
        timestamp: new Date()
      };

      setResult(contract);
      
      const newHistory = [contract, ...history];
      setHistory(newHistory);
      saveToLocalStorage('contracts', newHistory);
    } catch (err) {
      setError('حدث خطأ أثناء إنشاء العقد');
    }

    setIsLoading(false);
  };

  const handleCopy = async () => {
    if (!result) return;
    const success = await copyToClipboard(result.content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    if (!result) return;
    printContent(result.content, result.contractType === 'sale' ? 'عقد بيع قطعي' : 'عقد إيجار سكني');
  };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      <div className="p-4 border-b border-amber-500/20 bg-[#0c0c14]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
              منشئ العقود
            </h2>
          </div>
          <Button
            onClick={() => setShowHistory(!showHistory)}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-amber-400"
          >
            <History className="w-4 h-4 ml-1" />
            السجل
          </Button>
        </div>
      </div>

      {error && (
        <div className="mx-4 mt-4 flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {showHistory ? (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 p-4 space-y-3 overflow-y-auto"
          >
            {history.length === 0 ? (
              <p className="text-gray-400 text-center py-8" style={{ fontFamily: 'Cairo, sans-serif' }}>
                لا توجد عقود سابقة
              </p>
            ) : (
              history.map((item) => (
                <motion.div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#0c0c14] border border-amber-500/20 cursor-pointer hover:border-amber-500/40"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => {
                    setResult(item);
                    setShowHistory(false);
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-amber-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {item.contractType === 'sale' ? 'عقد بيع' : 'عقد إيجار'}
                    </span>
                    <span className="text-gray-500 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {item.firstParty} ← {item.secondParty}
                  </p>
                </motion.div>
              ))
            )}
            <Button
              onClick={() => setShowHistory(false)}
              className="w-full bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
            >
              العودة لإنشاء عقد
            </Button>
          </motion.div>
        ) : result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col p-4 overflow-hidden"
          >
            <div className="flex gap-2 mb-4">
              <Button
                onClick={handleCopy}
                className="flex-1 bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500/30"
              >
                {copied ? <Check className="w-4 h-4 ml-2" /> : <Copy className="w-4 h-4 ml-2" />}
                {copied ? 'تم النسخ' : 'نسخ العقد'}
              </Button>
              <Button
                onClick={handlePrint}
                className="flex-1 bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
              >
                <Printer className="w-4 h-4 ml-2" />
                طباعة PDF
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#fffef5] rounded-xl p-6 border-4 border-amber-200 shadow-lg">
              <div className="text-center mb-6 pb-4 border-b-2 border-amber-400">
                <h3 className="text-xl font-bold text-amber-600" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {result.contractType === 'sale' ? 'عقد بيع قطعي' : 'عقد إيجار سكني'}
                </h3>
                <p className="text-gray-500 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  تاريخ الإنشاء: {formatDate(result.timestamp)}
                </p>
              </div>
              <div className="text-gray-800 whitespace-pre-wrap leading-relaxed" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {result.content}
              </div>
            </div>

            <Button
              onClick={() => setResult(null)}
              className="w-full mt-4 bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
            >
              إنشاء عقد جديد
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 p-4 space-y-4 overflow-y-auto"
          >
            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع العقد</label>
              <select
                name="contractType"
                value={formData.contractType}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                {CONTRACT_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {formData.contractType === 'sale' ? 'الطرف الأول (البائع)' : 'الطرف الأول (المؤجر)'}
              </label>
              <Input
                name="firstParty"
                value={formData.firstParty}
                onChange={handleInputChange}
                placeholder="الاسم الكامل ورقم الهوية"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {formData.contractType === 'sale' ? 'الطرف الثاني (المشتري)' : 'الطرف الثاني (المستأجر)'}
              </label>
              <Input
                name="secondParty"
                value={formData.secondParty}
                onChange={handleInputChange}
                placeholder="الاسم الكامل ورقم الهوية"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>تفاصيل العقار</label>
              <textarea
                name="propertyDetails"
                value={formData.propertyDetails}
                onChange={handleInputChange}
                placeholder="الموقع، المساحة، الطابق، المواصفات..."
                rows={3}
                className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-amber-400 focus:outline-none resize-none"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {formData.contractType === 'sale' ? 'ثمن البيع' : 'الأجرة الشهرية'}
              </label>
              <Input
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="المبلغ بالليرة السورية"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold py-3"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <FileText className="w-5 h-5 ml-2" />
                  إنشاء العقد
                </>
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};