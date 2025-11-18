import { useState, useEffect } from 'react';
import { STORAGE_KEYS, forceReloadData } from '../utils/localStorage';
import Button from './Button';
import Card from './Card';

const DataDiagnostics = () => {
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [isReloading, setIsReloading] = useState(false);

  const runDiagnostics = () => {
    const results: any = {
      localStorage_available: false,
      data_reset_flag: null,
      storage_keys: {},
      total_storage_used: 0
    };

    try {
      // Check if localStorage is available
      const test = '__test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      results.localStorage_available = true;
    } catch (e) {
      results.localStorage_available = false;
    }

    // Check for data reset flag
    results.data_reset_flag = localStorage.getItem('data_reset_flag');

    // Check each storage key
    let totalSize = 0;
    Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
      const data = localStorage.getItem(storageKey);
      const size = data ? new Blob([data]).size : 0;
      totalSize += size;
      
      try {
        const parsedData = data ? JSON.parse(data) : null;
        results.storage_keys[key] = {
          key: storageKey,
          exists: !!data,
          size_kb: (size / 1024).toFixed(2),
          item_count: Array.isArray(parsedData) ? parsedData.length : 'N/A',
          data_type: parsedData ? typeof parsedData : 'null',
          first_item: Array.isArray(parsedData) && parsedData.length > 0 
            ? JSON.stringify(parsedData[0]).substring(0, 100) + '...'
            : 'لا يوجد'
        };
      } catch (e) {
        results.storage_keys[key] = {
          key: storageKey,
          exists: !!data,
          error: 'فشل في تحليل البيانات',
          size_kb: (size / 1024).toFixed(2)
        };
      }
    });

    results.total_storage_used = (totalSize / 1024).toFixed(2) + ' KB';

    setDiagnostics(results);
  };

  const handleForceReload = async () => {
    if (!window.confirm('هل تريد إعادة تحميل البيانات التجريبية؟\n\nسيتم استبدال البيانات الحالية.')) {
      return;
    }
    
    setIsReloading(true);
    try {
      console.log('🔄 بدء إعادة تحميل البيانات...');
      await forceReloadData();
      console.log('✅ انتهت عملية إعادة التحميل');
      
      // إعادة تحميل الصفحة تلقائياً بعد ثانيتين
      console.log('🔄 سيتم إعادة تحميل الصفحة خلال ثانيتين...');
      alert('✅ تم إعادة تحميل البيانات بنجاح!\n\nسيتم إعادة تحميل الصفحة تلقائياً...');
      
      setTimeout(() => {
        console.log('🔄 إعادة تحميل الصفحة الآن...');
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('❌ فشل في إعادة تحميل البيانات:', error);
      alert('❌ فشل في إعادة تحميل البيانات: ' + error);
      setIsReloading(false);
    }
  };

  const checkDataAfterReset = () => {
    console.log('🔍 فحص حالة البيانات بعد الحذف...');
    
    const productsData = localStorage.getItem('gestion_stock_products');
    const categoriesData = localStorage.getItem('gestion_stock_categories');
    const suppliersData = localStorage.getItem('gestion_stock_suppliers');
    const clientsData = localStorage.getItem('gestion_stock_clients');
    const movementsData = localStorage.getItem('gestion_stock_movements');
    
    const results = {
      products: productsData ? JSON.parse(productsData).length : 0,
      categories: categoriesData ? JSON.parse(categoriesData).length : 0,
      suppliers: suppliersData ? JSON.parse(suppliersData).length : 0,
      clients: clientsData ? JSON.parse(clientsData).length : 0,
      movements: movementsData ? JSON.parse(movementsData).length : 0,
    };
    
    console.log('📊 نتائج الفحص:', results);
    
    const isEmpty = Object.values(results).every(count => count === 0);
    
    if (isEmpty) {
      alert('✅ البيانات فارغة تماماً!\n\n' + 
            'المنتجات: 0\n' +
            'الفئات: 0\n' +
            'الموردين: 0\n' +
            'العملاء: 0\n' +
            'الحركات: 0');
    } else {
      alert('⚠️ البيانات ليست فارغة!\n\n' +
            `المنتجات: ${results.products}\n` +
            `الفئات: ${results.categories}\n` +
            `الموردين: ${results.suppliers}\n` +
            `العملاء: ${results.clients}\n` +
            `الحركات: ${results.movements}`);
    }
    
    runDiagnostics();
  };

  const handleClearResetFlag = () => {
    localStorage.removeItem('data_reset_flag');
    runDiagnostics();
    alert('تم إزالة علامة إعادة الضبط. قم بتحديث الصفحة.');
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  if (!diagnostics) {
    return <div className="p-4">جارٍ تحميل البيانات التشخيصية...</div>;
  }

  return (
    <div className="space-y-4" dir="rtl">
      <Card>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">تشخيص البيانات 🔍</h2>
          
          <div className="space-y-4">
            {/* localStorage Status */}
            <div className="border-b pb-3">
              <h3 className="font-semibold text-lg mb-2">حالة localStorage</h3>
              <p className={`${diagnostics.localStorage_available ? 'text-green-600' : 'text-red-600'}`}>
                {diagnostics.localStorage_available ? '✅ متاح' : '❌ غير متاح'}
              </p>
            </div>

            {/* Data Reset Flag */}
            <div className="border-b pb-3">
              <h3 className="font-semibold text-lg mb-2">علامة إعادة الضبط</h3>
              <p className={`${diagnostics.data_reset_flag ? 'text-orange-600' : 'text-green-600'}`}>
                {diagnostics.data_reset_flag ? '⚠️ موجودة (قد تمنع تحميل البيانات)' : '✅ غير موجودة'}
              </p>
              {diagnostics.data_reset_flag && (
                <Button
                  onClick={handleClearResetFlag}
                  variant="secondary"
                  className="mt-2"
                >
                  إزالة علامة إعادة الضبط
                </Button>
              )}
            </div>

            {/* Storage Usage */}
            <div className="border-b pb-3">
              <h3 className="font-semibold text-lg mb-2">استخدام التخزين</h3>
              <p className="text-blue-600">📊 {diagnostics.total_storage_used}</p>
            </div>

            {/* Storage Keys Details */}
            <div>
              <h3 className="font-semibold text-lg mb-3">تفاصيل البيانات المخزنة</h3>
              <div className="space-y-3">
                {Object.entries(diagnostics.storage_keys).map(([key, value]: [string, any]) => (
                  <div key={key} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-blue-700">{key}</h4>
                      <span className={`text-sm px-2 py-1 rounded ${value.exists ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {value.exists ? 'موجود' : 'غير موجود'}
                      </span>
                    </div>
                    {value.exists && (
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>📁 المفتاح: <code className="bg-gray-200 px-1 rounded">{value.key}</code></p>
                        <p>📏 الحجم: {value.size_kb} KB</p>
                        <p>🔢 عدد العناصر: {value.item_count}</p>
                        <p>📝 نوع البيانات: {value.data_type}</p>
                        {value.first_item && value.first_item !== 'لا يوجد' && (
                          <p className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                            🔍 أول عنصر: {value.first_item}
                          </p>
                        )}
                        {value.error && (
                          <p className="text-red-600">❌ خطأ: {value.error}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-4 border-t">
              <Button
                onClick={runDiagnostics}
                variant="secondary"
              >
                🔄 إعادة الفحص
              </Button>
              <Button
                onClick={checkDataAfterReset}
                variant="secondary"
              >
                🔍 فحص سريع
              </Button>
              <Button
                onClick={handleForceReload}
                variant="primary"
                disabled={isReloading}
              >
                {isReloading ? '⏳ جارٍ إعادة التحميل...' : '📥 إعادة تحميل البيانات'}
              </Button>
            </div>

            {/* Console Instructions */}
            <div className="bg-blue-50 p-4 rounded-lg mt-4">
              <h4 className="font-semibold text-blue-900 mb-2">💡 نصائح للتشخيص:</h4>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>افتح console المتصفح (F12) لرؤية سجلات التحميل التفصيلية</li>
                <li>يمكنك تنفيذ <code className="bg-blue-100 px-1 rounded">forceReloadData()</code> من console</li>
                <li>إذا كانت علامة إعادة الضبط موجودة، قم بإزالتها أولاً</li>
                <li>تأكد من أن المتصفح يدعم localStorage ولم يتم تعطيله</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DataDiagnostics;
