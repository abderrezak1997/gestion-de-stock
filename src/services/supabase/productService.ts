import { supabase } from '../../lib/supabase';
import { Product } from '../../types';

/**
 * خدمة المنتجات - Supabase
 */

// تحويل بيانات المنتج من قاعدة البيانات إلى النوع النهائي
const mapDbProductToProduct = (item: any): Product => {
  const sellingPrice = parseFloat(item.selling_price || '0');
  
  return {
    id: item.id,
    name: item.name,
    description: item.description || '',
    category: item.category?.name || '',
    categoryId: item.category_id,
    supplier: item.supplier?.name || '',
    supplierId: item.supplier_id,
    barcode: item.barcode || '',
    sellingPrice: sellingPrice,
    quantity: item.quantity || 0,
    minQuantity: item.min_quantity || 0,
    imageUrl: item.image_url,
    // للتوافق مع الكود القديم
    unitPrice: sellingPrice,
    createdAt: item.created_at ? new Date(item.created_at) : undefined,
    updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
  };
};

// الحصول على جميع المنتجات
export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name),
        supplier:suppliers(id, name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // تحويل البيانات من Supabase إلى Product type
    return (data || []).map(item => mapDbProductToProduct(item));
  } catch (error) {
    console.error('❌ خطأ في تحميل المنتجات:', error);
    throw error;
  }
};

// الحصول على منتج واحد
export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name),
        supplier:suppliers(id, name)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    return mapDbProductToProduct(data);
  } catch (error) {
    console.error('❌ خطأ في تحميل المنتج:', error);
    return null;
  }
};

// إضافة منتج جديد
export const addProduct = async (product: Omit<Product, 'id'>): Promise<Product> => {
  try {
    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name: product.name,
          description: product.description,
          category_id: product.categoryId,
          supplier_id: product.supplierId,
          barcode: product.barcode || null,
          selling_price: product.sellingPrice,
          quantity: product.quantity,
          min_quantity: product.minQuantity,
          image_url: product.imageUrl,
        },
      ])
      .select(`
        *,
        category:categories(id, name),
        supplier:suppliers(id, name)
      `)
      .single();

    if (error) throw error;

    return mapDbProductToProduct(data);
  } catch (error) {
    console.error('❌ خطأ في إضافة المنتج:', error);
    throw error;
  }
};

// تحديث منتج
export const updateProduct = async (id: string, updates: Partial<Product>): Promise<Product> => {
  try {
    const updateData: any = {};
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.categoryId !== undefined) updateData.category_id = updates.categoryId;
    if (updates.supplierId !== undefined) updateData.supplier_id = updates.supplierId;
    if (updates.barcode !== undefined) updateData.barcode = updates.barcode;
    if (updates.sellingPrice !== undefined) updateData.selling_price = updates.sellingPrice;
    if (updates.quantity !== undefined) updateData.quantity = updates.quantity;
    if (updates.minQuantity !== undefined) updateData.min_quantity = updates.minQuantity;
    if (updates.imageUrl !== undefined) updateData.image_url = updates.imageUrl;

    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        category:categories(id, name),
        supplier:suppliers(id, name)
      `)
      .single();

    if (error) throw error;

    return mapDbProductToProduct(data);
  } catch (error) {
    console.error('❌ خطأ في تحديث المنتج:', error);
    throw error;
  }
};

// حذف منتج
export const deleteProduct = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    console.log('✅ تم حذف المنتج بنجاح');
  } catch (error) {
    console.error('❌ خطأ في حذف المنتج:', error);
    throw error;
  }
};

// البحث عن المنتجات
export const searchProducts = async (query: string): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name),
        supplier:suppliers(id, name)
      `)
      .or(`name.ilike.%${query}%,barcode.ilike.%${query}%,description.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(item => mapDbProductToProduct(item));
  } catch (error) {
    console.error('❌ خطأ في البحث عن المنتجات:', error);
    throw error;
  }
};

// تحديث كمية المنتج
export const updateProductQuantity = async (id: string, quantity: number): Promise<void> => {
  try {
    const { error } = await supabase
      .from('products')
      .update({ quantity })
      .eq('id', id);

    if (error) throw error;
    
    console.log('✅ تم تحديث الكمية بنجاح');
  } catch (error) {
    console.error('❌ خطأ في تحديث الكمية:', error);
    throw error;
  }
};

// استيراد البيانات الأولية
export const importInitialProducts = async (products: Omit<Product, 'id'>[]): Promise<void> => {
  try {
    // تحويل المنتجات إلى الصيغة المتوافقة مع Supabase
    const productsToInsert = products.map(product => ({
      name: product.name,
      description: product.description || '',
      category_id: product.categoryId,
      supplier_id: product.supplierId,
      barcode: product.barcode || null,
      selling_price: product.sellingPrice || product.unitPrice || 0,
      quantity: product.quantity || 0,
      min_quantity: product.minQuantity || 0,
      image_url: product.imageUrl || null,
    }));
    
    const { error } = await supabase
      .from('products')
      .insert(productsToInsert);

    if (error) throw error;
    
    console.log(`✅ تم استيراد ${productsToInsert.length} منتج بنجاح`);
  } catch (error) {
    console.error('❌ خطأ في استيراد المنتجات:', error);
    throw error;
  }
};
