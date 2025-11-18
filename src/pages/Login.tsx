import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, User, LogIn, BarChart3, ShoppingCart, Package } from 'lucide-react';
import Card from '../components/Card';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import './Login.css';

const AnimatedBackground: React.FC<{ isRTL: boolean }> = ({ isRTL }) => {
  const floatingVariants = {
    animate: {
      y: ['0%', '-5%', '0%'],
      rotate: [0, 10, -5, 0],
      transition: {
        duration: 12,
        repeat: Infinity,
        ease: 'easeInOut',
        times: [0, 0.5, 0.8, 1],
      },
    },
  };

  const pulseVariants = {
    animate: {
      opacity: [0.2, 0.55, 0.2],
      scale: [0.8, 1.05, 0.8],
      transition: {
        duration: 10,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    },
  };

  const gradientVariants = {
    animate: {
      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
      transition: {
        duration: 18,
        repeat: Infinity,
        ease: 'linear',
      },
    },
  };

  return (
    <div className={`login-animated-scenery ${isRTL ? 'rtl' : 'ltr'}`}>
      <motion.div
        className="login-animated-gradient"
        variants={gradientVariants}
        animate="animate"
      />
      {[...Array(3)].map((_, index) => (
        <motion.div
          key={`orb-${index}`}
          className={`glow-orb orb-${index + 1}`}
          variants={pulseVariants}
          animate="animate"
        />
      ))}
      <motion.svg
        className="login-animated-grid"
        viewBox="0 0 400 400"
        variants={floatingVariants}
        animate="animate"
      >
        <defs>
          <linearGradient id="gridGradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(49, 130, 206, 0.35)" />
            <stop offset="100%" stopColor="rgba(76, 81, 191, 0.15)" />
          </linearGradient>
        </defs>
        <path
          d="M200,10 C260,30 310,80 325,140 C340,200 310,270 245,310 C180,350 90,350 45,290 C0,230 25,140 80,90 C135,40 200,-10 200,10 Z"
          fill="url(#gridGradient)"
          opacity="0.25"
        />
        <motion.circle
          cx="80"
          cy="180"
          r="35"
          stroke="rgba(66, 153, 225, 0.55)"
          strokeWidth="2"
          fill="transparent"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 4, repeat: Infinity, repeatDelay: 1 }}
        />
        <motion.circle
          cx="290"
          cy="120"
          r="24"
          stroke="rgba(129, 140, 248, 0.45)"
          strokeWidth="2"
          fill="transparent"
          initial={{ opacity: 0.2, scale: 0.8 }}
          animate={{ opacity: 0.6, scale: 1 }}
          transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse' }}
        />
      </motion.svg>
    </div>
  );
};

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, isRTL } = useLanguage();
  
  // Redirect from parameter
  const from = location.state?.from?.pathname || '/';
  
  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login form submitted');
    
    if (!username || !password) {
      console.log('Username or password is empty');
      return;
    }
    
    console.log(`Attempting to log in with username: ${username}`);
    setIsLoading(true);
    
    try {
      // Ensure we initialize users if they don't exist
      const success = await login(username, password);
      console.log('Login result:', success ? 'success' : 'failed');
      
      if (success) {
        console.log('Login successful, redirecting to:', from);
        navigate(from, { replace: true });
      } else {
        console.log('Login failed, staying on login page');
      }
    } catch (error) {
      console.error('Error during login:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className={`min-h-screen login-background flex items-center justify-center p-4 ${isRTL ? 'rtl' : 'ltr'}`}>
      <AnimatedBackground isRTL={isRTL} />
      <div className="floating-shapes">
        <div className="shape"></div>
        <div className="shape"></div>
        <div className="shape"></div>
        <div className="shape"></div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full"
      >
        <Card className="login-card">
          <div className="login-card-content">
            <div className="login-card-accent" />
            <div className="mb-8 text-center">
              <div className="w-20 h-20 login-icon-wrapper rounded-full flex items-center justify-center mx-auto mb-6 relative">
                <div className="absolute inset-0 rounded-full opacity-75 animate-pulse bg-blue-400 blur-md"></div>
                <Lock size={32} className="text-white relative z-10" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                {t?.login || (isRTL ? 'تسجيل الدخول' : 'Connexion')}
              </h1>
              <p className="text-gray-500 mt-2">
                {t?.loginToAccessDashboard || (isRTL 
                  ? 'قم بتسجيل الدخول للوصول إلى لوحة التحكم' 
                  : 'Connectez-vous pour accéder au tableau de bord')}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} id="login-form">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t?.username || (isRTL ? 'اسم المستخدم' : 'Nom d\'utilisateur')}
                  </label>
                  <div className={`relative rounded-md shadow-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${isRTL ? 'text-right' : 'text-left'}`}
                      placeholder={t?.enterUsername || (isRTL ? 'أدخل اسم المستخدم' : 'Entrez votre nom d\'utilisateur')}
                      required
                      autoComplete="username"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t?.password || (isRTL ? 'كلمة المرور' : 'Mot de passe')}
                  </label>
                  <div className={`relative rounded-md shadow-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${isRTL ? 'text-right' : 'text-left'}`}
                      placeholder={t?.enterPassword || (isRTL ? 'أدخل كلمة المرور' : 'Entrez votre mot de passe')}
                      required
                      autoComplete="current-password"
                    />
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                      {t?.rememberMe || (isRTL ? 'تذكرني' : 'Se souvenir de moi')}
                    </label>
                  </div>
                  
                  <div className="text-sm">
                    <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                      {t?.forgotPassword || (isRTL ? 'نسيت كلمة المرور؟' : 'Mot de passe oublié?')}
                    </a>
                  </div>
                </div>
                
                <div>
                  <button
                    type="submit"
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium transition-colors"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <LogIn size={18} />
                        {t?.login || (isRTL ? 'تسجيل الدخول' : 'Se connecter')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
            
            <div className="mt-6">
              <div className="text-sm text-gray-500 text-center">
                <p>
                  {isRTL ? 'اسم المستخدم الافتراضي: ' : 'Nom d\'utilisateur par défaut: '}
                  <span className="font-semibold">admin</span>
                </p>
                <p>
                  {isRTL ? 'كلمة المرور الافتراضية: ' : 'Mot de passe par défaut: '}
                  <span className="font-semibold">admin123</span>
                </p>
              </div>
            </div>
          </div>
        </Card>
        
        <div className="mt-6 text-center text-sm text-gray-500">
          <div className="flex justify-center space-x-6 mb-4">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-1">
                <BarChart3 size={24} className="text-blue-600" />
              </div>
              <span className="text-xs">{isRTL ? 'تقارير' : 'Rapports'}</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-1">
                <ShoppingCart size={24} className="text-green-600" />
              </div>
              <span className="text-xs">{isRTL ? 'مبيعات' : 'Ventes'}</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mb-1">
                <Package size={24} className="text-purple-600" />
              </div>
              <span className="text-xs">{isRTL ? 'منتجات' : 'Produits'}</span>
            </div>
          </div>
          <p className="pt-3 border-t border-gray-200">
            &copy; {new Date().getFullYear()} ONSC {isRTL ? '- إدارة المخزون' : '- Gestion de Stock'}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
