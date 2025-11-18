import { createClient } from '@supabase/supabase-js';

// قراءة متغيرات البيئة
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// التحقق من وجود المتغيرات
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase configuration missing!');
  console.error('تأكد من إضافة VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env.local');
  throw new Error('Supabase configuration is missing. Please check your .env.local file.');
}

// إنشاء Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// دالة للتحقق من الاتصال
export const testSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('categories')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Supabase connection error:', error);
      return false;
    }
    
    console.log('✅ Supabase متصل بنجاح!');
    return true;
  } catch (error) {
    console.error('❌ فشل الاتصال بـ Supabase:', error);
    return false;
  }
};

// ملاحظة: يمكنك توليد الأنواع من Supabase CLI لاحقاً
// npx supabase gen types typescript --project-id "your-project-id" > src/lib/database.types.ts
