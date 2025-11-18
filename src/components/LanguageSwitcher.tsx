import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Globe } from 'lucide-react';

const LanguageSwitcher: React.FC = () => {
  const { language, changeLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    changeLanguage(language === 'ar' ? 'fr' : 'ar');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
      title={`${t.language}: ${language === 'ar' ? t.languageFrench : t.languageArabic}`}
    >
      <Globe size={18} />
      <span className="font-medium">{language === 'ar' ? 'FR' : 'AR'}</span>
    </button>
  );
};

export default LanguageSwitcher;
