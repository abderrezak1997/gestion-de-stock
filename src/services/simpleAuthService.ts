// Clave para localStorage
const AUTH_KEY = 'gestion_stock_auth';
const USERS_KEY = 'app_users';
const PASSWORDS_KEY = 'app_passwords';

// Tipos
export interface User {
  username: string;
  fullName: string;
  role: 'admin' | 'manager' | 'user';
}

export interface AuthSession {
  user: User;
  expiresAt: number;
}

/**
 * Initialize default users if none exist
 */
const initializeDefaultUsers = () => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    if (!stored) {
      const defaultUsers = [
        {
          id: '1',
          username: 'admin',
          fullName: 'Administrator',
          email: 'admin@onsc.dz',
          role: 'admin' as const,
          isActive: true,
          createdAt: new Date().toISOString(),
        }
      ];
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
      
      // Set default password
      const passwords: Record<string, string> = {
        'admin': 'admin123'
      };
      localStorage.setItem(PASSWORDS_KEY, JSON.stringify(passwords));
    }
  } catch (error) {
    console.error('Error initializing default users:', error);
  }
};

export const saveLocalUserCredentials = (user: {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  role: 'admin' | 'manager' | 'user';
  isActive: boolean;
  createdAt?: string;
}, password?: string): void => {
  try {
    initializeDefaultUsers();

    const usersData = localStorage.getItem(USERS_KEY);
    const passwordsData = localStorage.getItem(PASSWORDS_KEY);

    const users = usersData ? JSON.parse(usersData) : [];
    const passwords = passwordsData ? JSON.parse(passwordsData) : {};

    const existingIndex = users.findIndex((u: any) => u.username === user.username);
    const userRecord = {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt || new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...userRecord };
    } else {
      users.push(userRecord);
    }

    if (password !== undefined) {
      passwords[user.username] = password;
    }

    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    if (password !== undefined || passwordsData) {
      localStorage.setItem(PASSWORDS_KEY, JSON.stringify(passwords));
    }
  } catch (error) {
    console.error('Error saving local user credentials:', error);
  }
};

/**
 * Intento de login simple con credenciales del usuario
 * @param username Nombre de usuario
 * @param password Contraseña
 * @returns Sesión de autenticación o null si falla
 */
export const loginSimple = (username: string, password: string): boolean => {
  try {
    console.log(`Attempt login with: ${username}`);
    
    // Initialize default users if needed
    initializeDefaultUsers();
    
    // Get users from localStorage
    const usersData = localStorage.getItem(USERS_KEY);
    const passwordsData = localStorage.getItem(PASSWORDS_KEY);
    
    if (!usersData || !passwordsData) {
      console.log('No users found');
      return false;
    }
    
    const users = JSON.parse(usersData);
    const passwords = JSON.parse(passwordsData);
    
    // Find user
    const user = users.find((u: any) => u.username === username);
    
    if (!user) {
      console.log('User not found');
      return false;
    }
    
    // Check if user is active
    if (!user.isActive) {
      console.log('User is inactive');
      return false;
    }
    
    // Verify password
    if (passwords[username] !== password) {
      console.log('Invalid password');
      return false;
    }
    
    console.log('Login successful, creating session');
    
    // Create session
    const session: AuthSession = {
      user: {
        username: user.username,
        fullName: user.fullName,
        role: user.role
      },
      expiresAt: Date.now() + 8 * 60 * 60 * 1000 // 8 hours
    };
    
    // Save to localStorage
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return true;
  } catch (error) {
    console.error('Login error:', error);
    return false;
  }
};

/**
 * Verificar si hay una sesión activa
 * @returns Estado de autenticación
 */
export const isAuthenticated = (): boolean => {
  try {
    // Obtener datos de sesión
    const sessionData = localStorage.getItem(AUTH_KEY);
    
    if (!sessionData) {
      return false;
    }
    
    // Convertir a objeto
    const session: AuthSession = JSON.parse(sessionData);
    
    // Verificar si expiró
    if (session.expiresAt < Date.now()) {
      logout();
      return false;
    }
    
    return true;
  } catch {
    return false;
  }
};

/**
 * Obtener datos del usuario actual
 * @returns Datos del usuario o null si no hay sesión
 */
export const getCurrentUser = (): User | null => {
  try {
    // Obtener datos de sesión
    const sessionData = localStorage.getItem(AUTH_KEY);
    
    if (!sessionData) {
      return null;
    }
    
    // Convertir a objeto
    const session: AuthSession = JSON.parse(sessionData);
    
    // Verificar si expiró
    if (session.expiresAt < Date.now()) {
      logout();
      return null;
    }
    
    return session.user;
  } catch {
    return null;
  }
};

/**
 * Cerrar sesión
 */
export const logout = (): void => {
  localStorage.removeItem(AUTH_KEY);
};
