import { supabase } from '../../lib/supabase';
import { Category } from '../../types';

/**
 * خدمة الفئات - Supabase
 */

// الحصول على جميع الفئات
export const getAllCategories = async (): Promise<Category[]> => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*, products(count)')
      .order('name', { ascending: true });

    if (error) throw error;

    return (data || []).map(item => ({
      id: item.id,
      name: item.name,
      description: item.description || '',
      productCount: item.products?.[0]?.count || 0,
      createdAt: item.created_at ? new Date(item.created_at) : undefined,
      updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
    }));
  } catch (error) {
    console.error('❌ خطأ في تحميل الفئات:', error);
    throw error;
  }
};

// الحصول على فئة واحدة
export const getCategoryById = async (id: string): Promise<Category | null> => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*, products(count)')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      description: data.description || '',
      productCount: data.products?.[0]?.count || 0,
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحميل الفئة:', error);
    return null;
  }
};

// إضافة فئة جديدة
export const addCategory = async (category: Omit<Category, 'id'>): Promise<Category> => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .insert([
        {
          name: category.name,
          description: category.description || null,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      description: data.description || '',
      productCount: 0,
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في إضافة الفئة:', error);
    throw error;
  }
};

// تحديث فئة
export const updateCategory = async (id: string, updates: Partial<Category>): Promise<Category> => {
  try {
    const updateData: any = {};
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;

    const { data, error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      description: data.description || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
      updatedAt: data.updated_at ? new Date(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحديث الفئة:', error);
    throw error;
  }
};

// حذف فئة
export const deleteCategory = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    console.log('✅ تم حذف الفئة بنجاح');
  } catch (error) {
    console.error('❌ خطأ في حذف الفئة:', error);
    throw error;
  }
};
