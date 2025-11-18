import { supabase } from '../../lib/supabase';
import { Client } from '../../types';

/**
 * خدمة العملاء - Supabase
 */

// الحصول على جميع العملاء
export const getAllClients = async (): Promise<Client[]> => {
  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    return (data || []).map(item => ({
      id: item.id,
      name: item.name,
      email: item.email || '',
      phone: item.phone || '',
      address: item.address || '',
      createdAt: item.created_at ? new Date(item.created_at) : undefined,
      updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
    }));
  } catch (error) {
    console.error('❌ خطأ في تحميل العملاء:', error);
    throw error;
  }
};

// الحصول على عميل واحد
export const getClientById = async (id: string): Promise<Client | null> => {
  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      email: data.email || '',
      phone: data.phone || '',
      address: data.address || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحميل العميل:', error);
    return null;
  }
};

// إضافة عميل جديد
export const addClient = async (client: Omit<Client, 'id'>): Promise<Client> => {
  try {
    const { data, error } = await supabase
      .from('clients')
      .insert([
        {
          name: client.name,
          email: client.email || null,
          phone: client.phone || null,
          address: client.address || null,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      email: data.email || '',
      phone: data.phone || '',
      address: data.address || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في إضافة العميل:', error);
    throw error;
  }
};

// تحديث عميل
export const updateClient = async (id: string, updates: Partial<Client>): Promise<Client> => {
  try {
    const updateData: any = {};
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.email !== undefined) updateData.email = updates.email;
    if (updates.phone !== undefined) updateData.phone = updates.phone;
    if (updates.address !== undefined) updateData.address = updates.address;

    const { data, error } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      email: data.email || '',
      phone: data.phone || '',
      address: data.address || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحديث العميل:', error);
    throw error;
  }
};

// حذف عميل
export const deleteClient = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    console.log('✅ تم حذف العميل بنجاح');
  } catch (error) {
    console.error('❌ خطأ في حذف العميل:', error);
    throw error;
  }
};
