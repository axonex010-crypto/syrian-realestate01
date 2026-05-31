import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Calculator, History, CheckCircle, TrendingUp, DollarSign, Banknote } from 'lucide-react';
import { PropertyEvaluation } from '../types';
import { PROVINCES, FINISHING_CLASSES, FLOOR_DIRECTIONS, TITLE_DEEDS, STORAGE_KEYS } from '../utils/constants';
import { calculateValuation, ValuationParams } from '../utils/valuationEngine';
import { generateId, saveToLocalStorage, loadFromLocalStorage, formatDate } from '../utils/helpers';

export const EvaluatorTab: React.FC = () => {
  const [formData, setFormData] = useState({
    province: PROVINCES[0], area: '', squareMeters: '', floorLevel: '',
    direction: FLOOR_DIRECTIONS[0], finishingClass: FINISHING_CLASSES[0], titleDeed: TITLE_DEEDS[0],
    hasSolarSystem: false, hasGarage: false
  });
  const [result, setResult] = useState<ReturnType<typeof calculateValuation> | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<PropertyEvaluation[]>(() => loadFromLocalStorage<PropertyEvaluation>(STORAGE_KEYS.EVALUATIONS));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const handleEvaluate = () => {
    if (!formData.area.trim() || !formData.squareMeters || !formData.floorLevel) { alert('يرجى ملء جميع الحقول المطلوبة'); return; }
    const params: ValuationParams = { ...formData, squareMeters: parseFloat(formData.squareMeters) };
    const valuation = calculateValuation(params);
    setResult(valuation);
    const evaluation: PropertyEvaluation = {
      id: generateId(), ...formData, squareMeters: parseFloat(formData.squareMeters),
      estimatedPriceSYP: valuation.priceSYP, estimatedPriceUSD: valuation.priceUSD, analysis: valuation.analysis, timestamp: new Date()
    };
    const newHistory = [evaluation, ...history];
    setHistory(newHistory);
    saveToLocalStorage(STORAGE_KEYS.EVALUATIONS, newHistory);
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto" dir="rtl">
      <div className="flex items-center justify-between p-4 border-b border-amber-500/20 bg-[#0c0c14] sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>مقيم العقارات</h2>
        </div>
        <Button onClick={() => setShowHistory(!showHistory)} variant="ghost" size="sm" className="text-gray-400 hover:text-amber-400">
          <History className="w-4 h-4 ml-1" />السجل ({history.length})
        </Button>
      </div>
      <AnimatePresence mode="wait">
        {showHistory ? (
          <motion.div key="history" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex-1 p-4 space-y-3">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <History className="w-12 h-12 text-gray-600 mb-4" />
                <p className="text-gray-400" style={{ fontFamily: 'Cairo, sans-serif' }}>لا توجد تقييمات سابقة</p>
              </div>
            ) : (
              history.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 rounded-xl bg-[#0c0c14] border border-amber-500/20">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-amber-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>{item.province} - {item.area}</span>
                    <span className="text-gray-500 text-xs">{formatDate(item.timestamp)}</span>
                  </div>
                  <p className="text-gray-300 text-sm mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>{item.squareMeters} م² | طابق {item.floorLevel} | {item.finishingClass}</p>
                  <div className="pt-2 border-t border-amber-500/10">
                    <p className="text-white font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>{item.estimatedPriceSYP}</p>
                    <p className="text-amber-400 text-sm">{item.estimatedPriceUSD}</p>
                  </div>
                </motion.div>
              ))
            )}
            <Button onClick={() => setShowHistory(false)} className="w-full bg-[#0c0c14] border border-amber-500/20 text-gray-300 hover:text-amber-400">العودة</Button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 p-4 space-y-4">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2" style={{ fontFamily: 'Cairo, sans-serif' }}><TrendingUp className="w-4 h-4" />المعلومات الأساسية</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>المحافظة</Label>
                <select name="province" value={formData.province} onChange={handleInputChange} className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-3 py-2.5 text-white text-sm focus:border-amber-400 focus:outline-none" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>المنطقة/الحي *</Label>
                <Input name="area" value={formData.area} onChange={handleInputChange} placeholder="المزة..." className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>المساحة (م²) *</Label>
                <Input name="squareMeters" type="number" value={formData.squareMeters} onChange={handleInputChange} placeholder="150" className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>الطابق *</Label>
                <Input name="floorLevel" value={formData.floorLevel} onChange={handleInputChange} placeholder="3" className="bg-[#09090b] border-amber-500/20 text-white placeholder-gray-500 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>الاتجاه</Label>
                <select name="direction" value={formData.direction} onChange={handleInputChange} className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-3 py-2.5 text-white text-sm focus:border-amber-400 focus:outline-none" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {FLOOR_DIRECTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>الإنهاء</Label>
                <select name="finishingClass" value={formData.finishingClass} onChange={handleInputChange} className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-3 py-2.5 text-white text-sm focus:border-amber-400 focus:outline-none" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {FINISHING_CLASSES.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-gray-300 text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>الطابو</Label>
              <select name="titleDeed" value={formData.titleDeed} onChange={handleInputChange} className="w-full bg-[#09090b] border border-amber-500/20 rounded-xl px-3 py-2.5 text-white text-sm focus:border-amber-400 focus:outline-none" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {TITLE_DEEDS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#09090b] border border-amber-500/20">
                <input type="checkbox" id="solar" name="hasSolarSystem" checked={formData.hasSolarSystem} onChange={handleInputChange} className="w-4 h-4 accent-amber-400" />
                <Label htmlFor="solar" className="text-gray-300 text-sm cursor-pointer" style={{ fontFamily: 'Cairo, sans-serif' }}>نظام شمسي</Label>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#09090b] border border-amber-500/20">
                <input type="checkbox" id="garage" name="hasGarage" checked={formData.hasGarage} onChange={handleInputChange} className="w-4 h-4 accent-amber-400" />
                <Label htmlFor="garage" className="text-gray-300 text-sm cursor-pointer" style={{ fontFamily: 'Cairo, sans-serif' }}>مرآب</Label>
              </div>
            </div>
            <Button onClick={handleEvaluate} className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <Calculator className="w-5 h-5 ml-2" />تقييم العقار
            </Button>
            {result && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/30">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="w-5 h-5 text-amber-400" />
                  <h4 className="text-amber-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>نتيجة التقييم</h4>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#09090b]">
                    <div className="flex items-center gap-2"><Banknote className="w-4 h-4 text-amber-400" /><span className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>الليرة السورية</span></div>
                    <span className="text-white font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>{result.priceSYP}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#09090b]">
                    <div className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-400" /><span className="text-gray-300 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>الدولار الأمريكي</span></div>
                    <span className="text-green-400 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>{result.priceUSD}</span>
                  </div>
                </div>
                <p className="text-gray-400 text-xs mt-3" style={{ fontFamily: 'Cairo, sans-serif' }}>{result.analysis}</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};