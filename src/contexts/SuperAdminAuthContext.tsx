import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SuperAdminAuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined);

export const useSuperAdminAuth = (): SuperAdminAuthContextType => {
  const context = useContext(SuperAdminAuthContext);
  
  if (!context) {
    throw new Error('useSuperAdminAuth must be used within SuperAdminAuthProvider');
  }
  
  return context;
};

interface SuperAdminAuthProviderProps {
  children: ReactNode;
}

const SUPER_ADMIN_AUTH_KEY = 'super_admin_auth';

export const SuperAdminAuthProvider: React.FC<SuperAdminAuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Check authentication on mount
  useEffect(() => {
    const checkAuthentication = () => {
      try {
        const authData = localStorage.getItem(SUPER_ADMIN_AUTH_KEY);
        if (authData) {
          const { expiresAt } = JSON.parse(authData);
          if (expiresAt > Date.now()) {
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem(SUPER_ADMIN_AUTH_KEY);
            setIsAuthenticated(false);
          }
        }
      } catch (error) {
        console.error('Super Admin Auth check error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuthentication();
  }, []);
  
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      // Get super admin credentials from localStorage
      const superAdminData = localStorage.getItem('super_admin_credentials');
      
      if (!superAdminData) {
        console.log('No super admin credentials found');
        return false;
      }
      
      const credentials = JSON.parse(superAdminData);
      
      // Verify credentials
      if (credentials.username === username && credentials.password === password) {
        const authData = {
          authenticated: true,
          expiresAt: Date.now() + 8 * 60 * 60 * 1000 // 8 hours
        };
        
        localStorage.setItem(SUPER_ADMIN_AUTH_KEY, JSON.stringify(authData));
        setIsAuthenticated(true);
        return true;
      }
      
      console.log('Invalid super admin credentials');
      return false;
    } catch (error) {
      console.error('Super Admin login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };
  
  const logout = () => {
    localStorage.removeItem(SUPER_ADMIN_AUTH_KEY);
    setIsAuthenticated(false);
  };
  
  const value: SuperAdminAuthContextType = {
    isAuthenticated,
    isLoading,
    login,
    logout
  };
  
  return (
    <SuperAdminAuthContext.Provider value={value}>
      {children}
    </SuperAdminAuthContext.Provider>
  );
};
