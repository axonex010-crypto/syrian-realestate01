import { PROVINCES, FINISHING_CLASSES, TITLE_DEEDS } from './constants';

// سعر صرف واقعي (كانون الثاني 2025)
const EXCHANGE_RATE = 14200;

// قاعدة بيانات الأسعار الواقعية حسب المحافظة والمنطقة (للمتر المربع)
const MARKET_PRICES: Record<string, { 
  minPriceSqm: number; 
  maxPriceSqm: number; 
  avgPriceSqm: number;
  demandLevel: string;
  description: string;
}> = {
  'دمشق': { 
    minPriceSqm: 2800000, 
    maxPriceSqm: 5500000, 
    avgPriceSqm: 4000000,
    demandLevel: 'عالية جداً',
    description: 'العاصمة - أعلى الأسعار بالسوق السوري'
  },
  'ريف دمشق': { 
    minPriceSqm: 1800000, 
    maxPriceSqm: 3200000, 
    avgPriceSqm: 2500000,
    demandLevel: 'عالية',
    description: 'المناطق المحيطة بدمشق - أسعار معتدلة'
  },
  'حلب': { 
    minPriceSqm: 1200000, 
    maxPriceSqm: 2200000, 
    avgPriceSqm: 1700000,
    demandLevel: 'متوسطة',
    description: 'العاصمة الاقتصادية - أسعار معقولة'
  },
  'حمص': { 
    minPriceSqm: 1000000, 
    maxPriceSqm: 1800000, 
    avgPriceSqm: 1400000,
    demandLevel: 'متوسطة',
    description: 'موقع استراتيجي - أسعار متوسطة'
  },
  'حماة': { 
    minPriceSqm: 900000, 
    maxPriceSqm: 1500000, 
    avgPriceSqm: 1200000,
    demandLevel: 'متوسطة',
    description: 'أسعار معتدلة - طلب متوسط'
  },
  'اللاذقية': { 
    minPriceSqm: 2000000, 
    maxPriceSqm: 4000000, 
    avgPriceSqm: 3000000,
    demandLevel: 'عالية',
    description: 'منطقة سياحية ساحلية - أسعار مرتفعة'
  },
  'طرطوس': { 
    minPriceSqm: 1600000, 
    maxPriceSqm: 2800000, 
    avgPriceSqm: 2200000,
    demandLevel: 'متوسطة',
    description: 'ساحل البحر المتوسط - طلب نشيط'
  },
  'السويداء': { 
    minPriceSqm: 800000, 
    maxPriceSqm: 1300000, 
    avgPriceSqm: 1050000,
    demandLevel: 'منخفضة',
    description: 'أسعار منخفضة - طلب محدود'
  }
};

// معاملات التقييم الدقيقة
const FINISHING_MULTIPLIERS: Record<string, number> = {
  'سوبر ديلوكس': 1.45,
  'ديلوكس': 1.25,
  'عادية': 1.05,
  'عظم': 0.70
};

const TITLE_DEED_MULTIPLIERS: Record<string, number> = {
  'أخضر قطاع أول': 1.00,
  'أخضر قطاع ثاني': 0.92,
  'أخضر قطاع ثالث': 0.88,
  'أصفر': 0.75,
  'زرقاء': 0.65,
  'عقد بيع مسجل': 0.95
};

const DIRECTION_MULTIPLIERS: Record<string, number> = {
  'شمالي': 1.12,
  'جنوبي': 0.92,
  'شرقي': 1.02,
  'غربي': 1.08,
  'شمالي شرقي': 1.10,
  'شمالي غربي': 1.15,
  'جنوبي شرقي': 0.95,
  'جنوبي غربي': 0.93
};

// معاملات نوع العقار
const PROPERTY_TYPE_MULTIPLIERS: Record<string, number> = {
  'شقة سكنية': 1.00,
  'فيلا': 1.80,
  'محل تجاري': 1.50,
  'مكتب': 1.20,
  'مخزن': 0.65,
  'أرض فارغة': 0.45,
  'مزرعة': 0.55,
  'بناء قديم': 0.50
};

// معاملات حالة العقار
const PROPERTY_CONDITION_MULTIPLIERS: Record<string, number> = {
  'ممتاز': 1.15,
  'جيد جداً': 1.05,
  'جيد': 1.00,
  'مقبول': 0.85,
  'يحتاج ترميم': 0.70,
  'متهالك': 0.50
};

// معاملات عمر البناء
const BUILDING_AGE_MULTIPLIERS: Record<string, number> = {
  'جديد (أقل من 5 سنين)': 1.15,
  'حديث (5-10 سنين)': 1.05,
  'متوسط (10-20 سنة)': 0.95,
  'قديم (20-30 سنة)': 0.85,
  'قديم جداً (أكثر من 30 سنة)': 0.75
};

// معاملات عدد الغرف
const ROOMS_MULTIPLIERS: Record<string, number> = {
  '1': 0.75,
  '2': 0.90,
  '3': 1.00,
  '4': 1.10,
  '5': 1.18,
  '6+': 1.25
};

// معاملات عدد الحمامات
const BATHROOMS_MULTIPLIERS: Record<string, number> = {
  '1': 0.95,
  '2': 1.05,
  '3': 1.12,
  '4+': 1.18
};

// معاملات وجود المصعد
const ELEVATOR_MULTIPLIERS: Record<string, number> = {
  'يوجد مصعد حديث': 1.12,
  'يوجد مصعد قديم': 1.05,
  'لا يوجد مصعد': 0.92
};

// معاملات موقف السيارات
const PARKING_MULTIPLIERS: Record<string, number> = {
  'مرآب خاص مغلق': 1.18,
  'مواقف مفتوحة': 1.08,
  'موقف عام قريب': 1.02,
  'لا يوجد': 0.90
};

// معاملات الواجهة
const FACADE_MULTIPLIERS: Record<string, number> = {
  'واجهة شارع رئيسي': 1.25,
  'واجهة شارع فرعي': 1.10,
  'داخل الحي': 1.00,
  'زقاق': 0.85
};

// معاملات الخدمات المحيطة
const NEARBY_SERVICES_VALUE: Record<string, number> = {
  'مدرسة قريبة': 5000000,
  'جامعة قريبة': 8000000,
  'مستشفى قريب': 6000000,
  'سوق تجاري': 4000000,
  'مصرف قريب': 3000000,
  'حديقة عامة': 2000000,
  'مسجد قريب': 1500000,
  'مواصلات متوفرة': 4000000
};

// تنسيق السعر بالنمط السوري (مبسط - بدون تحويل لكلمات)
const formatSyrianPrice = (price: number): { number: string; words: string; usd: string } => {
  const safePrice = Math.max(0, Math.round(price));
  
  let numberFormatted = '';
  
  if (safePrice >= 1000000000) {
    const inBillions = safePrice / 1000000000;
    numberFormatted = `${inBillions.toFixed(2).replace(/\.?0+$/, '')} ليار ل.س`;
  } else if (safePrice >= 1000000) {
    const inMillions = safePrice / 1000000;
    numberFormatted = `${inMillions.toFixed(2).replace(/\.?0+$/, '')} مليون ل.س`;
  } else if (safePrice >= 1000) {
    const inThousands = safePrice / 1000;
    numberFormatted = `${inThousands.toFixed(0)} ألف ل.س`;
  } else {
    numberFormatted = `${safePrice.toLocaleString('ar-SA')} ل.س`;
  }
  
  const usdPrice = Math.round(safePrice / EXCHANGE_RATE);
  const usdFormatted = `$${usdPrice.toLocaleString('en-US')}`;
  
  return {
    number: numberFormatted,
    words: numberFormatted,
    usd: usdFormatted
  };
};

// واجهة معاملات التقييم الموسعة
interface ValuationParams {
  province: string;
  area: string;
  squareMeters: number;
  floorLevel: string;
  direction: string;
  finishingClass: string;
  titleDeed: string;
  hasSolarSystem: boolean;
  hasGarage: boolean;
  propertyType?: string;
  propertyCondition?: string;
  buildingAge?: string;
  roomsCount?: string;
  bathroomsCount?: string;
  elevatorStatus?: string;
  parkingType?: string;
  facadeType?: string;
  hasBalcony?: boolean;
  hasBasement?: boolean;
  hasTerrace?: boolean;
  hasPool?: boolean;
  hasGarden?: boolean;
  hasCentralHeating?: boolean;
  hasAirConditioning?: boolean;
  hasSecuritySystem?: boolean;
  hasIntercom?: boolean;
  hasWaterTank?: boolean;
  hasWell?: boolean;
  nearbyServices?: string[];
  additionalNotes?: string;
}

// حساب التقييم العقاري الدقيق والموسع
export const calculatePropertyValuation = (params: ValuationParams): { 
  priceSYP: string; 
  priceUSD: string; 
  analysis: string; 
  detailedPrice: { min: string; max: string; avg: string };
  breakdown: { factor: string; impact: string; value: number }[];
} => {
  const {
    province,
    area,
    squareMeters,
    floorLevel,
    direction,
    finishingClass,
    titleDeed,
    hasSolarSystem,
    hasGarage,
    propertyType = 'شقة سكنية',
    propertyCondition = 'جيد',
    buildingAge = 'متوسط (10-20 سنة)',
    roomsCount = '3',
    bathroomsCount = '2',
    elevatorStatus = 'لا يوجد مصعد',
    parkingType = 'لا يوجد',
    facadeType = 'داخل الحي',
    hasBalcony = false,
    hasBasement = false,
    hasTerrace = false,
    hasPool = false,
    hasGarden = false,
    hasCentralHeating = false,
    hasAirConditioning = false,
    hasSecuritySystem = false,
    hasIntercom = false,
    hasWaterTank = false,
    hasWell = false,
    nearbyServices = [],
    additionalNotes = ''
  } = params;

  const marketData = MARKET_PRICES[province] || MARKET_PRICES['دمشق'];
  const breakdown: { factor: string; impact: string; value: number }[] = [];
  
  // حساب السعر الأساسي
  const basePriceAvg = squareMeters * marketData.avgPriceSqm;
  breakdown.push({ factor: 'السعر الأساسي', impact: `${squareMeters} م² × ${formatSyrianPrice(marketData.avgPriceSqm).number}`, value: basePriceAvg });
  
  // تطبيق معاملات التقييم
  const finishingMult = FINISHING_MULTIPLIERS[finishingClass] || 1.0;
  const finishingImpact = Math.round(basePriceAvg * (finishingMult - 1));
  breakdown.push({ factor: 'جودة الإنهاء', impact: `${finishingClass} (${Math.round(finishingMult * 100)}%)`, value: finishingImpact });
  
  const titleDeedMult = TITLE_DEED_MULTIPLIERS[titleDeed] || 0.9;
  const titleDeedImpact = Math.round(basePriceAvg * (titleDeedMult - 1));
  breakdown.push({ factor: 'نوع الطابو', impact: `${titleDeed} (${Math.round(titleDeedMult * 100)}%)`, value: titleDeedImpact });
  
  const directionMult = DIRECTION_MULTIPLIERS[direction] || 1.0;
  const directionImpact = Math.round(basePriceAvg * (directionMult - 1));
  breakdown.push({ factor: 'الاتجاه', impact: `${direction} (${Math.round(directionMult * 100)}%)`, value: directionImpact });
  
  // معامل نوع العقار
  const propertyTypeMult = PROPERTY_TYPE_MULTIPLIERS[propertyType] || 1.0;
  const propertyTypeImpact = Math.round(basePriceAvg * (propertyTypeMult - 1));
  breakdown.push({ factor: 'نوع العقار', impact: `${propertyType} (${Math.round(propertyTypeMult * 100)}%)`, value: propertyTypeImpact });
  
  // معامل حالة العقار
  const conditionMult = PROPERTY_CONDITION_MULTIPLIERS[propertyCondition] || 1.0;
  const conditionImpact = Math.round(basePriceAvg * (conditionMult - 1));
  breakdown.push({ factor: 'حالة العقار', impact: `${propertyCondition} (${Math.round(conditionMult * 100)}%)`, value: conditionImpact });
  
  // معامل عمر البناء
  const ageMult = BUILDING_AGE_MULTIPLIERS[buildingAge] || 0.95;
  const ageImpact = Math.round(basePriceAvg * (ageMult - 1));
  breakdown.push({ factor: 'عمر البناء', impact: `${buildingAge} (${Math.round(ageMult * 100)}%)`, value: ageImpact });
  
  // معامل عدد الغرف
  const roomsMult = ROOMS_MULTIPLIERS[roomsCount] || 1.0;
  const roomsImpact = Math.round(basePriceAvg * (roomsMult - 1));
  breakdown.push({ factor: 'عدد الغرف', impact: `${roomsCount} غرف (${Math.round(roomsMult * 100)}%)`, value: roomsImpact });
  
  // معامل عدد الحمامات
  const bathroomsMult = BATHROOMS_MULTIPLIERS[bathroomsCount] || 1.0;
  const bathroomsImpact = Math.round(basePriceAvg * (bathroomsMult - 1));
  breakdown.push({ factor: 'عدد الحمامات', impact: `${bathroomsCount} حمام (${Math.round(bathroomsMult * 100)}%)`, value: bathroomsImpact });
  
  // معامل المصعد
  const elevatorMult = ELEVATOR_MULTIPLIERS[elevatorStatus] || 0.92;
  const elevatorImpact = Math.round(basePriceAvg * (elevatorMult - 1));
  breakdown.push({ factor: 'المصعد', impact: `${elevatorStatus} (${Math.round(elevatorMult * 100)}%)`, value: elevatorImpact });
  
  // معامل موقف السيارات
  const parkingMult = PARKING_MULTIPLIERS[parkingType] || 0.90;
  const parkingImpact = Math.round(basePriceAvg * (parkingMult - 1));
  breakdown.push({ factor: 'موقف السيارات', impact: `${parkingType} (${Math.round(parkingMult * 100)}%)`, value: parkingImpact });
  
  // معامل الواجهة
  const facadeMult = FACADE_MULTIPLIERS[facadeType] || 1.0;
  const facadeImpact = Math.round(basePriceAvg * (facadeMult - 1));
  breakdown.push({ factor: 'الواجهة', impact: `${facadeType} (${Math.round(facadeMult * 100)}%)`, value: facadeImpact });
  
  // معامل الطابق
  const floor = parseInt(floorLevel) || 1;
  let floorMult = 1.0;
  if (floor === 1) floorMult = 1.08;
  else if (floor === 2) floorMult = 1.05;
  else if (floor === 3) floorMult = 1.0;
  else if (floor === 4) floorMult = 0.98;
  else if (floor === 5) floorMult = 0.95;
  else if (floor >= 6) floorMult = 0.92;
  const floorImpact = Math.round(basePriceAvg * (floorMult - 1));
  breakdown.push({ factor: 'الطابق', impact: `الطابق ${floor} (${Math.round(floorMult * 100)}%)`, value: floorImpact });
  
  // حساب السعر الوسطي بعد المعاملات الأساسية
  let finalPrice = basePriceAvg + finishingImpact + titleDeedImpact + directionImpact + 
                   propertyTypeImpact + conditionImpact + ageImpact + roomsImpact + 
                   bathroomsImpact + elevatorImpact + parkingImpact + facadeImpact + floorImpact;
  
  // إضافات المرافق الثابتة
  const additions: { name: string; value: number }[] = [];
  
  if (hasSolarSystem) {
    additions.push({ name: 'نظام طاقة شمسية', value: 18000000 });
  }
  if (hasGarage) {
    additions.push({ name: 'مرآب سيارات', value: 30000000 });
  }
  if (hasBalcony) {
    additions.push({ name: 'شرفة', value: 5000000 });
  }
  if (hasBasement) {
    additions.push({ name: 'قبو', value: 25000000 });
  }
  if (hasTerrace) {
    additions.push({ name: 'تراس', value: 8000000 });
  }
  if (hasPool) {
    additions.push({ name: 'مسبح', value: 50000000 });
  }
  if (hasGarden) {
    additions.push({ name: 'حديقة', value: 35000000 });
  }
  if (hasCentralHeating) {
    additions.push({ name: 'تدفئة مركزية', value: 22000000 });
  }
  if (hasAirConditioning) {
    additions.push({ name: 'تكييف', value: 15000000 });
  }
  if (hasSecuritySystem) {
    additions.push({ name: 'نظام أمان', value: 8000000 });
  }
  if (hasIntercom) {
    additions.push({ name: 'انترفون', value: 2000000 });
  }
  if (hasWaterTank) {
    additions.push({ name: 'خزان مياه', value: 3000000 });
  }
  if (hasWell) {
    additions.push({ name: 'بئر مياه', value: 15000000 });
  }
  
  additions.forEach(a => {
    breakdown.push({ factor: a.name, impact: 'إضافة قيمة', value: a.value });
    finalPrice += a.value;
  });
  
  // إضافات الخدمات المحيطة
  let servicesValue = 0;
  nearbyServices.forEach(service => {
    const value = NEARBY_SERVICES_VALUE[service] || 0;
    if (value > 0) {
      servicesValue += value;
      breakdown.push({ factor: `خدمة قريبة: ${service}`, impact: 'قيمة إضافية', value: value });
    }
  });
  finalPrice += servicesValue;
  
  // حساب نطاق السعر (±15%)
  const minPrice = Math.round(finalPrice * 0.85);
  const maxPrice = Math.round(finalPrice * 1.15);
  const avgPrice = Math.round(finalPrice);
  
  // تنسيق الأسعار
  const minFormatted = formatSyrianPrice(minPrice);
  const maxFormatted = formatSyrianPrice(maxPrice);
  const avgFormatted = formatSyrianPrice(avgPrice);
  
  // توليد التقرير التفصيلي
  const analysis = generateDetailedReport({
    province,
    area,
    squareMeters,
    floorLevel,
    direction,
    finishingClass,
    titleDeed,
    hasSolarSystem,
    hasGarage,
    propertyType,
    propertyCondition,
    buildingAge,
    roomsCount,
    bathroomsCount,
    elevatorStatus,
    parkingType,
    facadeType,
    hasBalcony,
    hasBasement,
    hasTerrace,
    hasPool,
    hasGarden,
    hasCentralHeating,
    hasAirConditioning,
    hasSecuritySystem,
    hasIntercom,
    hasWaterTank,
    hasWell,
    nearbyServices,
    additionalNotes,
    marketData,
    minFormatted,
    maxFormatted,
    avgFormatted,
    breakdown
  });

  return {
    priceSYP: avgFormatted.number,
    priceUSD: avgFormatted.usd,
    analysis,
    detailedPrice: {
      min: minFormatted.number,
      max: maxFormatted.number,
      avg: avgFormatted.number
    },
    breakdown
  };
};

// توليد التقرير التفصيلي
const generateDetailedReport = (params: any): string => {
  const {
    province,
    area,
    squareMeters,
    floorLevel,
    direction,
    finishingClass,
    titleDeed,
    hasSolarSystem,
    hasGarage,
    propertyType,
    propertyCondition,
    buildingAge,
    roomsCount,
    bathroomsCount,
    elevatorStatus,
    parkingType,
    facadeType,
    hasBalcony,
    hasBasement,
    hasTerrace,
    hasPool,
    hasGarden,
    hasCentralHeating,
    hasAirConditioning,
    hasSecuritySystem,
    hasIntercom,
    hasWaterTank,
    hasWell,
    nearbyServices,
    additionalNotes,
    marketData,
    minFormatted,
    maxFormatted,
    avgFormatted,
    breakdown
  } = params;

  const today = new Date();
  const dateStr = today.toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' });

  // بناء قائمة المرافق
  const facilities: string[] = [];
  if (hasSolarSystem) facilities.push('☀️ نظام طاقة شمسية');
  if (hasGarage) facilities.push('🚗 مرآب سيارات');
  if (hasBalcony) facilities.push('🏠 شرفة');
  if (hasBasement) facilities.push('🏚️ قبو');
  if (hasTerrace) facilities.push('🌅 تراس');
  if (hasPool) facilities.push('🏊 مسبح');
  if (hasGarden) facilities.push('🌳 حديقة');
  if (hasCentralHeating) facilities.push('🔥 تدفئة مركزية');
  if (hasAirConditioning) facilities.push('❄️ تكييف');
  if (hasSecuritySystem) facilities.push('🔒 نظام أمان');
  if (hasIntercom) facilities.push('📞 انترفون');
  if (hasWaterTank) facilities.push('💧 خزان مياه');
  if (hasWell) facilities.push('🌊 بئر مياه');

  // بناء قائمة الخدمات القريبة
  const services: string[] = nearbyServices.map((s: string) => {
    const icons: Record<string, string> = {
      'مدرسة قريبة': '🏫',
      'جامعة قريبة': '🎓',
      'مستشفى قريب': '🏥',
      'سوق تجاري': '🛒',
      'مصرف قريب': '🏦',
      'حديقة عامة': '🌿',
      'مسجد قريب': '🕌',
      'مواصلات متوفرة': '🚌'
    };
    return `${icons[s] || '📍'} ${s}`;
  });

  // بناء جدول التفصيل المالي
  const breakdownLines = breakdown.map((b: any) => 
    `• ${b.factor.padEnd(20)} ${b.impact.padEnd(30)} ${formatSyrianPrice(b.value).number}`
  ).join('\n');

  // توليد ملاحظات الخبير
  const expertNotes = generateExpertNotes(params);

  return `
╔══════════════════════════════════════════════════════════════════════════════╗
║                     تقرير التقييم العقاري الاحترافي                          ║
║                        Syrian Property Valuation Report                       ║
╚══════════════════════════════════════════════════════════════════════════════╝

📅 تاريخ التقييم: ${dateStr}
🔢 رقم التقرير: EVL-${Date.now().toString().slice(-8)}

═══════════════════════════════════════════════════════════════════════════════
                              📍 الموقع الجغرافي
═══════════════════════════════════════════════════════════════════════════════

المحافظة:          ${province}
المنطقة/الحي:      ${area}
مستوى الطلب:       ${marketData.demandLevel}
الوصف:             ${marketData.description}

═══════════════════════════════════════════════════════════════════════════════
                              📐 مواصفات العقار
═══════════════════════════════════════════════════════════════════════════════

نوع العقار:        ${propertyType}
المساحة الكلية:    ${squareMeters} متر مربع
الطابق:            ${floorLevel}
الاتجاه:           ${direction}
الواجهة:           ${facadeType}

───────────────────────────────────────────────────────────────────────────────
                              🏠 التفاصيل الداخلية
───────────────────────────────────────────────────────────────────────────────

عدد الغرف:         ${roomsCount}
عدد الحمامات:      ${bathroomsCount}
جودة الإنهاء:      ${finishingClass}
حالة العقار:       ${propertyCondition}
عمر البناء:        ${buildingAge}

═══════════════════════════════════════════════════════════════════════════════
                              📜 الوضع القانوني
═══════════════════════════════════════════════════════════════════════════════

نوع الطابو:       ${titleDeed}
الوضع القانوني:   ${titleDeed.includes('أخضر') ? 'سليم - قابل للتسجيل' : titleDeed.includes('أصفر') ? 'يحتاج تحقق' : 'يحتاج إجراءات'}

═══════════════════════════════════════════════════════════════════════════════
                              🏗️ مرافق البناء
═══════════════════════════════════════════════════════════════════════════════

المصعد:            ${elevatorStatus}
موقف السيارات:     ${parkingType}

═══════════════════════════════════════════════════════════════════════════════
                              ⚡ المرافق الإضافية
═══════════════════════════════════════════════════════════════════════════════

${facilities.length > 0 ? facilities.map((f, i) => `${i + 1}. ${f}`).join('\n') : 'لا توجد مرافق إضافية'}

═══════════════════════════════════════════════════════════════════════════════
                              🏙️ الخدمات المحيطة
═══════════════════════════════════════════════════════════════════════════════

${services.length > 0 ? services.map((s, i) => `${i + 1}. ${s}`).join('\n') : 'لا توجد خدمات محيطة محددة'}

═══════════════════════════════════════════════════════════════════════════════
                              📊 تفاصيل التقييم المالي
═══════════════════════════════════════════════════════════════════════════════

${breakdownLines}

───────────────────────────────────────────────────────────────────────────────

💰 التقييم المالي النهائي
───────────────────────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────────────────────┐
│  📉 السعر الأدنى:  ${minFormatted.number.padEnd(30)}│
│                   ≈ ${minFormatted.usd.padEnd(40)}│
├─────────────────────────────────────────────────────────────────────────────┤
│  📈 السعر الأقصى:  ${maxFormatted.number.padEnd(30)}│
│                   ≈ ${maxFormatted.usd.padEnd(40)}│
├─────────────────────────────────────────────────────────────────────────────┤
│  ⭐ السعر المقترح: ${avgFormatted.number.padEnd(30)}│
│                   ≈ ${avgFormatted.usd.padEnd(40)}│
└─────────────────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════════════
                              💡 ملاحظات الخبير العقاري
═══════════════════════════════════════════════════════════════════════════════

${expertNotes}

───────────────────────────────────────────────────────────────────────────────
💵 سعر صرف الدولار المعتمد: 1$ = ${EXCHANGE_RATE.toLocaleString('ar-SA')} ل.س
📅 تاريخ التقييم: ${dateStr}
⚠️ تنبيه: هذا التقييم تقديري ولا يغني عن التقييم الرسمي من الجهات المختصة
═══════════════════════════════════════════════════════════════════════════════
`;
};

// توليد ملاحظات الخبير
const generateExpertNotes = (params: any): string => {
  const notes: string[] = [];
  const { province, finishingClass, titleDeed, direction, propertyType, propertyCondition, buildingAge, hasSolarSystem, hasGarage, nearbyServices } = params;
  
  // ملاحظات الموقع
  if (province === 'دمشق') {
    notes.push('• دمشق العاصمة فيها أعلى أسعار بالسوق السوري، الطلب متلج كتير و العقارات بتباع بسرعة.');
  } else if (province === 'اللاذقية') {
    notes.push('• اللاذقية منطقة سياحية ساحلية، الأسعار مرتفعة و الطلب نشيط خصوصاً بالصيف.');
  } else if (province === 'حلب') {
    notes.push('• حلب العاصمة الاقتصادية، الأسعار معقولة بس الطلب متوسط بسبب الظروف.');
  } else if (province === 'ريف دمشق') {
    notes.push('• ريف دمشق خيار اقتصادي مناسب، قريب من العاصمة و أسعار أقل.');
  }
  
  // ملاحظات الإنهاء
  if (finishingClass === 'سوبر ديلوكس') {
    notes.push('• الإنهاء سوبر ديلوكس بيضيف قيمة كبيرة، العقار جاهز للسكن فوراً و ما بيحتاج أي شغل.');
  } else if (finishingClass === 'عظم') {
    notes.push('• العقار عظم يعني محتاج مصاريف إضافية للإنهاء، حوالي 300-500 ألف ل.س للمتر الواحد.');
  }
  
  // ملاحظات الطابو
  if (titleDeed.includes('قطاع أول')) {
    notes.push('• الطابو أخضر قطاع أول هو الأقوى قانونياً، ما فيه أي إشكاليات و التسجيل سهل.');
  } else if (titleDeed === 'أصفر') {
    notes.push('• ⚠️ الطابو الأصفر لازم تتحقق من الوضع القانوني قبل الشراء، ممكن يكون عليه حجز أو ملاحظات.');
  } else if (titleDeed === 'زرقاء') {
    notes.push('• ⚠️ الطابو الزرقاء يعني العقار خارج المخطط التنظيمي، خطر قانوني و ممكن ينزعج بالتوسع.');
  }
  
  // ملاحظات الاتجاه
  if (direction.includes('شمالي')) {
    notes.push('• الاتجاه الشمالي مفضل بالسوق السوري، بيساعد على التبريد صيفاً و بيقلل مصاريف الكهرباء.');
  } else if (direction === 'جنوبي') {
    notes.push('• الاتجاه الجنوبي أقل طلباً لأنه حار صيفاً، بيحتاج تكييف أقوى.');
  }
  
  // ملاحظات حالة العقار
  if (propertyCondition === 'ممتاز') {
    notes.push('• حالة العقار ممتازة يعني ما رح تحتاج تصليحات، جاهز للسكن فوراً.');
  } else if (propertyCondition === 'يحتاج ترميم') {
    notes.push('• العقار محتاج ترميم، احسب مصاريف الإصلاح قبل الشراء (تقريباً 150-200 ألف ل.س للمتر).');
  }
  
  // ملاحظات عمر البناء
  if (buildingAge.includes('جديد')) {
    notes.push('• البناء جديد، الأساسات و البنية التحتية سليمة و ما فيها مشاكل.');
  } else if (buildingAge.includes('أكثر من 30')) {
    notes.push('• ⚠️ البناء قديم جداً، لازم تتأكد من الأساسات و الأعمدة و السباكة قبل الشراء.');
  }
  
  // ملاحظات المرافق
  if (hasSolarSystem) {
    notes.push('• الطاقة الشمسية بتوفر مصاريف الكهرباء، ميزة مهمة بالوضع الحالي للكهرباء بسوريا.');
  }
  if (hasGarage) {
    notes.push('• المرآب ميزة مهمة خصوصاً بالمدن الكبيرة، بيضيف قيمة و بيقلل مشاكل ركن السيارة.');
  }
  
  // ملاحظات عامة
  notes.push('• ننصح بالتأكد من الوضع القانوني للعقار من دائرة الطابو قبل إتمام الصفقة.');
  notes.push('• تأكد من فواتير الماء و الكهرباء و الصيانة قبل الشراء.');
  
  return notes.join('\n');
};