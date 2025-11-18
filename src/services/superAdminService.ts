import { supabase } from '../lib/supabase';

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  role: 'admin' | 'manager' | 'user';
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

/**
 * Fetch all users from Supabase
 */
export const fetchUsers = async (): Promise<UserAccount[]> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error in fetchUsers:', error);
    return [];
  }
};

/**
 * Add a new user to Supabase
 */
export const addUser = async (user: Omit<UserAccount, 'id' | 'createdAt'>): Promise<UserAccount | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          username: user.username,
          fullName: user.fullName,
          email: user.email || null,
          role: user.role,
          isActive: user.isActive,
          createdAt: new Date().toISOString(),
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error adding user:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in addUser:', error);
    return null;
  }
};

/**
 * Update an existing user in Supabase
 */
export const updateUser = async (id: string, updates: Partial<UserAccount>): Promise<UserAccount | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating user:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in updateUser:', error);
    return null;
  }
};

/**
 * Delete a user from Supabase
 */
export const deleteUser = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting user:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deleteUser:', error);
    return false;
  }
};

/**
 * Toggle user active status
 */
export const toggleUserStatus = async (id: string, isActive: boolean): Promise<UserAccount | null> => {
  return updateUser(id, { isActive: !isActive });
};

/**
 * Get user by username
 */
export const getUserByUsername = async (username: string): Promise<UserAccount | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (error) {
      console.error('Error fetching user:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in getUserByUsername:', error);
    return null;
  }
};

/**
 * Check if username exists
 */
export const checkUsernameExists = async (username: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .limit(1);

    if (error) {
      console.error('Error checking username:', error);
      return false;
    }

    return (data?.length || 0) > 0;
  } catch (error) {
    console.error('Error in checkUsernameExists:', error);
    return false;
  }
};

/**
 * Get user statistics
 */
export const getUserStatistics = async (): Promise<{
  total: number;
  active: number;
  admins: number;
}> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*');

    if (error) {
      console.error('Error fetching statistics:', error);
      return { total: 0, active: 0, admins: 0 };
    }

    const users = data || [];
    return {
      total: users.length,
      active: users.filter(u => u.isActive).length,
      admins: users.filter(u => u.role === 'admin').length,
    };
  } catch (error) {
    console.error('Error in getUserStatistics:', error);
    return { total: 0, active: 0, admins: 0 };
  }
};
