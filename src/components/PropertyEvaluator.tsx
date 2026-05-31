import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Calculator, History, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { PropertyEvaluation } from '../types';
import { callAI } from '../utils/api';
import { generateId, saveToLocalStorage, loadFromLocalStorage, formatDate } from '../utils/helpers';

const PROVINCES = ['دمشق', 'ريف دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية', 'طرطوس', 'السويداء'];
const FLOOR_DIRECTIONS = ['شمالي', 'جنوبي', 'شرقي', 'غربي', 'شمالي شرقي', 'شمالي غربي', 'جنوبي شرقي', 'جنوبي غربي'];
const FINISHING_CLASSES = ['سوبر ديلوكس', 'ديلوكس', 'عادية', 'عظم'];
const TITLE_DEEDS = ['طابو أخضر', 'طابو زراعي', 'حكم محكمة', 'عقد بيع موثق'];

export const PropertyEvaluator: React.FC = () => {
  const [formData, setFormData] = useState({
    province: PROVINCES[0],
    area: '',
    squareMeters: '',
    floorLevel: '',
    direction: FLOOR_DIRECTIONS[0],
    finishingClass: FINISHING_CLASSES[0],
    titleDeed: TITLE_DEEDS[0],
    hasSolarSystem: false,
    hasGarage: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PropertyEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<PropertyEvaluation[]>(() => 
    loadFromLocalStorage<PropertyEvaluation>('property_evaluations')
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleEvaluate = async () => {
    setError(null);
    
    if (!formData.area || !formData.squareMeters || !formData.floorLevel) {
      setError('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setIsLoading(true);

    const prompt = `كمثل خبير عقاري سوري، قم بتقييم هذا العقار:
المحافظة: ${formData.province}
المنطقة: ${formData.area}
المساحة: ${formData.squareMeters} م²
الطابق: ${formData.floorLevel}
الاتجاه: ${formData.direction}
الإنهاء: ${formData.finishingClass}
الطابو: ${formData.titleDeed}
نظام شمسي: ${formData.hasSolarSystem ? 'نعم' : 'لا'}
مرآب: ${formData.hasGarage ? 'نعم' : 'لا'}

أعطني السعر التقديري بالليرة السورية والدولار فقط، بدون شرح إضافي.`;

    try {
      const response = await callAI(prompt);
      
      const sypMatch = response.match(/(\d[\d,]*)\s*(?:ل\.?س|ليرة)/);
      const usdMatch = response.match(/\$?\s*(\d[\d,]*)\s*(?:دولار|\$)/);

      const evaluation: PropertyEvaluation = {
        id: generateId(),
        ...formData,
        squareMeters: parseFloat(formData.squareMeters),
        estimatedPriceSYP: sypMatch ? sypMatch[1] : 'غير متوفر',
        estimatedPriceUSD: usdMatch ? usdMatch[1] : 'غير متوفر',
        timestamp: new Date()
      };

      setResult(evaluation);
      
      const newHistory = [evaluation, ...history];
      setHistory(newHistory);
      saveToLocalStorage('property_evaluations', newHistory);
    } catch (err) {
      setError('حدث خطأ أثناء التقييم. يرجى المحاولة مرة أخرى.');
    }

    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      <div className="p-4 border-b border-amber-500/20 bg-[#0c0c14]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
              مقيم العقارات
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
                لا توجد تقييمات سابقة
              </p>
            ) : (
              history.map((item) => (
                <motion.div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#0c0c14] border border-amber-500/20"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-amber-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {item.province} - {item.area}
                    </span>
                    <span className="text-gray-500 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {item.squareMeters} م² | الطابق {item.floorLevel}
                  </p>
                  <div className="mt-2 pt-2 border-t border-amber-500/10">
                    <p className="text-white font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {item.estimatedPriceSYP} ل.س
                    </p>
                    <p className="text-amber-400 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      ≈ ${item.estimatedPriceUSD}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
            <Button
              onClick={() => setShowHistory(false)}
              className="w-full bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400"
            >
              العودة للتقييم
            </Button>
          </motion.div>
        ) : result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 p-4"
          >
            <div className="bg-[#0c0c14] border border-amber-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="w-6 h-6 text-green-400" />
                <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  تم التقييم بنجاح
                </h3>
              </div>
              
              <div className="space-y-4">
                <div className="bg-[#09090b] rounded-xl p-4">
                  <p className="text-gray-400 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر بالليرة السورية</p>
                  <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {result.estimatedPriceSYP} ل.س
                  </p>
                </div>
                
                <div className="bg-[#09090b] rounded-xl p-4">
                  <p className="text-gray-400 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر بالدولار</p>
                  <p className="text-2xl font-bold text-amber-400" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    ${result.estimatedPriceUSD}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p className="text-gray-400">{result.province} - {result.area}</p>
                  <p className="text-gray-400">{result.squareMeters} م²</p>
                  <p className="text-gray-400">الطابق {result.floorLevel}</p>
                  <p className="text-gray-400">{result.finishingClass}</p>
                </div>
              </div>

              <Button
                onClick={() => setResult(null)}
                className="w-full mt-4 bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500/30"
              >
                تقييم عقار جديد
              </Button>
            </div>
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
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>المحافظة</label>
              <select
                name="province"
                value={formData.province}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>المنطقة/الحي</label>
              <Input
                name="area"
                value={formData.area}
                onChange={handleInputChange}
                placeholder="مثال: المزة"
                className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>المساحة (م²)</label>
                <Input
                  name="squareMeters"
                  type="number"
                  value={formData.squareMeters}
                  onChange={handleInputChange}
                  placeholder="150"
                  className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
              <div className="space-y-2">
                <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>الطابق</label>
                <Input
                  name="floorLevel"
                  value={formData.floorLevel}
                  onChange={handleInputChange}
                  placeholder="3"
                  className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>الاتجاه</label>
                <select
                  name="direction"
                  value={formData.direction}
                  onChange={handleInputChange}
                  className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {FLOOR_DIRECTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>الإنهاء</label>
                <select
                  name="finishingClass"
                  value={formData.finishingClass}
                  onChange={handleInputChange}
                  className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {FINISHING_CLASSES.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع الطابو</label>
              <select
                name="titleDeed"
                value={formData.titleDeed}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:border-amber-400 focus:outline-none"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                {TITLE_DEEDS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="hasSolarSystem"
                  checked={formData.hasSolarSystem}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded bg-[#09090b] border-amber-500/30 text-amber-500 focus:ring-amber-500"
                />
                <span className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>يوجد نظام شمسي</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="hasGarage"
                  checked={formData.hasGarage}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded bg-[#09090b] border-amber-500/30 text-amber-500 focus:ring-amber-500"
                />
                <span className="text-gray-300" style={{ fontFamily: 'Cairo, sans-serif' }}>يوجد مرآب</span>
              </label>
            </div>

            <Button
              onClick={handleEvaluate}
              disabled={isLoading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold py-3"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Calculator className="w-5 h-5 ml-2" />
                  تقييم العقار
                </>
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};