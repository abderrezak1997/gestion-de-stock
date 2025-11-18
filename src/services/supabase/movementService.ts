import { supabase } from '../../lib/supabase';
import { Movement } from '../../types';
import { updateProductQuantity } from './productService';

/**
 * خدمة الحركات - Supabase
 */

// الحصول على جميع الحركات
export const getAllMovements = async (): Promise<Movement[]> => {
  try {
    const { data, error } = await supabase
      .from('movements')
      .select(`
        *,
        products:product_id(id, name),
        suppliers:supplier_id(id, name),
        clients:client_id(id, name)
      `)
      .order('date', { ascending: false });

    if (error) throw error;

    return (data || []).map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.products?.name || '',
      type: item.type,
      quantity: item.quantity,
      costPrice: item.cost_price,
      sellingPrice: item.selling_price,
      totalAmount: item.total_amount,
      reason: item.notes || '',
      notes: item.notes,
      date: new Date(item.date),
      supplierId: item.supplier_id,
      supplierName: item.suppliers?.name || '',
      clientId: item.client_id,
      clientName: item.clients?.name || '',
      createdAt: item.created_at ? new Date(item.created_at) : undefined,
    }));
  } catch (error) {
    console.error('❌ خطأ في تحميل الحركات:', error);
    throw error;
  }
};

// الحصول على حركة واحدة
export const getMovementById = async (id: string): Promise<Movement | null> => {
  try {
    const { data, error } = await supabase
      .from('movements')
      .select(`
        *,
        products:product_id(id, name),
        suppliers:supplier_id(id, name),
        clients:client_id(id, name)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      productId: data.product_id,
      productName: data.products?.name || '',
      type: data.type,
      quantity: data.quantity,
      costPrice: data.cost_price,
      sellingPrice: data.selling_price,
      totalAmount: data.total_amount,
      reason: data.notes || '',
      notes: data.notes,
      date: new Date(data.date),
      supplierId: data.supplier_id,
      supplierName: data.suppliers?.name || '',
      clientId: data.client_id,
      clientName: data.clients?.name || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحميل الحركة:', error);
    return null;
  }
};

// إضافة حركة جديدة
export const addMovement = async (movement: Omit<Movement, 'id'>): Promise<Movement> => {
  try {
    // حساب المبلغ الإجمالي إذا لم يكن موجوداً
    const totalAmount = movement.totalAmount || (
      movement.type === 'in' && movement.costPrice ? 
      movement.quantity * movement.costPrice : 
      movement.type === 'out' && movement.sellingPrice ? 
      movement.quantity * movement.sellingPrice : 0
    );
    
    const { data, error } = await supabase
      .from('movements')
      .insert([
        {
          product_id: movement.productId,
          type: movement.type,
          quantity: movement.quantity,
          cost_price: movement.costPrice || null,
          selling_price: movement.sellingPrice || null,
          total_amount: totalAmount || null,
          supplier_id: movement.supplierId || null,
          client_id: movement.clientId || null,
          date: movement.date.toISOString(),
          notes: movement.notes || movement.reason || null,
        },
      ])
      .select(`
        *,
        products:product_id(id, name),
        suppliers:supplier_id(id, name),
        clients:client_id(id, name)
      `)
      .single();

    if (error) throw error;

    // تحديث كمية المنتج تلقائياً بناءً على نوع الحركة
    if (movement.type === 'in' || movement.type === 'out' || movement.type === 'adjustment') {
      const product = await supabase
        .from('products')
        .select('quantity')
        .eq('id', movement.productId)
        .single();

      if (product.data) {
        let newQuantity = product.data.quantity;
        
        if (movement.type === 'in') {
          newQuantity += movement.quantity;
        } else if (movement.type === 'out') {
          newQuantity -= movement.quantity;
        } else if (movement.type === 'adjustment') {
          newQuantity = movement.quantity;
        }

        await updateProductQuantity(movement.productId, newQuantity);
      }
    }

    return {
      id: data.id,
      productId: data.product_id,
      productName: data.products?.name || '',
      type: data.type,
      quantity: data.quantity,
      costPrice: data.cost_price,
      sellingPrice: data.selling_price,
      totalAmount: data.total_amount,
      reason: data.notes || '',
      notes: data.notes,
      date: new Date(data.date),
      supplierId: data.supplier_id,
      supplierName: data.suppliers?.name || '',
      clientId: data.client_id,
      clientName: data.clients?.name || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في إضافة الحركة:', error);
    throw error;
  }
};

// تحديث حركة
export const updateMovement = async (id: string, updates: Partial<Movement>): Promise<Movement> => {
  try {
    // الحصول على الحركة القديمة لمعرفة التغييرات
    const oldMovement = await getMovementById(id);
    if (!oldMovement) throw new Error('الحركة غير موجودة');

    const updateData: any = {};
    
    if (updates.productId !== undefined) updateData.product_id = updates.productId;
    if (updates.type !== undefined) updateData.type = updates.type;
    if (updates.quantity !== undefined) updateData.quantity = updates.quantity;
    if (updates.costPrice !== undefined) updateData.cost_price = updates.costPrice;
    if (updates.sellingPrice !== undefined) updateData.selling_price = updates.sellingPrice;
    if (updates.totalAmount !== undefined) updateData.total_amount = updates.totalAmount;
    if (updates.supplierId !== undefined) updateData.supplier_id = updates.supplierId;
    if (updates.clientId !== undefined) updateData.client_id = updates.clientId;
    if (updates.date !== undefined) updateData.date = updates.date.toISOString();
    if (updates.notes !== undefined || updates.reason !== undefined) {
      updateData.notes = updates.notes || updates.reason;
    }

    const { data, error } = await supabase
      .from('movements')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        products:product_id(id, name),
        suppliers:supplier_id(id, name),
        clients:client_id(id, name)
      `)
      .single();

    if (error) throw error;

    // تحديث كمية المنتج إذا تغيرت الكمية أو النوع
    if (updates.quantity !== undefined || updates.type !== undefined) {
      const productId = updates.productId || oldMovement.productId;
      const oldType = oldMovement.type;
      const newType = updates.type || oldMovement.type;
      const oldQuantity = oldMovement.quantity;
      const newQuantity = updates.quantity !== undefined ? updates.quantity : oldMovement.quantity;

      const product = await supabase
        .from('products')
        .select('quantity')
        .eq('id', productId)
        .single();

      if (product.data) {
        let currentQuantity = product.data.quantity;

        // عكس التأثير القديم
        if (oldType === 'in') {
          currentQuantity -= oldQuantity;
        } else if (oldType === 'out') {
          currentQuantity += oldQuantity;
        } else if (oldType === 'adjustment') {
          // لا يمكن عكس adjustment بدون معرفة القيمة السابقة
        }

        // تطبيق التأثير الجديد
        if (newType === 'in') {
          currentQuantity += newQuantity;
        } else if (newType === 'out') {
          currentQuantity -= newQuantity;
        } else if (newType === 'adjustment') {
          currentQuantity = newQuantity;
        }

        await updateProductQuantity(productId, currentQuantity);
      }
    }

    return {
      id: data.id,
      productId: data.product_id,
      productName: data.products?.name || '',
      type: data.type,
      quantity: data.quantity,
      costPrice: data.cost_price,
      sellingPrice: data.selling_price,
      totalAmount: data.total_amount,
      reason: data.notes || '',
      notes: data.notes,
      date: new Date(data.date),
      supplierId: data.supplier_id,
      supplierName: data.suppliers?.name || '',
      clientId: data.client_id,
      clientName: data.clients?.name || '',
      createdAt: data.created_at ? new Date(data.created_at) : undefined,
    };
  } catch (error) {
    console.error('❌ خطأ في تحديث الحركة:', error);
    throw error;
  }
};

// حذف حركة
export const deleteMovement = async (id: string): Promise<void> => {
  try {
    // الحصول على الحركة لمعرفة تأثيرها على الكمية
    const movement = await getMovementById(id);
    if (!movement) throw new Error('الحركة غير موجودة');

    const { error } = await supabase
      .from('movements')
      .delete()
      .eq('id', id);

    if (error) throw error;

    // عكس تأثير الحركة على كمية المنتج
    const product = await supabase
      .from('products')
      .select('quantity')
      .eq('id', movement.productId)
      .single();

    if (product.data) {
      let newQuantity = product.data.quantity;

      if (movement.type === 'in') {
        newQuantity -= movement.quantity;
      } else if (movement.type === 'out') {
        newQuantity += movement.quantity;
      } else if (movement.type === 'adjustment') {
        // لا يمكن عكس adjustment بدون معرفة القيمة السابقة
      }

      await updateProductQuantity(movement.productId, newQuantity);
    }
    
    console.log('✅ تم حذف الحركة بنجاح');
  } catch (error) {
    console.error('❌ خطأ في حذف الحركة:', error);
    throw error;
  }
};

// الحصول على حركات منتج معين
export const getMovementsByProductId = async (productId: string): Promise<Movement[]> => {
  try {
    const { data, error } = await supabase
      .from('movements')
      .select(`
        *,
        products:product_id(id, name),
        suppliers:supplier_id(id, name),
        clients:client_id(id, name)
      `)
      .eq('product_id', productId)
      .order('date', { ascending: false });

    if (error) throw error;

    return (data || []).map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.products?.name || '',
      type: item.type,
      quantity: item.quantity,
      costPrice: item.cost_price,
      sellingPrice: item.selling_price,
      totalAmount: item.total_amount,
      reason: item.notes || '',
      notes: item.notes,
      date: new Date(item.date),
      supplierId: item.supplier_id,
      supplierName: item.suppliers?.name || '',
      clientId: item.client_id,
      clientName: item.clients?.name || '',
      createdAt: item.created_at ? new Date(item.created_at) : undefined,
    }));
  } catch (error) {
    console.error('❌ خطأ في تحميل حركات المنتج:', error);
    throw error;
  }
};

// الحصول على آخر الحركات (بعدد محدد)
export const getLatestMovements = async (limit: number = 10): Promise<Movement[]> => {
  try {
    const { data, error } = await supabase
      .from('movements')
      .select(`
        *,
        products:product_id(id, name),
        suppliers:supplier_id(id, name),
        clients:client_id(id, name)
      `)
      .order('date', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return (data || []).map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.products?.name || '',
      type: item.type,
      quantity: item.quantity,
      costPrice: item.cost_price,
      sellingPrice: item.selling_price,
      totalAmount: item.total_amount,
      reason: item.notes || '',
      notes: item.notes,
      date: new Date(item.date),
      supplierId: item.supplier_id,
      supplierName: item.suppliers?.name || '',
      clientId: item.client_id,
      clientName: item.clients?.name || '',
      createdAt: item.created_at ? new Date(item.created_at) : undefined,
    }));
  } catch (error) {
    console.error('❌ خطأ في تحميل آخر الحركات:', error);
    throw error;
  }
};
