import { ChatMessage } from '../types';

const SUPABASE_URL = 'https://ccgppdgebuyawwvozslb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjZ3BwZGdlYnV5YXd3dm96c2xiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAwNTA4ODgsImV4cCI6MjA5NTYyNjg4OH0.0D3TeJTocwc6D2smgIYKjM_hjHdDBMIEAR2zK6aImOk';
const GROQ_API_KEY = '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';

const SYSTEM_PROMPT = `أنت مساعد عقاري ذكي متخصص في السوق العقاري السوري. لديك خبرة واسعة في:
- قوانين العقارات السورية وإجراءات التسجيل في السجل العقاري
- أسعار السوق الحالية في مختلف المحافظات السورية
- صياغة العقود القانونية السورية (بيع، إيجار، هبة، وصية)
- تقييم العقارات بناءً على الموقع والمواصفات
- أسعار صرف الدولار في السوق السوري

كن دقيقاً ومهنياً في إجاباتك وقدم المعلومات باللغة العربية بشكل واضح ومنظم.`;

// Authentication
export const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      return { 
        success: false, 
        error: data.error_description || data.error?.message || 'فشل تسجيل الدخول' 
      };
    }

    localStorage.setItem('supabase_token', data.access_token);
    localStorage.setItem('supabase_user', JSON.stringify(data.user));
    return { success: true };
  } catch (error) {
    console.error('Sign in error:', error);
    return { success: false, error: 'حدث خطأ في الاتصال بالخادم' };
  }
};

export const signOut = (): void => {
  localStorage.removeItem('supabase_token');
  localStorage.removeItem('supabase_user');
};

export const getCurrentUser = (): { email: string } | null => {
  try {
    const userStr = localStorage.getItem('supabase_user');
    if (!userStr) return null;
    const user = JSON.parse(userStr);
    return { email: user.email };
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('supabase_token');
};

// Available Groq Models
const GROQ_MODELS = [
  'llama-3.1-8b-instant',
  'llama-3.1-70b-versatile'
];

// Non-streaming AI call
export const callAI = async (prompt: string, conversationHistory: ChatMessage[] = []): Promise<string> => {
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: SYSTEM_PROMPT }
  ];
  
  conversationHistory.slice(-10).forEach(msg => {
    messages.push({ role: msg.role, content: msg.content });
  });
  
  messages.push({ role: 'user', content: prompt });

  for (const model of GROQ_MODELS) {
    try {
      console.log(`Trying model: ${model}`);
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 2048
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`Model ${model} failed:`, errorData);
        continue;
      }

      const data = await response.json();

      if (data.choices && data.choices[0]?.message?.content) {
        console.log(`Success with model: ${model}`);
        return data.choices[0].message.content;
      }
    } catch (error) {
      console.error(`Model ${model} error:`, error);
      continue;
    }
  }

  console.log('All models failed, using local response');
  return generateLocalResponse(prompt);
};

// Streaming AI call
export const streamAI = async (
  prompt: string,
  conversationHistory: ChatMessage[],
  onChunk: (text: string) => void,
  onComplete: () => void,
  onError: (error: string) => void
): Promise<void> => {
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: SYSTEM_PROMPT }
  ];
  
  conversationHistory.slice(-10).forEach(msg => {
    messages.push({ role: msg.role, content: msg.content });
  });
  
  messages.push({ role: 'user', content: prompt });

  for (const model of GROQ_MODELS) {
    try {
      console.log(`Streaming with model: ${model}`);
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 2048,
          stream: true
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`Model ${model} failed:`, errorData);
        continue;
      }

      const reader = response.body?.getReader();
      if (!reader) continue;

      const decoder = new TextDecoder();
      let buffer = '';
      let hasContent = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith('data: ')) {
            const dataStr = trimmedLine.slice(6);
            if (dataStr === '[DONE]') continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.choices?.[0]?.delta?.content) {
                onChunk(data.choices[0].delta.content);
                hasContent = true;
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      if (hasContent) {
        console.log(`Streaming success with model: ${model}`);
        onComplete();
        return;
      }
    } catch (error) {
      console.error(`Streaming error with ${model}:`, error);
      continue;
    }
  }

  // All models failed, use local response
  console.log('All streaming models failed, using local response');
  const localResponse = generateLocalResponse(prompt);
  onChunk(localResponse);
  onComplete();
};

// Local fallback responses
const generateLocalResponse = (prompt: string): string => {
  const lowerPrompt = prompt.toLowerCase();
  
  if (lowerPrompt.includes('سعر') || lowerPrompt.includes('تقييم') || lowerPrompt.includes('قيمة')) {
    return `بناءً على تحليل السوق العقاري السوري الحالي:

أسعار العقارات تتفاوت حسب المحافظة والموقع:
- دمشق وريف دمشق: أعلى الأسعار (15-50 مليون ل.س للمتر المربع)
- حلب وحمص: أسعار متوسطة (8-25 مليون ل.س للمتر المربع)
- اللاذقية وطرطوس: أسعار جيدة (10-30 مليون ل.س للمتر المربع)

العوامل المؤثرة في التقييم:
1. الموقع والمحافظة
2. المساحة الكلية
3. الطابق والإتجاه
4. جودة الإنهاء
5. نوع الطابو
6. وجود مرافق (مرآب، نظام شمسي)

للحصول على تقييم دقيق، يرجى استخدام أداة "مقيم العقارات السوري".`;
  }
  
  if (lowerPrompt.includes('عقد') || lowerPrompt.includes('بيع') || lowerPrompt.includes('إيجار')) {
    return `لإنشاء عقد قانوني سوري، يجب توفر:

عقد البيع القطعي:
- تحديد الطرف الأول (البائع) والطرف الثاني (المشتري)
- وصف العقار بدقة (الموقع، المساحة، الحدود)
- الثمن المتفق عليه وطريقة الدفع
- الشروط الجزائية
- توقيع الطرفين وشاهدين

عقد الإيجار السكني:
- تحديد المؤجر والمستأجر
- وصف العقار المؤجر
- الأجرة الشهرية وطريقة الدفع
- مدة العقد
- حقوق وواجبات الطرفين

استخدم أداة "منشئ العقود القانونية" لإنشاء عقد متكامل.`;
  }
  
  if (lowerPrompt.includes('صرف') || lowerPrompt.includes('دولار') || lowerPrompt.includes('ليرة')) {
    return `أسعار الصرف في السوق السوري (تقريبية):

الدولار الأمريكي:
- سعر رسمي: حوالي 13,000 ل.س
- السوق الموازي: يتفاوت يومياً

ملاحظة: الأسعار تتغير باستمرار حسب العرض والطلب.`;
  }
  
  if (lowerPrompt.includes('طابو') || lowerPrompt.includes('سجل عقاري')) {
    return `أنواع الطابو في سوريا:

1. الطابو الأخضر (سجل عقاري):
   - أقوى أنواع الملكية
   - مسجل في السجل العقاري
   - قابل للرهن والبيع

2. الطابو الزراعي:
   - للأراضي الزراعية
   - يمنع البناء عليه بدون ترخيص

3. حكم المحكمة:
   - قرار قضائي بالملكية
   - يحتاج لتسجيل في السجل العقاري

4. عقد البيع الموثق:
   - موثق من كاتب العدل
   - أقل قوة من الطابو الأخضر`;
  }

  return `أنا مساعدك العقاري الذكي. يمكنني مساعدتك في:

1. 📊 تقييم العقارات - تحديد القيمة السوقية
2. 📝 صياغة العقود - بيع قطعي وإيجار سكني
3. 💰 أسعار الصرف - معلومات العملات
4. 📋 القوانين العقارية - إجراءات التسجيل

كيف يمكنني مساعدتك اليوم؟`;
};