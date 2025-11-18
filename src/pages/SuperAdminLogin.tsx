import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSuperAdminAuth } from '../contexts/SuperAdminAuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Lock, Eye, EyeOff } from 'lucide-react';
import './Login.css';

const SuperAdminLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { login, isAuthenticated } = useSuperAdminAuth();
  const { isRTL } = useLanguage();
  
  // Initialize default super admin credentials if not exist
  useEffect(() => {
    const initializeCredentials = () => {
      try {
        const existing = localStorage.getItem('super_admin_credentials');
        if (!existing) {
          const defaultCredentials = {
            username: 'superadmin',
            password: 'super@2024'
          };
          localStorage.setItem('super_admin_credentials', JSON.stringify(defaultCredentials));
        }
      } catch (error) {
        console.error('Error initializing super admin credentials:', error);
      }
    };
    
    initializeCredentials();
  }, []);
  
  // If already authenticated, redirect to super admin page
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/super-admin-dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Veuillez remplir tous les champs');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const success = await login(username, password);
      
      if (success) {
        navigate('/super-admin-dashboard', { replace: true });
      } else {
        setError(isRTL ? 'بيانات الدخول غير صحيحة' : 'Identifiants invalides');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(isRTL ? 'حدث خطأ أثناء تسجيل الدخول' : 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen login-background flex items-center justify-center p-4 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="relative z-10 pointer-events-auto bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Lock className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isRTL ? 'لوحة المسؤول الأعلى' : 'Super Admin'}
          </h1>
          <p className="text-gray-600 mt-2 text-sm">
            {isRTL ? 'إدارة حسابات دخول المستخدمين' : 'Gestion des comptes utilisateurs'}
          </p>
        </div>
        
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'اسم المستخدم' : 'Nom d\'utilisateur'}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100 transition"
              placeholder={isRTL ? 'أدخل اسم المستخدم' : 'Entrez votre nom d\'utilisateur'}
            />
          </div>
          
          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'كلمة المرور' : 'Mot de passe'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100 transition"
                placeholder={isRTL ? 'أدخل كلمة المرور' : 'Entrez votre mot de passe'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-2.5 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 mt-6"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {isRTL ? 'جاري التحميل...' : 'Chargement...'}
              </span>
            ) : (
              isRTL ? 'دخول' : 'Connexion'
            )}
          </button>
        </form>
        
        {/* Footer Info */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            {isRTL ? '⚠️ هذه الصفحة مخصصة للمسؤول الأعلى فقط' : '⚠️ Cette page est réservée au super administrateur'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminLogin;
