// Syrian Provinces
export const PROVINCES: string[] = [
  'دمشق',
  'ريف دمشق',
  'حلب',
  'حمص',
  'حماة',
  'اللاذقية',
  'طرطوس',
  'السويداء'
];

// Floor Directions
export const FLOOR_DIRECTIONS: string[] = [
  'شمالي',
  'جنوبي',
  'شرقي',
  'غربي',
  'شمالي شرقي',
  'شمالي غربي',
  'جنوبي شرقي',
  'جنوبي غربي'
];

// Finishing Classes
export const FINISHING_CLASSES: string[] = [
  'سوبر ديلوكس',
  'ديلوكس',
  'عادية',
  'عظم'
];

// Title Deed Types
export const TITLE_DEEDS: string[] = [
  'طابو أخضر (سجل عقاري)',
  'طابو زراعي',
  'حكم محكمة',
  'عقد بيع موثق',
  'حكم استملاك'
];

// Contract Types
export const CONTRACT_TYPES: string[] = [
  'بيع قطعي',
  'إيجار سكني'
];

// Quick Actions for AI Chat
export const QUICK_ACTIONS: Array<{ id: string; label: string; prompt: string }> = [
  {
    id: '1',
    label: 'تحليل السوق',
    prompt: 'ما هو تحليلك لسوق العقارات السوري الحالي؟ ما هي الاتجاهات والفرص المتاحة؟'
  },
  {
    id: '2',
    label: 'شروط جزائية',
    prompt: 'ما هي الشروط الجزائية المناسبة لعقد بيع عقاري في سوريا؟'
  },
  {
    id: '3',
    label: 'أسعار الصرف',
    prompt: 'ما هي أسعار صرف الدولار مقابل الليرة السورية اليوم في السوق الموازي؟'
  },
  {
    id: '4',
    label: 'إجراءات الطابو',
    prompt: 'ما هي إجراءات تسجيل العقار في السجل العقاري السوري؟'
  }
];

// Storage Keys
export const STORAGE_KEYS = {
  EVALUATIONS: 'syrian_realestate_evaluations',
  CONTRACTS: 'syrian_realestate_contracts',
  CHAT_HISTORY: 'syrian_realestate_chat'
} as const;

// API Keys
export const API_KEYS = {
  SUPABASE_URL: 'https://ccgppdgebuyawwvozslb.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjZ3BwZGdlYnV5YXd3dm96c2xiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAwNTA4ODgsImV4cCI6MjA5NTYyNjg4OH0.0D3TeJTocwc6D2smgIYKjM_hjHdDBMIEAR2zK6aImOk',
  GROQ_API_KEY: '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'
} as const;