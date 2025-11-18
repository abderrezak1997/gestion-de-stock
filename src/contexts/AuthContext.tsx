import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthData, getCurrentAuth, login as loginService, logout as logoutService } from '../services/authService';
import { useToast } from './ToastContext';
import { useLanguage } from './LanguageContext';

interface AuthContextProps {
  auth: AuthData | null;
  user: AuthData['user'] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [auth, setAuth] = useState<AuthData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();
  const { t } = useLanguage();
  
  // Check if user is authenticated on mount
  useEffect(() => {
    const authData = getCurrentAuth();
    setAuth(authData);
    setIsLoading(false);
  }, []);
  
  // Login function
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const authData = loginService(username, password);
      
      if (authData) {
        setAuth(authData);
        showToast(t?.loginSuccess || 'Login successful', 'success');
        return true;
      } else {
        showToast(t?.invalidCredentials || 'Invalid username or password', 'error');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      showToast(t?.loginError || 'An error occurred during login', 'error');
      return false;
    }
  };
  
  // Logout function
  const logout = () => {
    logoutService();
    setAuth(null);
    showToast(t?.logoutSuccess || 'Logged out successfully', 'success');
  };
  
  // Value to provide
  const value = {
    auth,
    user: auth?.user || null,
    isAuthenticated: !!auth,
    isLoading,
    login,
    logout
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
