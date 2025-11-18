import { supabase } from '../../lib/supabase';
import { Supplier } from '../../types';

/**
 * خدمة الموردين - Supabase
 */

// الحصول على جميع الموردين
export const getAllSuppliers = async (): Promise<Supplier[]> => {
  try {
    const { data, error } = await supabase
      .from('suppliers')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    return (data || []).map(item => ({
      id: item.id,
      name: item.name,
      email: item.email || '',
      phone: item.phone || '',
      address: item.address || '',
      contact: item.phone || item.email || '', // للتوافق مع الكود القديم
      createdAt: item.created_at ? new Date(item.created_at) : undefined,
      updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
    }));
  } catch (error) {
    console.error('❌ خطأ في تحميل الموردين:', error);
    throw error;
  }
};

// الحصول على مورد واحد
export const getSupplierById = async (id: string): Promise<Supplier | null> => {
  try {
    const { data, error } = await supabase
      .from('suppliers')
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
      contact: data.phone || data.email || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحميل المورد:', error);
    return null;
  }
};

// إضافة مورد جديد
export const addSupplier = async (supplier: Omit<Supplier, 'id'>): Promise<Supplier> => {
  try {
    const { data, error } = await supabase
      .from('suppliers')
      .insert([
        {
          name: supplier.name,
          email: supplier.email || null,
          phone: supplier.phone || null,
          address: supplier.address || null,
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
      contact: data.phone || data.email || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في إضافة المورد:', error);
    throw error;
  }
};

// تحديث مورد
export const updateSupplier = async (id: string, updates: Partial<Supplier>): Promise<Supplier> => {
  try {
    const updateData: any = {};
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.email !== undefined) updateData.email = updates.email;
    if (updates.phone !== undefined) updateData.phone = updates.phone;
    if (updates.address !== undefined) updateData.address = updates.address;

    const { data, error } = await supabase
      .from('suppliers')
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
      contact: data.phone || data.email || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحديث المورد:', error);
    throw error;
  }
};

// حذف مورد
export const deleteSupplier = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('suppliers')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    console.log('✅ تم حذف المورد بنجاح');
  } catch (error) {
    console.error('❌ خطأ في حذف المورد:', error);
    throw error;
  }
};
