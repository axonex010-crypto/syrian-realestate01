import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { FileText, History, Copy, Printer, CheckCircle } from 'lucide-react';
import { Contract } from '../types';
import { CONTRACT_TYPES, STORAGE_KEYS } from '../utils/constants';
import { generateId, saveToLocalStorage, loadFromLocalStorage, formatDate } from '../utils/helpers';

export const ContractsTab: React.FC = () => {
  const [formData, setFormData] = useState({
    contractType: CONTRACT_TYPES[0],
    firstParty: '',
    secondParty: '',
    propertyDetails: '',
    price: ''
  });
  const [generatedContract, setGeneratedContract] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Contract[]>(() => 
    loadFromLocalStorage<Contract>(STORAGE_KEYS.CONTRACTS)
  );
  const contractRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const generateContract = () => {
    if (!formData.firstParty || !formData.secondParty || !formData.propertyDetails || !formData.price) {
      alert('يرجى ملء جميع الحقول');
      return;
    }

    const today = new Date().toLocaleDateString('ar-SY', { year: 'numeric', month: 'long', day: 'numeric' });
    
    const contractText = `
═══════════════════════════════════════════════════════════════
                    عقد ${formData.contractType}
═══════════════════════════════════════════════════════════════

تم تحرير هذا العقد في يوم ${today}

═══════════════════════════════════════════════════════════════
                          الطرف الأول
═══════════════════════════════════════════════════════════════

الاسم: ${formData.firstParty}
الصفة: المالك / البائع

═══════════════════════════════════════════════════════════════
                          الطرف الثاني
═══════════════════════════════════════════════════════════════

الاسم: ${formData.secondParty}
الصفة: المشتري / المستأجر

═══════════════════════════════════════════════════════════════
                      تفاصيل العقار
═══════════════════════════════════════════════════════════════

${formData.propertyDetails}

═══════════════════════════════════════════════════════════════
                       السعر المحدد
═══════════════════════════════════════════════════════════════

المبلغ: ${formData.price}

═══════════════════════════════════════════════════════════════
                          البنود القانونية
═══════════════════════════════════════════════════════════════

1. يقر الطرف الأول بأنه المالك الشرعي للعقار المذكور أعلاه.
2. يقر الطرف الأول بأن العقار خالٍ من أي حقوق عينية أو شخصية لغيره.
3. تم الاتفاق على السعر المذكور وتم السداد بالكامل.
4. يلتزم الطرف الأول بتسليم العقار للطرف الثاني بحالة جيدة.
5. يتحمل الطرف الأول كافة المسؤوليات القانونية المتعلقة بالعقار.
6. تم تحرير هذا العقد من نسختين، نسخة لكل طرف.

═══════════════════════════════════════════════════════════════
                          التوقيعات
═══════════════════════════════════════════════════════════════

الطرف الأول: _______________________

الطرف الثاني: _______________________

الشاهد الأول: _______________________

الشاهد الثاني: _______________________

═══════════════════════════════════════════════════════════════
    `;

    setGeneratedContract(contractText);

    const contract: Contract = {
      id: generateId(),
      ...formData,
      content: contractText,
      timestamp: new Date()
    };

    const newHistory = [contract, ...history];
    setHistory(newHistory);
    saveToLocalStorage(STORAGE_KEYS.CONTRACTS, newHistory);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedContract);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('فشل النسخ');
    }
  };

  const printContract = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html dir="rtl">
          <head>
            <title>عقد ${formData.contractType}</title>
            <style>
              body { font-family: 'Cairo', Arial, sans-serif; padding: 40px; direction: rtl; }
              pre { white-space: pre-wrap; font-family: monospace; }
            </style>
          </head>
          <body>
            <pre>${generatedContract}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto" dir="rtl">
      <div className="flex items-center justify-between p-4 border-b border-amber-500/20 bg-[#0c0c14] sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
            منشئ العقود القانونية
          </h2>
        </div>
        <Button
          onClick={() => setShowHistory(!showHistory)}
          variant="ghost"
          size="sm"
          className="text-gray-400 hover:text-amber-400"
        >
          <History className="w-4 h-4 ml-1" />
          السجل ({history.length})
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {showHistory ? (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 p-4 space-y-3"
          >
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <History className="w-12 h-12 text-gray-600 mb-4" />
                <p className="text-gray-400" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  لا توجد عقود سابقة
                </p>
              </div>
            ) : (
              history.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-xl bg-[#0c0c14] border border-amber-500/20"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-amber-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {item.contractType}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {item.firstParty} ← {item.secondParty}
                  </p>
                  <p className="text-gray-400 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    السعر: {item.price}
                  </p>
                </motion.div>
              ))
            )}
            <Button
              onClick={() => setShowHistory(false)}
              className="w-full bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
            >
              العودة للنموذج
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 p-4 space-y-4"
          >
            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع العقد</Label>
              <select
                name="contractType"
                value={formData.contractType}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                {CONTRACT_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>الطرف الأول (البائع/المؤجر) *</Label>
              <Input
                name="firstParty"
                value={formData.firstParty}
                onChange={handleInputChange}
                placeholder="الاسم الكامل"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>الطرف الثاني (المشتري/المستأجر) *</Label>
              <Input
                name="secondParty"
                value={formData.secondParty}
                onChange={handleInputChange}
                placeholder="الاسم الكامل"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>تفاصيل العقار *</Label>
              <textarea
                name="propertyDetails"
                value={formData.propertyDetails}
                onChange={handleInputChange}
                placeholder="العنوان، المساحة، الطابق، المواصفات..."
                rows={3}
                className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-amber-400 focus:outline-none resize-none"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر *</Label>
              <Input
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="مثال: 500,000,000 ل.س"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <Button
              onClick={generateContract}
              className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              <FileText className="w-5 h-5 ml-2" />
              إنشاء العقد
            </Button>

            {generatedContract && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-amber-400" />
                  <h4 className="text-amber-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    تم إنشاء العقد بنجاح
                  </h4>
                </div>

                <div
                  ref={contractRef}
                  className="p-4 rounded-xl bg-[#09090b] border border-amber-500/20 max-h-64 overflow-y-auto"
                >
                  <pre
                    className="text-gray-300 text-xs whitespace-pre-wrap font-mono"
                    style={{ fontFamily: 'monospace' }}
                  >
                    {generatedContract}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={copyToClipboard}
                    className="bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="w-4 h-4 ml-1" />
                        تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 ml-1" />
                        نسخ العقد
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={printContract}
                    className="bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
                  >
                    <Printer className="w-4 h-4 ml-1" />
                    طباعة/PDF
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};