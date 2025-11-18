export default {
  // General
  appName: 'إدارة المخزون',
  
  // Navigation
  dashboard: 'لوحة التحكم',
  products: 'المنتجات',
  categories: 'الفئات',
  suppliers: 'الموردون',
  clients: 'العملاء',
  movements: 'الحركات',
  reports: 'التقارير',
  settings: 'الإعدادات',
  
  // Actions
  add: 'إضافة',
  edit: 'تعديل',
  delete: 'حذف',
  save: 'حفظ',
  cancel: 'إلغاء',
  search: 'بحث',
  filter: 'تصفية',
  
  // Product related
  productName: 'اسم المنتج',
  productDescription: 'الوصف',
  productCategory: 'الفئة',
  productSupplier: 'المورد',
  productPrice: 'سعر الوحدة',
  productQuantity: 'الكمية',
  productMinQuantity: 'الحد الأدنى للكمية',
  productAddNew: 'منتج جديد',
  productEdit: 'تعديل المنتج',
  productDetails: 'تفاصيل المنتج',
  productInStock: 'متوفر في المخزون',
  productLowStock: 'مخزون منخفض',
  
  // Category related
  categoryName: 'اسم الفئة',
  categoryDescription: 'الوصف',
  categoryColor: 'اللون',
  categoryAddNew: 'فئة جديدة',
  categoryEdit: 'تعديل الفئة',
  
  // Supplier related
  supplierName: 'اسم المورد',
  supplierContact: 'جهة الاتصال',
  supplierEmail: 'البريد الإلكتروني',
  supplierPhone: 'الهاتف',
  supplierAddress: 'العنوان',
  supplierAddNew: 'مورد جديد',
  supplierEdit: 'تعديل المورد',
  
  // Client related
  clientName: 'اسم العميل',
  clientCompany: 'الشركة',
  clientEmail: 'البريد الإلكتروني',
  clientPhone: 'الهاتف',
  clientAddress: 'العنوان',
  clientCity: 'المدينة',
  clientAddNew: 'عميل جديد',
  clientEdit: 'تعديل العميل',
  
  // Movement related
  movementType: 'نوع الحركة',
  movementProduct: 'المنتج',
  movementQuantity: 'الكمية',
  movementReason: 'السبب',
  movementDate: 'التاريخ',
  movementUser: 'المستخدم',
  movementIn: 'دخول للمخزن',
  movementOut: 'خروج من المخزن',
  movementAddNew: 'حركة جديدة',
  movementSupplier: 'المورد',
  movementClient: 'العميل',
  movementAll: 'الكل',
  movementEntries: 'المدخلات',
  movementExits: 'المخرجات',
  selectProduct: 'اختر منتجاً',
  selectSupplier: 'اختر مورداً',
  selectClient: 'اختر عميلاً',
  stock: 'المخزون',
  
  // Messages
  successfulSave: 'تم الحفظ بنجاح',
  successfulDelete: 'تم الحذف بنجاح',
  successfulUpdate: 'تم التحديث بنجاح',
  confirmDelete: 'هل أنت متأكد من حذف هذا العنصر؟',
  fillRequired: 'يرجى ملء جميع الحقول المطلوبة',
  selectClientRequired: 'يرجى اختيار عميل للخروج من المخزن',
  selectSupplierRequired: 'يرجى اختيار مورد للدخول إلى المخزن',
  errorLoading: 'خطأ أثناء تحميل البيانات',
  errorSaving: 'خطأ أثناء الحفظ',
  
  // Language
  language: 'اللغة',
  languageFrench: 'الفرنسية',
  languageArabic: 'العربية',
  
  // Authentication
  login: 'تسجيل الدخول',
  logout: 'تسجيل الخروج',
  username: 'اسم المستخدم',
  password: 'كلمة المرور',
  rememberMe: 'تذكرني',
  forgotPassword: 'نسيت كلمة المرور؟',
  loginSuccess: 'تم تسجيل الدخول بنجاح',
  logoutSuccess: 'تم تسجيل الخروج بنجاح',
  invalidCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة',
  loginError: 'حدث خطأ أثناء تسجيل الدخول',
  loginToAccessDashboard: 'قم بتسجيل الدخول للوصول إلى لوحة التحكم',
  enterUsername: 'أدخل اسم المستخدم',
  enterPassword: 'أدخل كلمة المرور',
  
  // Data Backup & Restore
  dataManagement: 'إدارة البيانات',
  exportData: 'تصدير البيانات',
  importData: 'استيراد البيانات',
  backupData: 'نسخ احتياطي',
  restoreData: 'استعادة البيانات',
  resetData: 'حذف جميع البيانات',
  dataExported: 'تم تصدير البيانات بنجاح',
  dataImported: 'تم استيراد البيانات بنجاح',
  dataDeleted: 'تم حذف جميع البيانات بنجاح',
  dataExportError: 'خطأ في تصدير البيانات',
  dataImportError: 'خطأ في استيراد البيانات',
  dataDeleteError: 'خطأ في حذف البيانات',
  selectFileToImport: 'اختر ملف للاستيراد',
  importConfirm: 'سيتم استبدال البيانات الحالية. هل أنت متأكد؟',
  deleteConfirm: 'سيتم حذف جميع بيانات النظام. لا يمكن التراجع عن هذه العملية. هل أنت متأكد؟',
  confirm: 'تأكيد',
  
  // Dashboard
  totalProducts: 'إجمالي المنتجات',
  stockValue: 'قيمة المخزون',
  lowStock: 'مخزون منخفض',
  totalCategories: 'إجمالي الفئات',
  totalSuppliers: 'إجمالي الموردين',
  totalClients: 'إجمالي العملاء',
  recentMovements: 'آخر الحركات',
  stockTrend: 'اتجاه المخزون',
  categoryDistribution: 'توزيع الفئات',
  
  // Reports
  reportsAndStatistics: 'التقارير والإحصائيات',
  comprehensiveAnalysis: 'تحليل شامل لبيانات المخزون',
  exportReport: 'تصدير التقرير',
  fromDate: 'من تاريخ',
  toDate: 'إلى تاريخ',
  totalStockValue: 'قيمة المخزون الإجمالية',
  totalIn: 'إجمالي الداخل',
  totalOut: 'إجمالي الخارج',
  monthlyMovements: 'الحركات الشهرية',
  topProducts: 'أفضل المنتجات',
  topProductsDetailed: 'أفضل المنتجات تفصيلياً',
  valueDistributionByCategory: 'توزيع القيمة حسب الفئات',
  quantity: 'الكمية',
  totalValue: 'القيمة الإجمالية',
  noDataToDisplay: 'لا توجد بيانات للعرض',
  noRecentMovements: 'لا توجد حركات حديثة',
  reportExportedSuccessfully: 'تم تصدير التقرير بنجاح',
  
  // Movement types
  movementAdjustment: 'تعديل',
  movementTypeIn: 'إضافة',
  movementTypeOut: 'سحب',
  
  // Common
  loading: 'جاري التحميل...',
  failedToLoadData: 'فشل في تحميل البيانات',
  overview: 'نظرة عامة',
  activity: 'النشاط',
  
  // Settings
  cloudDatabase: 'قاعدة البيانات السحابية (Supabase)',
  connectedToSupabase: 'متصل بـ Supabase',
  appNowWorksDirectly: 'التطبيق يعمل الآن مع قاعدة البيانات السحابية مباشرة.',
  allDataSavedInCloud: 'جميع البيانات محفوظة في السحابة',
  automaticBackup: 'نسخ احتياطي تلقائي',
  unlimitedStorage: 'مساحة تخزين غير محدودة',
  advancedSecurity: 'أمان متقدم',
  
  // Units and currency
  currency: 'دج',
  piece: 'قطعة',
  pieces: 'قطع',
  
  // Form fields and labels
  fieldName: 'الاسم',
  fieldDescription: 'الوصف',
  fieldCategory: 'الفئة',
  fieldSupplier: 'المورد',
  fieldQuantity: 'الكمية',
  sellingPrice: 'سعر البيع',
  unitPrice: 'سعر الوحدة',
  barcode: 'الرمز الشريطي',
  imageUrl: 'رابط الصورة',
  email: 'البريد الإلكتروني',
  phone: 'الهاتف',
  address: 'العنوان',
  company: 'الشركة',
  city: 'المدينة',
  color: 'اللون',
  contact: 'جهة الاتصال',
  reason: 'السبب',
  notes: 'الملاحظات',
  date: 'التاريخ',
  user: 'المستخدم',
  
  // Modal titles
  addNewProduct: 'إضافة منتج جديد',
  editProduct: 'تعديل المنتج',
  addNewCategory: 'إضافة فئة جديدة',
  editCategory: 'تعديل الفئة',
  addNewSupplier: 'إضافة مورد جديد',
  editSupplier: 'تعديل المورد',
  addNewClient: 'إضافة عميل جديد',
  editClient: 'تعديل العميل',
  addNewMovement: 'إضافة حركة جديدة',
  
  // Placeholders
  enterProductName: 'أدخل اسم المنتج',
  enterDescription: 'أدخل الوصف',
  enterCategory: 'أدخل الفئة',
  enterSupplier: 'أدخل المورد',
  enterQuantity: 'أدخل الكمية',
  enterPrice: 'أدخل السعر',
  enterEmail: 'أدخل البريد الإلكتروني',
  enterPhone: 'أدخل رقم الهاتف',
  enterAddress: 'أدخل العنوان',
  
  // Required field indicator
  required: 'مطلوب',
  
  // Buttons
  buttonAdd: 'إضافة',
  buttonUpdate: 'تحديث',
  buttonSave: 'حفظ',
  buttonDelete: 'حذف',
  buttonEdit: 'تعديل',
  buttonClose: 'إغلاق',
  
  // Empty state messages
  noSuppliersAvailable: 'لا توجد موردين متاحين',
  noClientsAvailable: 'لا توجد عملاء متاحين',
  noCategoriesAvailable: 'لا توجد فئات متاحة',
  noProductsAvailable: 'لا توجد منتجات متاحة',
  noMovementsAvailable: 'لا توجد حركات مخزون متاحة',
  
  // Search suggestions
  tryDifferentSearchOrAdd: 'جرب البحث بكلمات مختلفة أو أضف عناصر جديدة',
  
  // Additional form labels
  // productMinQuantity: 'الحد الأدنى', // مكرر مع productMinQuantity في قسم المنتجات
  // movementProduct: 'المنتج', // مكرر مع movementProduct في قسم الحركات
  
  // Specific placeholders
  enterSupplierName: 'أدخل اسم المورد',
  enterClientName: 'أدخل اسم العميل',
  
  // Movement form
  // selectProduct: 'اختر المنتج', // مكرر مع selectProduct في قسم الحركات
  currentStock: 'المخزون الحالي',
  // movementType: 'نوع الحركة', // مكرر مع movementType في قسم الحركات
  addStock: 'إضافة مخزون',
  removeStock: 'سحب مخزون',
  adjustStock: 'تعديل مخزون',
  client: 'العميل',
  selectClientOptional: 'اختر العميل (اختياري)',
  selectSupplierOptional: 'اختر المورد (اختياري)',
  // movementReason: 'سبب الحركة...', // مكرر مع movementReason في قسم الحركات
  additionalNotes: 'ملاحظات إضافية...',
  addMovement: 'إضافة الحركة',
  
  // Movement page
  // movements: 'حركات المخزون', // مكرر مع movements في قسم التنقل
  // movementAddNew: 'حركة جديدة', // مكرر مع movementAddNew في قسم الحركات
  all: 'الكل',
  amount: 'المبلغ',
  addMovementsToTrack: 'أضف حركات جديدة لتتبع تغييرات المخزون',
  
  // Stock trend
  // stockTrend: 'اتجاه المخزون', // مكرر مع stockTrend في قسم لوحة التحكم
  
  // Additional messages
  addCategoriesMessage: 'أضف فئات لتنظيم منتجاتك بشكل أفضل',
  
  // Table view
  status: 'الحالة',
  actions: 'الإجراءات',
  available: 'متوفر',
  lowStockWarning: 'المخزون منخفض',
  // barcode: 'الباركود', // مكرر مع barcode في حقول النماذج
  
  // Dropdown selections
  selectCategory: 'اختر الفئة',
  // selectSupplier: 'اختر المورد' // مكرر مع selectSupplier في قسم الحركات
};
