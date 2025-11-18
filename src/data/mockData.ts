import { Product, Movement, Supplier, Category, Client } from '../types'

// منتجات تجريبية للتطبيق
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'لابتوب HP Pavilion',
    description: 'حاسوب محمول مناسب للاستخدام اليومي والعمل المكتبي',
    category: 'أجهزة كمبيوتر',
    supplier: 'HP',
    quantity: 15,
    minQuantity: 5,
    sellingPrice: 85000,
    unitPrice: 85000,
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2023-01-15')
  },
  {
    id: '2',
    name: 'هاتف Samsung Galaxy S22',
    description: 'هاتف ذكي من الجيل الجديد مع كاميرا متطورة',
    category: 'هواتف ذكية',
    supplier: 'Samsung',
    quantity: 8,
    minQuantity: 3,
    sellingPrice: 120000,
    unitPrice: 120000,
    createdAt: new Date('2023-02-20'),
    updatedAt: new Date('2023-03-15')
  },
  {
    id: '3',
    name: 'شاشة LG 27 بوصة',
    description: 'شاشة كمبيوتر عالية الدقة مناسبة للعمل المكتبي والألعاب',
    category: 'شاشات',
    supplier: 'LG',
    quantity: 12,
    minQuantity: 4,
    sellingPrice: 45000,
    unitPrice: 45000,
    createdAt: new Date('2023-03-10'),
    updatedAt: new Date('2023-03-10')
  }
];

// فئات تجريبية
export const mockCategories: Category[] = [
  {
    id: '1',
    name: 'أجهزة كمبيوتر',
    description: 'أجهزة كمبيوتر محمولة ومكتبية',
    color: '#3498db',
    productCount: 15
  },
  {
    id: '2',
    name: 'هواتف ذكية',
    description: 'هواتف ذكية من مختلف الشركات',
    color: '#e74c3c',
    productCount: 8
  },
  {
    id: '3',
    name: 'شاشات',
    description: 'شاشات للكمبيوتر والتلفاز',
    color: '#2ecc71',
    productCount: 12
  }
];

// موردين تجريبيين
export const mockSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'HP',
    contact: 'محمد علي',
    email: 'contact@hp-dz.com',
    phone: '0551234567',
    address: 'الجزائر العاصمة',
    createdAt: new Date('2022-10-15')
  },
  {
    id: '2',
    name: 'Samsung',
    contact: 'أحمد محمود',
    email: 'info@samsung-algeria.com',
    phone: '0661234567',
    address: 'وهران',
    createdAt: new Date('2022-11-20')
  },
  {
    id: '3',
    name: 'LG',
    contact: 'سارة مراد',
    email: 'contact@lg-dz.com',
    phone: '0771234567',
    address: 'قسنطينة',
    createdAt: new Date('2023-01-05')
  }
];

// عملاء تجريبيين
export const mockClients: Client[] = [
  {
    id: '1',
    name: 'شركة الفا للتكنولوجيا',
    company: 'الفا تك',
    email: 'contact@alpha-tech.dz',
    phone: '0551234567',
    address: 'حي العربي بن مهيدي',
    city: 'الجزائر العاصمة',
    totalPurchases: 350000,
    createdAt: new Date('2023-01-10')
  },
  {
    id: '2',
    name: 'مؤسسة النور التعليمية',
    company: 'النور',
    email: 'info@nour-edu.dz',
    phone: '0661234567',
    address: 'شارع الاستقلال',
    city: 'وهران',
    totalPurchases: 125000,
    createdAt: new Date('2023-02-15')
  },
  {
    id: '3',
    name: 'صيدلية الشفاء',
    company: 'الشفاء',
    email: 'contact@chifa-pharma.dz',
    phone: '0771234567',
    address: 'حي بوذراع',
    city: 'قسنطينة',
    totalPurchases: 75000,
    createdAt: new Date('2023-03-05')
  }
];

// حركات مخزون تجريبية
export const mockMovements: Movement[] = [
  {
    id: '1',
    productId: '1',
    productName: 'لابتوب HP Pavilion',
    type: 'in',
    quantity: 10,
    reason: 'شراء مخزون جديد',
    date: new Date('2023-01-15'),
    userId: 'user1',
    userName: 'مدير المخزن'
  },
  {
    id: '2',
    productId: '2',
    productName: 'هاتف Samsung Galaxy S22',
    type: 'in',
    quantity: 5,
    reason: 'شراء مخزون جديد',
    date: new Date('2023-02-20'),
    userId: 'user1',
    userName: 'مدير المخزن'
  },
  {
    id: '3',
    productId: '1',
    productName: 'لابتوب HP Pavilion',
    type: 'out',
    quantity: 2,
    reason: 'بيع للعميل الفا تك',
    date: new Date('2023-02-25'),
    userId: 'user2',
    userName: 'مسؤول المبيعات'
  }
]
