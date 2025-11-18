export interface Product {
  id: string
  name: string
  description: string
  category: string // اسم الفئة (للعرض)
  categoryId?: string // معرف الفئة (للعلاقة)
  supplier: string // اسم المورد (للعرض)
  supplierId?: string // معرف المورد (للعلاقة)
  barcode?: string // الباركود
  sellingPrice: number // سعر البيع
  quantity: number
  minQuantity: number
  imageUrl?: string
  costPrice?: number
  unit?: string
  // للتوافق مع الكود القديم
  unitPrice?: number // سيكون مساوياً لـ sellingPrice
  createdAt?: Date
  updatedAt?: Date
}

export interface Movement {
  id: string
  productId: string
  productName?: string // اسم المنتج (للعرض)
  type: 'in' | 'out' | 'adjustment' // إضافة، سحب، تعديل
  quantity: number
  costPrice?: number // سعر التكلفة
  sellingPrice?: number // سعر البيع
  totalAmount?: number // المبلغ الإجمالي
  reason?: string // السبب
  notes?: string // ملاحظات
  date: Date
  userId?: string
  userName?: string
  clientId?: string // معرف العميل (للمبيعات)
  clientName?: string // اسم العميل (للعرض)
  supplierId?: string // معرف المورد (للمشتريات)
  supplierName?: string // اسم المورد (للعرض)
  createdAt?: Date
}

export interface Supplier {
  id: string
  name: string
  contact?: string // للتوافق مع الكود القديم
  email?: string
  phone?: string
  address?: string
  createdAt?: Date
  updatedAt?: Date
}

export interface Category {
  id: string
  name: string
  description?: string
  color?: string // للتوافق مع الكود القديم
  productCount?: number // محسوب ديناميكياً
  createdAt?: Date
  updatedAt?: Date
}

export interface Client {
  id: string
  name: string
  company?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  totalPurchases?: number // محسوب ديناميكياً
  createdAt?: Date
  updatedAt?: Date
}

export interface DashboardStats {
  totalProducts: number
  totalValue: number
  lowStock: number
  movements: number
}
