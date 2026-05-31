export interface ValuationParams {
  province: string;
  area: string;
  squareMeters: number;
  floorLevel: string;
  direction: string;
  finishingClass: string;
  titleDeed: string;
  hasSolarSystem: boolean;
  hasGarage: boolean;
}

const BASE_PRICES: Record<string, number> = {
  'دمشق': 8000000, 'ريف دمشق': 5000000, 'حلب': 3000000, 'حمص': 3500000,
  'اللاذقية': 6000000, 'طرطوس': 4500000, 'حماة': 2500000, 'السويداء': 2000000
};

const DIRECTION_MULT: Record<string, number> = {
  'شمالي': 1.0, 'جنوبي': 0.9, 'شرقي': 0.95, 'غربي': 0.95,
  'شمالي شرقي': 1.05, 'شمالي غربي': 1.05, 'جنوبي شرقي': 0.92, 'جنوبي غربي': 0.92
};

const FINISHING_MULT: Record<string, number> = {
  'سوبر ديلوكس': 1.5, 'ديلوكس': 1.3, 'عادية': 1.0, 'عظم': 0.7
};

const TITLE_DEED_MULT: Record<string, number> = {
  'طابو أخضر': 1.0, 'طابو أزرق': 0.85, 'حكم محكمة': 0.75, 'عقد بيع غير مسجل': 0.6
};

const EXCHANGE_RATE = 14500;

export const calculateValuation = (params: ValuationParams) => {
  const basePrice = BASE_PRICES[params.province] || 3000000;
  let mult = 1.0;
  mult *= DIRECTION_MULT[params.direction] || 1.0;
  mult *= FINISHING_MULT[params.finishingClass] || 1.0;
  mult *= TITLE_DEED_MULT[params.titleDeed] || 1.0;
  const floor = parseInt(params.floorLevel) || 0;
  if (floor <= 2) mult *= 1.1;
  else if (floor >= 5) mult *= 0.9;
  if (params.hasSolarSystem) mult *= 1.03;
  if (params.hasGarage) mult *= 1.08;
  const priceSYP = Math.round(basePrice * params.squareMeters * mult);
  const priceUSD = Math.round(priceSYP / EXCHANGE_RATE);
  return {
    priceSYP: new Intl.NumberFormat('ar-SY').format(priceSYP) + ' ل.س',
    priceUSD: '$' + new Intl.NumberFormat('en-US').format(priceUSD),
    analysis: `عقار في ${params.province} - ${params.area}، ${params.squareMeters} م²، طابق ${params.floorLevel}`
  };
};