import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User, 
  loginSimple, 
  isAuthenticated as checkAuth, 
  getCurrentUser, 
  logout as logoutUser 
} from '../services/simpleAuthService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

// Crear contexto
const SimpleAuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook personalizado para usar el contexto
export const useSimpleAuth = (): AuthContextType => {
  const context = useContext(SimpleAuthContext);
  
  if (!context) {
    throw new Error('useSimpleAuth debe usarse dentro de SimpleAuthProvider');
  }
  
  return context;
};

interface SimpleAuthProviderProps {
  children: ReactNode;
}

export const SimpleAuthProvider: React.FC<SimpleAuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Verificar autenticación al montar el componente
  useEffect(() => {
    const checkAuthentication = () => {
      try {
        const isLoggedIn = checkAuth();
        setIsAuthenticated(isLoggedIn);
        
        if (isLoggedIn) {
          const userData = getCurrentUser();
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth check error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuthentication();
  }, []);
  
  // Función de inicio de sesión
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const success = loginSimple(username, password);
      
      if (success) {
        setIsAuthenticated(true);
        const userData = getCurrentUser();
        setUser(userData);
        console.log('Login successful, user data:', userData);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      
      return success;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Función de cierre de sesión
  const logout = () => {
    logoutUser();
    setIsAuthenticated(false);
    setUser(null);
  };
  
  // Valores del contexto
  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout
  };
  
  return (
    <SimpleAuthContext.Provider value={value}>
      {children}
    </SimpleAuthContext.Provider>
  );
};
