/**
 * وظائف لإدارة التخزين المحلي (localStorage)
 */

/**
 * التحقق من توفر localStorage في المتصفح
 * @returns صحيح إذا كان localStorage متاحًا
 */
export const isLocalStorageAvailable = (): boolean => {
  try {
    const test = '__test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * تخزين البيانات في localStorage
 * @param key - مفتاح التخزين
 * @param data - البيانات المراد تخزينها
 */
export const saveData = <T>(key: string, data: T): void => {
  if (!isLocalStorageAvailable()) {
    console.error('localStorage غير متوفر، لا يمكن حفظ البيانات');
    return;
  }
  
  try {
    const dataLength = Array.isArray(data) ? data.length : 'N/A';
    console.log(`🔄 جارٍ حفظ البيانات للمفتاح: ${key}`, { 
      نوع_البيانات: typeof data,
      عدد_العناصر: dataLength
    });
    
    // تحويل كائنات التاريخ إلى صيغة يمكن تحويلها وإعادتها مرة أخرى
    const serializedData = JSON.stringify(data, (_propertyName, value) => {
      // تحويل كائنات Date إلى تنسيق خاص
      if (value instanceof Date) {
        return { __type: 'Date', value: value.toISOString() };
      }
      
      // التحقق من القيم غير الصالحة
      if (value === undefined) {
        return null; // JSON.stringify لا يدعم undefined
      }
      
      return value;
    });
    
    localStorage.setItem(key, serializedData);
    
    // محاولة قراءة البيانات بعد حفظها للتأكد من نجاح العملية
    const verification = localStorage.getItem(key);
    const verificationParsed = verification ? JSON.parse(verification) : null;
    const verificationLength = Array.isArray(verificationParsed) ? verificationParsed.length : 'N/A';
    
    console.log(`✅ تم حفظ البيانات بنجاح للمفتاح: ${key}`, { 
      تم_الحفظ: !!verification,
      عدد_العناصر_المحفوظة: verificationLength,
      حجم_البيانات: `${(serializedData.length / 1024).toFixed(2)} KB`
    });
  } catch (error) {
    console.error(`❌ خطأ في حفظ البيانات للمفتاح "${key}":`, error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.error('⚠️ تم تجاوز سعة التخزين المتاحة في localStorage!');
    }
  }
};

/**
 * قراءة البيانات من localStorage
 * @param key - مفتاح التخزين
 * @param defaultValue - القيمة الافتراضية إذا لم يتم العثور على بيانات
 * @returns البيانات المخزنة أو القيمة الافتراضية
 */
export const getData = <T>(key: string, defaultValue: T): T => {
  if (!isLocalStorageAvailable()) {
    console.error('localStorage غير متوفر، لا يمكن قراءة البيانات');
    return defaultValue;
  }
  
  try {
    const data = localStorage.getItem(key);
    
    if (!data) {
      console.warn(`⚠️ لم يتم العثور على بيانات للمفتاح: ${key}، سيتم استخدام القيمة الافتراضية`);
      return defaultValue;
    }
    
    // معالجة كائنات التاريخ المحولة
    const parsedData = JSON.parse(data, (_propertyName, value) => {
      // التحقق من نوع Date المخصص
      if (value && typeof value === 'object' && value.__type === 'Date') {
        return new Date(value.value);
      }
      
      // تحويل سلاسل ISO الى كائنات Date
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
        const d = new Date(value);
        // التحقق من صحة التاريخ
        if (!isNaN(d.getTime())) {
          return d;
        }
      }
      
      return value;
    });
    
    const dataLength = Array.isArray(parsedData) ? parsedData.length : 'N/A';
    console.log(`✅ تم قراءة البيانات للمفتاح: ${key}`, { 
      نوع_البيانات: typeof parsedData, 
      عدد_العناصر: dataLength,
      أول_عنصر: Array.isArray(parsedData) && parsedData.length > 0 ? parsedData[0] : 'لا يوجد'
    });
    
    return parsedData;
  } catch (error) {
    console.error(`❌ خطأ في قراءة البيانات للمفتاح "${key}":`, error);
    return defaultValue;
  }
};

/**
 * حذف بيانات من localStorage
 * @param key - مفتاح التخزين
 */
export const removeData = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing data from localStorage for key "${key}":`, error);
  }
};

/**
 * التحقق من وجود مفتاح في localStorage
 * @param key - مفتاح التخزين
 * @returns هل المفتاح موجود
 */
export const hasKey = (key: string): boolean => {
  return localStorage.getItem(key) !== null;
};

/**
 * مسح جميع بيانات localStorage
 */
export const clearAllData = (): void => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

/**
 * حذف قوي لجميع البيانات - استخدم هذا إذا فشلت الطريقة العادية
 * @returns حالة نجاح أو فشل العملية
 */
export const forceResetAllData = (): { success: boolean; message: string } => {
  try {
    console.log('⚡ حذف قوي: إزالة جميع البيانات من localStorage...');
    
    // احفظ بيانات المصادقة واللغة
    const authData = localStorage.getItem('gestion_stock_auth');
    const preferredLanguage = localStorage.getItem('preferredLanguage');
    
    // استخدام clear() لحذف كل شيء
    localStorage.clear();
    console.log('🗑️ تم مسح localStorage بالكامل');
    
    // إعادة بيانات المصادقة واللغة
    if (authData) {
      localStorage.setItem('gestion_stock_auth', authData);
    }
    if (preferredLanguage) {
      localStorage.setItem('preferredLanguage', preferredLanguage);
    }
    
    // إعادة تهيئة جميع المفاتيح بمصفوفات فارغة
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      localStorage.setItem(key, JSON.stringify([]));
      console.log(`✅ تم تهيئة ${name} (${key}) كمصفوفة فارغة`);
    });
    
    // وضع علامة إعادة الضبط
    localStorage.setItem('data_reset_flag', 'true');
    console.log('⚠️ تم وضع علامة منع إعادة التحميل التلقائي');
    
    // تحقق نهائي من الحذف القوي
    console.log('🔍 التحقق النهائي من الحذف القوي:');
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const data = localStorage.getItem(key);
      const count = data ? JSON.parse(data).length : 0;
      console.log(`  ${name}: ${count} عنصر`);
    });
    
    console.log('✅ تم الحذف القوي بنجاح!');
    console.log('💡 سيتم إعادة تحميل الصفحة خلال ثانية...');
    
    return {
      success: true,
      message: 'تم حذف جميع البيانات بنجاح باستخدام الحذف القوي'
    };
  } catch (error) {
    console.error('❌ فشل الحذف القوي:', error);
    return {
      success: false,
      message: 'فشل الحذف القوي: ' + (error instanceof Error ? error.message : 'خطأ غير معروف')
    };
  }
};

/**
 * حذف بيانات التطبيق وإعادة تهيئة النظام
 * @returns حالة نجاح أو فشل العملية
 */
export const resetApplicationData = (): { success: boolean; message: string } => {
  try {
    console.log('🗑️ جارٍ حذف جميع بيانات النظام...');
    
    // احفظ بيانات المصادقة واللغة قبل الحذف
    const authData = localStorage.getItem('gestion_stock_auth');
    const preferredLanguage = localStorage.getItem('preferredLanguage');
    
    // حذف كل مفتاح من مفاتيح التخزين
    let deletedCount = 0;
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const before = localStorage.getItem(key);
      if (before) {
        console.log(`🗑️ حذف ${name} (${key}): ${JSON.parse(before).length} عنصر`);
        deletedCount++;
      }
      
      // حذف المفتاح تماماً
      localStorage.removeItem(key);
      
      // إعادة تعيينه كمصفوفة فارغة
      localStorage.setItem(key, JSON.stringify([]));
      
      console.log(`✅ تم حذف ${name}`);
    });
    
    // إعادة بيانات المصادقة واللغة
    if (authData) {
      localStorage.setItem('gestion_stock_auth', authData);
      console.log('✅ تم الحفاظ على بيانات المصادقة');
    }
    
    if (preferredLanguage) {
      localStorage.setItem('preferredLanguage', preferredLanguage);
      console.log('✅ تم الحفاظ على إعدادات اللغة');
    }
    
    // وضع علامة إعادة الضبط لمنع إعادة تحميل البيانات التجريبية
    localStorage.setItem('data_reset_flag', 'true');
    console.log('⚠️ تم وضع علامة منع إعادة التحميل التلقائي');
    
    console.log(`✅ تم حذف ${deletedCount} من أنواع البيانات بنجاح`);
    
    // تحقق نهائي من الحذف
    console.log('🔍 التحقق النهائي من الحذف:');
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const data = localStorage.getItem(key);
      const count = data ? JSON.parse(data).length : 0;
      console.log(`  ${name}: ${count} عنصر`);
    });
    
    console.log('💡 سيتم إعادة تحميل الصفحة خلال ثانية...');
    
    return { 
      success: true, 
      message: `تم حذف جميع البيانات بنجاح (${deletedCount} أنواع)` 
    };
  } catch (error) {
    console.error('❌ خطأ أثناء إعادة ضبط البيانات:', error);
    return { 
      success: false, 
      message: 'حدث خطأ أثناء محاولة حذف البيانات: ' + (error instanceof Error ? error.message : 'خطأ غير معروف')
    };
  }
};

// مفاتيح التخزين الثابتة للتطبيق
export const STORAGE_KEYS = {
  PRODUCTS: 'gestion_stock_products',
  MOVEMENTS: 'gestion_stock_movements',
  SUPPLIERS: 'gestion_stock_suppliers',
  CATEGORIES: 'gestion_stock_categories',
  CLIENTS: 'gestion_stock_clients',
  SETTINGS: 'gestion_stock_settings',
  USERS: 'gestion_stock_users',
};

// تحديث البيانات الموجودة لإصلاح أي مشكلة في التواريخ
export const fixDates = (): void => {
  Object.values(STORAGE_KEYS).forEach(key => {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        // قراءة البيانات الحالية
        const parsedData = JSON.parse(data);
        if (Array.isArray(parsedData) && parsedData.length > 0) {
          // حفظ البيانات مرة أخرى لتطبيق معالجة التاريخ
          saveData(key, parsedData);
          console.log(`تم إصلاح بيانات ${key}`);
        }
      }
    } catch (error) {
      console.error(`خطأ في إصلاح بيانات ${key}:`, error);
    }
  });
};

/**
 * وظيفة لتهيئة البيانات الأولية - يمكن استدعاؤها عند بدء التطبيق
 */
export const initializeStorage = (): void => {
  if (!isLocalStorageAvailable()) {
    console.error('localStorage غير متاح في هذا المتصفح!');
    return;
  }

  // التحقق من وجود المفاتيح الأساسية وتهيئتها إذا لم تكن موجودة
  const keysToInit = Object.values(STORAGE_KEYS);
  
  keysToInit.forEach(key => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify([]));
      console.log(`تمت تهيئة مفتاح جديد: ${key}`);
    }
  });

  console.log('تم تهيئة التخزين المحلي بنجاح');
};

/**
 * وظيفة لاستيراد البيانات الأولية من البيانات التجريبية إذا كانت التخزين المحلي فارغًا
 */
export const importInitialData = async (): Promise<void> => {
  try {
    const { mockProducts, mockCategories, mockSuppliers, mockClients, mockMovements } = await import('../data/mockData');
    
    // تحقق واستيراد المنتجات
    let products = getData(STORAGE_KEYS.PRODUCTS, []);
    if (products.length === 0) {
      // إضافة تواريخ حقيقية للمنتجات
      const productsWithDates = mockProducts.map(product => ({
        ...product,
        createdAt: new Date(),
        updatedAt: new Date()
      }));
      saveData(STORAGE_KEYS.PRODUCTS, productsWithDates);
      console.log('تم استيراد المنتجات');
    }
    
    // تحقق واستيراد الفئات
    let categories = getData(STORAGE_KEYS.CATEGORIES, []);
    if (categories.length === 0) {
      saveData(STORAGE_KEYS.CATEGORIES, mockCategories);
      console.log('تم استيراد الفئات');
    }
    
    // تحقق واستيراد الموردين
    let suppliers = getData(STORAGE_KEYS.SUPPLIERS, []);
    if (suppliers.length === 0) {
      const suppliersWithDates = mockSuppliers.map(supplier => ({
        ...supplier,
        createdAt: new Date()
      }));
      saveData(STORAGE_KEYS.SUPPLIERS, suppliersWithDates);
      console.log('تم استيراد الموردين');
    }
    
    // تحقق واستيراد العملاء
    let clients = getData(STORAGE_KEYS.CLIENTS, []);
    if (clients.length === 0) {
      const clientsWithDates = mockClients.map(client => ({
        ...client,
        createdAt: new Date()
      }));
      saveData(STORAGE_KEYS.CLIENTS, clientsWithDates);
      console.log('تم استيراد العملاء');
    }
    
    // تحقق واستيراد الحركات
    let movements = getData(STORAGE_KEYS.MOVEMENTS, []);
    if (movements.length === 0) {
      // إنشاء حركات بتواريخ موزعة على الأشهر السابقة
      const now = new Date();
      const movementsWithDates = mockMovements.map((movement, index) => {
        // توزيع الحركات على الأشهر الستة الماضية
        const movementDate = new Date();
        const monthOffset = index % 6; // توزيع الحركات على الأشهر الستة الماضية
        movementDate.setMonth(now.getMonth() - monthOffset);
        movementDate.setDate(Math.floor(Math.random() * 28) + 1); // يوم عشوائي من الشهر
        
        return {
          ...movement,
          date: movementDate
        };
      });
      
      saveData(STORAGE_KEYS.MOVEMENTS, movementsWithDates);
      console.log('تم استيراد الحركات');
    }
    
    // تأكيد على وجود بيانات متناسقة
    fixDates();
    console.log('تم تهيئة بيانات التطبيق بنجاح');
  } catch (error) {
    console.error('خطأ في استيراد البيانات الافتراضية:', error);
  }
};

/**
 * إعادة تحميل البيانات يدوياً - مفيد لحل مشاكل التحميل
 */
export const forceReloadData = async (): Promise<void> => {
  console.log('🔄 جارٍ إعادة تحميل البيانات...');
  
  // إزالة علامة إعادة الضبط إذا كانت موجودة
  const resetFlag = localStorage.getItem('data_reset_flag');
  if (resetFlag) {
    console.log('إزالة علامة إعادة الضبط...');
    localStorage.removeItem('data_reset_flag');
  }
  
  // إعادة استيراد البيانات
  try {
    await importInitialData();
    console.log('✅ تم إعادة تحميل البيانات بنجاح!');
    console.log('📊 عدد المنتجات:', getData(STORAGE_KEYS.PRODUCTS, []).length);
    console.log('📁 عدد الفئات:', getData(STORAGE_KEYS.CATEGORIES, []).length);
    console.log('🏢 عدد الموردين:', getData(STORAGE_KEYS.SUPPLIERS, []).length);
    console.log('👥 عدد العملاء:', getData(STORAGE_KEYS.CLIENTS, []).length);
    console.log('📦 عدد الحركات:', getData(STORAGE_KEYS.MOVEMENTS, []).length);
    return Promise.resolve();
  } catch (error) {
    console.error('❌ فشل في إعادة تحميل البيانات:', error);
    return Promise.reject(error);
  }
};

// تصدير الدالة للاستخدام من console المتصفح
if (typeof window !== 'undefined') {
  (window as any).forceReloadData = forceReloadData;
  console.log('💡 نصيحة: يمكنك إعادة تحميل البيانات يدوياً عبر تنفيذ: forceReloadData()');
}

// تحقق من localStorage عند استيراد الملف
console.log(`حالة localStorage: ${isLocalStorageAvailable() ? 'متاح' : 'غير متاح'}`);

/**
 * تصدير بيانات التطبيق إلى ملف JSON
 * يمكن للمستخدم تنزيله كنسخة احتياطية
 */
export const exportDataToFile = (): string => {
  try {
    // جمع جميع بيانات التطبيق
    const appData: Record<string, any> = {};
    
    // استخراج بيانات كل مفتاح تخزين
    Object.entries(STORAGE_KEYS).forEach(([_key, storageKey]) => {
      const data = localStorage.getItem(storageKey);
      if (data) {
        try {
          appData[storageKey] = JSON.parse(data);
        } catch (err) {
          console.error(`خطأ في تحليل بيانات ${storageKey}:`, err);
          appData[storageKey] = data; // حفظ كنص إذا فشل التحليل
        }
      } else {
        appData[storageKey] = null;
      }
    });
    
    // تحويل البيانات إلى نص JSON
    const jsonString = JSON.stringify(appData, null, 2);
    
    // إنشاء بيانات URL للتنزيل
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(jsonString)}`;
    
    return dataUri;
  } catch (error) {
    console.error('خطأ في تصدير البيانات:', error);
    throw new Error('فشل تصدير البيانات');
  }
};

/**
 * Importation des données à partir d'un fichier JSON
 * @param jsonData - Les données JSON sous forme de texte
 * @returns Un message de succès ou d'échec
 */
export const importDataFromJson = (jsonData: string): { success: boolean; message: string } => {
  try {
    console.log('Démarrage du processus d\'importation...');
    
    // Nettoyage des caractères non valides (BOM, etc.)
    const cleanData = jsonData.replace(/^\s*[\ufeff\ufffe]?/, '');
    
    // Analyse des données JSON
    let data: any;
    try {
      data = JSON.parse(cleanData);
      console.log('Format JSON valide');
    } catch (parseError) {
      console.error('Erreur d\'analyse JSON:', parseError);
      
      // Tentative alternative - parfois les données sont encapsulées dans un autre format
      try {
        // Recherche d'un objet JSON valide dans le texte
        const jsonMatch = cleanData.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          data = JSON.parse(jsonMatch[0]);
          console.log('JSON trouvé dans le texte et analysé avec succès');
        } else {
          return { success: false, message: 'Format JSON invalide' };
        }
      } catch (secondError) {
        console.error('Échec de la deuxième tentative d\'analyse:', secondError);
        return { success: false, message: 'Impossible de lire le fichier JSON' };
      }
    }
    
    if (!data || typeof data !== 'object') {
      console.error('Données non valides:', typeof data);
      return { success: false, message: 'Données non valides' };
    }
    
    console.log('Clés disponibles dans le fichier:', Object.keys(data));
    console.log('Clés requises par le système:', Object.values(STORAGE_KEYS));
    
    // Si les données sont encapsulées dans un autre objet, essayons de trouver les bonnes données
    if (Object.values(STORAGE_KEYS).every(key => data[key] === undefined)) {
      // Parcourir les propriétés de premier niveau pour trouver un objet qui contient nos clés
      for (const prop in data) {
        if (typeof data[prop] === 'object' && data[prop] !== null) {
          const nestedData = data[prop];
          // Vérifier si cet objet contient au moins une de nos clés
          if (Object.values(STORAGE_KEYS).some(key => nestedData[key] !== undefined)) {
            console.log(`Données trouvées dans la propriété '${prop}'`);  
            data = nestedData;
            break;
          }
        }
      }
    }
    
    // Calcul du nombre de clés à importer
    const validKeys = Object.values(STORAGE_KEYS).filter(key => data[key] !== undefined);
    console.log('Clés valides trouvées:', validKeys);
    
    if (validKeys.length === 0) {
      return { success: false, message: 'Aucune donnée valide à importer' };
    }
    
    // Suppression du drapeau de réinitialisation des données avant de commencer l'importation
    if (localStorage.getItem('data_reset_flag')) {
      console.log('Suppression du drapeau de réinitialisation avant importation...');
      localStorage.removeItem('data_reset_flag');
    }
    
    // Importation des données pour chaque clé valide
    let importedCount = 0;
    let importDetails: string[] = [];
    
    validKeys.forEach(key => {
      try {
        if (data[key] !== null) {
          // Vérification que les données sont un tableau (pour la plupart) ou un objet (pour les paramètres)
          const isValid = Array.isArray(data[key]) || typeof data[key] === 'object';
          console.log(`Importation ${key}: ${isValid ? 'valide' : 'invalide'} (${Array.isArray(data[key]) ? 'tableau' : 'objet'})`);
          
          if (isValid) {
            // Convertir les dates au format chaîne en objets Date si nécessaire
            let processedData = data[key];
            if (Array.isArray(processedData)) {
              processedData = processedData.map(item => {
                if (item && typeof item === 'object' && item.date && typeof item.date === 'string') {
                  return { ...item, date: new Date(item.date) };
                }
                return item;
              });
            }
            
            localStorage.setItem(key, JSON.stringify(processedData));
            importedCount++;
            importDetails.push(`${key}: ${Array.isArray(processedData) ? processedData.length + ' éléments' : 'succès'}`);
          } else {
            console.warn(`Clé ${key} ignorée car format non conforme`);
          }
        }
      } catch (err) {
        console.error(`Erreur lors de l'importation de ${key}:`, err);
      }
    });
    
    // Correction des dates après importation
    console.log('Correction des formats de date...');
    fixDates();
    
    if (importedCount === 0) {
      return { success: false, message: 'Aucune donnée n\'a été importée' };
    }
    
    console.log('Importation réussie:', importDetails.join(', '));
    
    return {
      success: true,
      message: `Importation réussie (${importedCount} sur ${validKeys.length} ensembles de données)`
    };
  } catch (error) {
    console.error('Erreur d\'importation:', error);
    return { success: false, message: 'Échec de l\'importation des données' };
  }
}

