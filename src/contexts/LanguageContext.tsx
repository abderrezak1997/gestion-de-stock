import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import ar from '../locales/ar';
import fr from '../locales/fr';

// أنواع اللغات المدعومة
export type Language = 'ar' | 'fr';

// واجهة سياق اللغة
interface LanguageContextProps {
  language: Language;
  t: Record<string, string>; // الترجمات
  changeLanguage: (lang: Language) => void;
  isRTL: boolean;
}

// إنشاء السياق
const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

// Hook للوصول إلى السياق
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  
  return context;
};

// الترجمات لكل لغة
const translations: Record<Language, Record<string, string>> = {
  ar,
  fr
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  // استرجاع اللغة المحفوظة أو استخدام العربية كلغة افتراضية
  const [language, setLanguage] = useState<Language>(() => {
    const savedLang = localStorage.getItem('preferredLanguage') as Language;
    return savedLang ? savedLang : 'ar';
  });
  
  // الترجمات الحالية بناءً على اللغة المحددة
  const t = translations[language];
  
  // تحديد ما إذا كانت اللغة من اليمين إلى اليسار
  const isRTL = language === 'ar';
  
  // تغيير اللغة وحفظها في التخزين المحلي
  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('preferredLanguage', lang);
    
    // تحديث اتجاه الصفحة بناءً على اللغة
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };
  
  // ضبط اتجاه الصفحة عند تحميل المكون
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [isRTL, language]);
  
  return (
    <LanguageContext.Provider value={{ language, t, changeLanguage, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
};
