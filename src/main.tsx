import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import '@mantine/core/styles.css'
import { initializeStorage, importInitialData, fixDates } from './utils/localStorage'
import { MantineProvider } from '@mantine/core'
import { initializeUsers } from './services/authService'

// Check if this is a fresh load for login debugging
const debugLogin = false; // Set to false to prevent auto-clearing localStorage
if (debugLogin) {
  console.log('DEBUG: Clearing localStorage for fresh login testing');
  localStorage.clear();
}

// تهيئة التخزين المحلي عند بدء التطبيق
console.log('Initializing storage...');
initializeStorage();

// إنشاء المستخدمين الافتراضيين إذا لم يكن هناك مستخدمون
try {
  console.log('Initializing default users from main.tsx');
  initializeUsers();
  
  // Force creating default users for testing
  if (debugLogin) {
    console.log('DEBUG: Forcing user creation for testing');
    localStorage.removeItem('gestion_stock_users');
    initializeUsers();
  }
  console.log('Default users initialization complete');
} catch (error) {
  console.error('Failed to initialize default users:', error);
}

// إصلاح أي مشكلات في تنسيق التواريخ
console.log('Fixing date formats...');
fixDates();

// التحقق من علامة إعادة ضبط البيانات
const dataResetFlag = localStorage.getItem('data_reset_flag');

// تحقق من وجود أي بيانات في localStorage
const hasProducts = localStorage.getItem('gestion_stock_products');
const hasCategories = localStorage.getItem('gestion_stock_categories');
const hasSuppliers = localStorage.getItem('gestion_stock_suppliers');

console.log('حالة البيانات:', {
  dataResetFlag,
  hasProducts: !!hasProducts,
  hasCategories: !!hasCategories,
  hasSuppliers: !!hasSuppliers,
  productsLength: hasProducts ? JSON.parse(hasProducts).length : 0
});

// استيراد البيانات التجريبية الأولية إذا كان التخزين فارغًا
// ⚠️ مهم: إذا كانت علامة data_reset_flag موجودة، لا نستورد البيانات أبداً
const isEmpty = !hasProducts || JSON.parse(hasProducts).length === 0;

// استيراد البيانات فقط إذا لم يكن هناك علامة إعادة ضبط وكانت البيانات فارغة
if (!dataResetFlag && isEmpty) {
  console.log('🔄 البيانات فارغة ولا توجد علامة إعادة ضبط، سيتم استيراد البيانات التجريبية...');
  importInitialData().then(() => {
    console.log('✅ اكتمل استيراد البيانات الأولية');
  }).catch(error => {
    console.error('❌ حدث خطأ أثناء استيراد البيانات:', error);
  });
} else if (dataResetFlag) {
  console.log('⚠️ تم تخطي استيراد البيانات التجريبية بسبب وجود علامة إعادة الضبط');
  console.log('💡 لإعادة تحميل البيانات، اذهب إلى الإعدادات واضغط "إعادة تحميل البيانات"');
} else {
  console.log('✅ البيانات موجودة بالفعل، لا حاجة لاستيراد البيانات التجريبية');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MantineProvider>
      <App />
    </MantineProvider>
  </React.StrictMode>,
)
