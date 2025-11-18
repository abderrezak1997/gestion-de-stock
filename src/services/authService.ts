import { saveData, getData } from '../utils/localStorage';

// Constants
const AUTH_KEY = 'gestion_stock_auth';
const USERS_KEY = 'gestion_stock_users';

// Types
export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: 'admin' | 'manager' | 'user';
  email?: string;
  avatar?: string;
}

export interface AuthData {
  user: Omit<User, 'password'>;
  token: string;
  expiresAt: Date;
}

/**
 * Initialize default users if none exist
 */
export const initializeUsers = (): void => {
  try {
    const users = getData<User[]>(USERS_KEY, []);
    
    // Only create default users if no users exist
    if (users.length === 0) {
      const defaultUsers: User[] = [
        {
          id: '1',
          username: 'admin',
          password: 'admin123', // In a real app, this would be hashed
          fullName: 'Administrator',
          role: 'admin',
          email: 'admin@example.com'
        },
        {
          id: '2',
          username: 'user',
          password: 'user123', // In a real app, this would be hashed
          fullName: 'Regular User',
          role: 'user',
          email: 'user@example.com'
        }
      ];
      
      saveData(USERS_KEY, defaultUsers);
      console.log('Default users created:', defaultUsers);
      
      // Verify that users were saved correctly
      const savedUsers = getData<User[]>(USERS_KEY, []);
      console.log('Verification - saved users count:', savedUsers.length);
    } else {
      console.log('Users already exist in storage:', users.length);
    }
  } catch (error) {
    console.error('Error initializing users:', error);
  }
};

/**
 * Login a user
 */
export const login = (username: string, password: string): AuthData | null => {
  try {
    console.log('Attempting login for user:', username);
    
    // First, verify we can get users from storage
    const users = getData<User[]>(USERS_KEY, []);
    console.log('Found users in storage:', users.length);
    
    if (users.length === 0) {
      console.warn('No users found in storage, initializing default users');
      initializeUsers();
      // Try again after initialization
      const refreshedUsers = getData<User[]>(USERS_KEY, []);
      console.log('After initialization - users count:', refreshedUsers.length);
    }
    
    // Find matching user
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) {
      console.log('No matching user found for:', username);
      return null;
    }
    
    console.log('Valid user found, creating auth session');
    
    // Create auth session
    const { password: _, ...userWithoutPassword } = user;
    const authData: AuthData = {
      user: userWithoutPassword,
      token: `token_${Math.random().toString(36).substring(2)}`,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000) // 8 hours
    };
    
    // Save to localStorage
    saveData(AUTH_KEY, authData);
    
    // Verify auth data was saved
    const savedAuth = getData<AuthData | null>(AUTH_KEY, null);
    console.log('Auth session saved successfully:', !!savedAuth);
    
    return authData;
  } catch (error) {
    console.error('Error during login process:', error);
    return null;
  }
};

/**
 * Get current auth data
 */
export const getCurrentAuth = (): AuthData | null => {
  try {
    console.log('Checking current authentication state');
    const authData = getData<AuthData | null>(AUTH_KEY, null);
    
    if (!authData) {
      console.log('No active auth session found');
      return null;
    }
    
    // Make sure expiresAt is a valid Date
    let expiresAt: Date;
    if (authData.expiresAt instanceof Date) {
      expiresAt = authData.expiresAt;
    } else {
      try {
        expiresAt = new Date(authData.expiresAt);
      } catch (e) {
        console.error('Invalid expiration date in auth data:', authData.expiresAt);
        logout();
        return null;
      }
    }
    
    // Check if token has expired
    const now = new Date();
    if (expiresAt < now) {
      console.log('Auth session has expired:', expiresAt, 'Current time:', now);
      // Token expired
      logout();
      return null;
    }
    
    console.log('Valid auth session found for user:', authData.user.username);
    return authData;
  } catch (error) {
    console.error('Error checking authentication state:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return getCurrentAuth() !== null;
};

/**
 * Logout user
 */
export const logout = (): void => {
  localStorage.removeItem(AUTH_KEY);
};
