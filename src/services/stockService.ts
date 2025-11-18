import { v4 as uuidv4 } from 'uuid';
import { 
  Product, 
  Category, 
  Supplier, 
  Client, 
  Movement 
} from '../types';
import { saveData, getData, STORAGE_KEYS } from '../utils/localStorage';

// ---------------------------
// خدمات إدارة المنتجات
// ---------------------------

/**
 * الحصول على جميع المنتجات
 */
export const getAllProducts = (): Product[] => {
  return getData<Product[]>(STORAGE_KEYS.PRODUCTS, []);
};

/**
 * الحصول على منتج بواسطة المعرّف
 */
export const getProductById = (id: string): Product | undefined => {
  const products = getAllProducts();
  return products.find(product => product.id === id);
};

/**
 * إضافة منتج جديد
 */
export const addProduct = (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
  const products = getAllProducts();
  const now = new Date();
  
  const newProduct: Product = {
    ...product,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now
  };
  
  products.push(newProduct);
  saveData(STORAGE_KEYS.PRODUCTS, products);
  
  return newProduct;
};

/**
 * تحديث منتج
 */
export const updateProduct = (id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>): Product | null => {
  const products = getAllProducts();
  const index = products.findIndex(product => product.id === id);
  
  if (index === -1) {
    return null;
  }
  
  products[index] = {
    ...products[index],
    ...updates,
    updatedAt: new Date()
  };
  
  saveData(STORAGE_KEYS.PRODUCTS, products);
  return products[index];
};

/**
 * حذف منتج
 */
export const deleteProduct = (id: string): boolean => {
  const products = getAllProducts();
  const filteredProducts = products.filter(product => product.id !== id);
  
  if (filteredProducts.length === products.length) {
    return false;
  }
  
  saveData(STORAGE_KEYS.PRODUCTS, filteredProducts);
  return true;
};

/**
 * البحث عن منتجات
 */
export const searchProducts = (query: string): Product[] => {
  const products = getAllProducts();
  const lowercaseQuery = query.toLowerCase();
  
  return products.filter(product => 
    product.name.toLowerCase().includes(lowercaseQuery) || 
    product.description.toLowerCase().includes(lowercaseQuery)
  );
};

// ---------------------------
// خدمات إدارة الفئات
// ---------------------------

/**
 * الحصول على جميع الفئات
 */
export const getAllCategories = (): Category[] => {
  return getData<Category[]>(STORAGE_KEYS.CATEGORIES, []);
};

/**
 * إضافة فئة جديدة
 */
export const addCategory = (category: Omit<Category, 'id'>): Category => {
  const categories = getAllCategories();
  
  const newCategory: Category = {
    ...category,
    id: uuidv4()
  };
  
  categories.push(newCategory);
  saveData(STORAGE_KEYS.CATEGORIES, categories);
  
  return newCategory;
};

/**
 * تحديث فئة
 */
export const updateCategory = (id: string, updates: Partial<Omit<Category, 'id'>>): Category | null => {
  const categories = getAllCategories();
  const index = categories.findIndex(category => category.id === id);
  
  if (index === -1) {
    return null;
  }
  
  categories[index] = {
    ...categories[index],
    ...updates
  };
  
  saveData(STORAGE_KEYS.CATEGORIES, categories);
  return categories[index];
};

/**
 * حذف فئة
 */
export const deleteCategory = (id: string): boolean => {
  const categories = getAllCategories();
  const filteredCategories = categories.filter(category => category.id !== id);
  
  if (filteredCategories.length === categories.length) {
    return false;
  }
  
  saveData(STORAGE_KEYS.CATEGORIES, filteredCategories);
  return true;
};

// ---------------------------
// خدمات إدارة الموردين
// ---------------------------

/**
 * الحصول على جميع الموردين
 */
export const getAllSuppliers = (): Supplier[] => {
  return getData<Supplier[]>(STORAGE_KEYS.SUPPLIERS, []);
};

/**
 * إضافة مورد جديد
 */
export const addSupplier = (supplier: Omit<Supplier, 'id' | 'createdAt'>): Supplier => {
  const suppliers = getAllSuppliers();
  
  const newSupplier: Supplier = {
    ...supplier,
    id: uuidv4(),
    createdAt: new Date()
  };
  
  suppliers.push(newSupplier);
  saveData(STORAGE_KEYS.SUPPLIERS, suppliers);
  
  return newSupplier;
};

/**
 * تحديث مورد
 */
export const updateSupplier = (id: string, updates: Partial<Omit<Supplier, 'id' | 'createdAt'>>): Supplier | null => {
  const suppliers = getAllSuppliers();
  const index = suppliers.findIndex(supplier => supplier.id === id);
  
  if (index === -1) {
    return null;
  }
  
  suppliers[index] = {
    ...suppliers[index],
    ...updates
  };
  
  saveData(STORAGE_KEYS.SUPPLIERS, suppliers);
  return suppliers[index];
};

/**
 * حذف مورد
 */
export const deleteSupplier = (id: string): boolean => {
  const suppliers = getAllSuppliers();
  const filteredSuppliers = suppliers.filter(supplier => supplier.id !== id);
  
  if (filteredSuppliers.length === suppliers.length) {
    return false;
  }
  
  saveData(STORAGE_KEYS.SUPPLIERS, filteredSuppliers);
  return true;
};

// ---------------------------
// خدمات إدارة العملاء
// ---------------------------

/**
 * الحصول على جميع العملاء
 */
export const getAllClients = (): Client[] => {
  return getData<Client[]>(STORAGE_KEYS.CLIENTS, []);
};

/**
 * إضافة عميل جديد
 */
export const addClient = (client: Omit<Client, 'id' | 'createdAt'>): Client => {
  const clients = getAllClients();
  
  const newClient: Client = {
    ...client,
    id: uuidv4(),
    createdAt: new Date()
  };
  
  clients.push(newClient);
  saveData(STORAGE_KEYS.CLIENTS, clients);
  
  return newClient;
};

/**
 * تحديث عميل
 */
export const updateClient = (id: string, updates: Partial<Omit<Client, 'id' | 'createdAt'>>): Client | null => {
  const clients = getAllClients();
  const index = clients.findIndex(client => client.id === id);
  
  if (index === -1) {
    return null;
  }
  
  clients[index] = {
    ...clients[index],
    ...updates
  };
  
  saveData(STORAGE_KEYS.CLIENTS, clients);
  return clients[index];
};

/**
 * حذف عميل
 */
export const deleteClient = (id: string): boolean => {
  const clients = getAllClients();
  const filteredClients = clients.filter(client => client.id !== id);
  
  if (filteredClients.length === clients.length) {
    return false;
  }
  
  saveData(STORAGE_KEYS.CLIENTS, filteredClients);
  return true;
};

// ---------------------------
// خدمات إدارة الحركات
// ---------------------------

/**
 * الحصول على جميع الحركات
 */
export const getAllMovements = (): Movement[] => {
  return getData<Movement[]>(STORAGE_KEYS.MOVEMENTS, []);
};

/**
 * إضافة حركة جديدة
 */
export const addMovement = (movement: Omit<Movement, 'id'>): Movement => {
  const movements = getAllMovements();
  
  // التأكد من أن التاريخ هو كائن Date صالح
  let movementDate: Date;
  if (movement.date instanceof Date) {
    movementDate = movement.date;
  } else {
    try {
      movementDate = new Date(movement.date);
    } catch (e) {
      movementDate = new Date();
      console.error('Invalid date format, using current date', e);
    }
  }
  
  const newMovement: Movement = {
    ...movement,
    date: movementDate,
    id: uuidv4()
  };
  
  // تحديث كمية المنتج
  updateProductQuantity(movement.productId, movement.quantity, movement.type);
  
  movements.push(newMovement);
  saveData(STORAGE_KEYS.MOVEMENTS, movements);
  console.log('Added movement:', newMovement);
  
  return newMovement;
};

/**
 * تحديث كمية المنتج بناءً على الحركة
 */
const updateProductQuantity = (productId: string, quantity: number, type: 'in' | 'out' | 'adjustment'): void => {
  const product = getProductById(productId);
  
  if (product) {
    let newQuantity = product.quantity;

    if (type === 'in') {
      newQuantity = product.quantity + quantity;
    } else if (type === 'out') {
      newQuantity = product.quantity - quantity;
    } else if (type === 'adjustment') {
      // في حالة التعديل، نعتبر الكمية الجديدة هي القيمة المعطاة
      newQuantity = quantity;
    }
    
    updateProduct(productId, { quantity: newQuantity });
  }
};

// ---------------------------
// خدمات لوحة التحكم
// ---------------------------

/**
 * الحصول على إحصائيات لوحة التحكم
 */
export interface DashboardStatsData {
  totalProducts: number;
  totalValue: number;
  lowStock: number;
  totalMovements: number;
  recentMovements: Movement[];
  lowStockProducts: Product[];
  categoryDistribution: Array<{name: string; value: number; color: string}>;
  movementsByMonth: Array<{month: string; in: number; out: number}>;
}

export const getDashboardStats = (): DashboardStatsData => {
  const products = getAllProducts();
  const movements = getAllMovements();
  const categories = getAllCategories();
  
  // حساب الإحصائيات الأساسية
  const totalProducts = products.length;
  const totalValue = products.reduce(
    (sum, product) => sum + product.quantity * (product.sellingPrice ?? product.unitPrice ?? 0),
    0
  );
  const lowStockProducts = products.filter(
    (product) => product.quantity < product.minQuantity
  );
  const totalMovements = movements.length;
  
  // الحركات الأخيرة
  const recentMovements = [...movements]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
  
  // توزيع المنتجات حسب الفئات
  const categoryCounts = products.reduce((acc, product) => {
    const category = product.category;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category]++;
    return acc;
  }, {} as Record<string, number>);
  
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6366F1'];
  
  const categoryDistribution = Object.entries(categoryCounts).map(([name, value], index) => {
    const categoryObj = categories.find(c => c.name === name);
    return {
      name,
      value,
      color: categoryObj?.color || colors[index % colors.length]
    };
  });
  
  // الحركات حسب الأشهر
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  
  // تجهيز بيانات الأشهر الستة الأخيرة للعرض
  const last6MonthsData = [];
  
  // تجميع الحركات حسب الشهر
  const movementsByMonthMap: Record<string, { in: number, out: number }> = {};
  
  // تحويل جميع تواريخ الحركات إلى مفتاح الشهر/السنة
  movements.forEach(movement => {
    try {
      let moveDate: Date;
      
      if (movement.date instanceof Date) {
        moveDate = movement.date;
      } else {
        moveDate = new Date(movement.date);
      }
      
      if (isNaN(moveDate.getTime())) {
        console.error('Invalid date:', movement.date);
        return;
      }
      
      // إنشاء مفتاح بتنسيق شهر-سنة
      const monthKey = `${moveDate.getMonth()}-${moveDate.getFullYear()}`;
      
      // إنشاء بيانات الشهر إذا لم تكن موجودة
      if (!movementsByMonthMap[monthKey]) {
        movementsByMonthMap[monthKey] = {
          in: 0,
          out: 0
        };
      }
      
      // إضافة كمية الحركة إلى الشهر المناسب
      if (movement.type === 'in') {
        movementsByMonthMap[monthKey].in += movement.quantity;
      } else {
        movementsByMonthMap[monthKey].out += movement.quantity;
      }
    } catch (err) {
      console.error('Error processing movement:', err, movement);
    }
  });
  
  // إنشاء مصفوفة الأشهر الستة الأخيرة
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1); // ضبط إلى اليوم الأول من الشهر
    d.setMonth(d.getMonth() - i);
    
    const monthIdx = d.getMonth();
    const year = d.getFullYear();
    const monthKey = `${monthIdx}-${year}`;
    
    // إنشاء بيانات الشهر للعرض
    last6MonthsData.push({
      month: months[monthIdx],
      in: movementsByMonthMap[monthKey]?.in || 0,
      out: movementsByMonthMap[monthKey]?.out || 0
    });
  }
  
  // استخدام البيانات التي تم إنشاؤها
  const movementsByMonth = last6MonthsData;
  
  // إضافة شهر السنة للتفاصيل
  console.log('Chart data:', movementsByMonth);
  
  return {
    totalProducts,
    totalValue,
    lowStock: lowStockProducts.length,
    totalMovements,
    recentMovements,
    lowStockProducts,
    categoryDistribution,
    movementsByMonth
  };
};
