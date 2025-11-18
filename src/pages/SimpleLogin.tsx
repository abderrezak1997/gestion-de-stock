import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSimpleAuth } from '../contexts/SimpleAuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import './Login.css';

const SimpleLogin: React.FC = () => {
  // Estado para el formulario
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Hooks de navegación y autenticación
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useSimpleAuth();
  const { t, isRTL } = useLanguage();
  
  // Ruta de redirección
  const from = location.state?.from?.pathname || '/';
  
  // Si ya está autenticado, redirigir al dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);
  
  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError(t?.fillRequired || (isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Veuillez remplir tous les champs obligatoires'));
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log(`Intentando login con: ${username}`);
      const success = await login(username, password);
      
      if (success) {
        console.log('Login exitoso, redirigiendo a:', from);
        navigate(from, { replace: true });
      } else {
        console.log('Login fallido');
        setError(t?.invalidCredentials || (isRTL ? 'اسم المستخدم أو كلمة المرور غير صحيحة' : "Nom d'utilisateur ou mot de passe invalide"));
      }
    } catch (err) {
      console.error('Error en el proceso de login:', err);
      setError(t?.loginError || (isRTL ? 'حدث خطأ أثناء تسجيل الدخول' : "Une erreur s'est produite lors de la connexion"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen login-background flex items-center justify-center p-4 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="relative z-10 pointer-events-auto bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold">{t?.login || (isRTL ? 'تسجيل الدخول' : 'Connexion')}</h1>
          <p className="text-gray-500 mt-2">{t?.loginToAccessDashboard || (isRTL ? 'قم بتسجيل الدخول للوصول إلى لوحة التحكم' : 'Connectez-vous pour accéder au tableau de bord')}</p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4" role="alert">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Campo de usuario */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                {t?.username || (isRTL ? 'اسم المستخدم' : "Nom d'utilisateur")}
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${isRTL ? 'text-right' : 'text-left'}`}
                placeholder={t?.enterUsername || (isRTL ? 'أدخل اسم المستخدم' : "Entrez votre nom d'utilisateur")}
              />
            </div>
            
            {/* Campo de contraseña */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                {t?.password || (isRTL ? 'كلمة المرور' : 'Mot de passe')}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${isRTL ? 'text-right' : 'text-left'}`}
                placeholder={t?.enterPassword || (isRTL ? 'أدخل كلمة المرور' : 'Entrez votre mot de passe')}
              />
            </div>
            
            {/* Botón de envío */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {isLoading ? (isRTL ? 'جار التحميل...' : 'Chargement...') : (t?.login || (isRTL ? 'تسجيل الدخول' : 'Se connecter'))}
            </button>
          </div>
        </form>
        
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>
            {isRTL ? 'اسم المستخدم الافتراضي: ' : "Nom d'utilisateur par défaut: "}
            <span className="font-semibold">admin</span>
          </p>
          <p>
            {isRTL ? 'كلمة المرور الافتراضية: ' : 'Mot de passe par défaut: '}
            <span className="font-semibold">admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SimpleLogin;
