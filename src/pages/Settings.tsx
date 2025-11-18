import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import Card from '../components/Card';
import DataDiagnostics from '../components/DataDiagnostics';
import Button from '../components/Button';
import { resetApplicationData, forceResetAllData } from '../utils/localStorage';
// import DataMigration from '../components/DataMigration';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';

const Settings = () => {
  const { isRTL, changeLanguage, language, t } = useLanguage();
  const { showToast } = useToast();
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const handleResetData = async () => {
    const confirmMessage = '⚠️ هل أنت متأكد من حذف جميع البيانات؟\n\n' +
                          'سيتم حذف:\n' +
                          '• جميع المنتجات\n' +
                          '• جميع الحركات\n' +
                          '• جميع الموردين\n' +
                          '• جميع العملاء\n' +
                          '• جميع الفئات\n\n' +
                          'هذا الإجراء لا يمكن التراجع عنه!';
    
    if (window.confirm(confirmMessage)) {
      console.log('🗑️ بدء عملية حذف جميع البيانات...');
      
      try {
        // حذف البيانات من Supabase
        console.log('🗑️ حذف البيانات من Supabase...');
        
        const tables = ['products', 'movements', 'suppliers', 'clients', 'categories'];
        
        for (const table of tables) {
          try {
            // الحصول على جميع السجلات
            const { data: records, error: selectError } = await supabase
              .from(table)
              .select('id');
            
            if (selectError) {
              console.warn(`⚠️ خطأ في قراءة جدول ${table}:`, selectError);
              continue;
            }
            
            if (records && records.length > 0) {
              // حذف جميع السجلات
              const ids = records.map(r => r.id);
              const { error: deleteError } = await supabase
                .from(table)
                .delete()
                .in('id', ids);
              
              if (deleteError) {
                console.warn(`⚠️ خطأ في حذف جدول ${table}:`, deleteError);
              } else {
                console.log(`✅ تم حذف ${records.length} سجل من ${table}`);
              }
            } else {
              console.log(`ℹ️ جدول ${table} فارغ بالفعل`);
            }
          } catch (err) {
            console.warn(`⚠️ خطأ في معالجة جدول ${table}:`, err);
          }
        }
        
        // حذف البيانات المحلية أيضاً
        resetApplicationData();
        
        showToast('تم حذف جميع البيانات بنجاح', 'success');
        
        console.log('✅ تم حذف البيانات بنجاح، إعادة تحميل الصفحة خلال 2 ثانية...');
        
        // إعادة تحميل الصفحة بعد تأخير قصير
        setTimeout(() => {
          console.log('🔄 إعادة تحميل الصفحة الآن...');
          window.location.reload();
        }, 2000);
      } catch (error) {
        console.error('❌ حدث خطأ أثناء حذف البيانات:', error);
        showToast('حدث خطأ أثناء حذف البيانات: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'), 'error');
      }
    } else {
      console.log('❌ تم إلغاء عملية حذف البيانات من قبل المستخدم');
    }
  };

  const handleForceResetData = async () => {
    const confirmMessage = '⚡ حذف قوي: هذا خيار متقدم!\n\n' +
                          'استخدم هذا الخيار فقط إذا فشل الحذف العادي.\n' +
                          'سيتم حذف جميع البيانات من Supabase و localStorage.\n\n' +
                          'هل تريد المتابعة؟';
    
    if (window.confirm(confirmMessage)) {
      console.log('⚡ بدء عملية الحذف القوي...');
      
      try {
        // محاولة حذف البيانات من Supabase بقوة
        console.log('⚡ حذف قوي من Supabase...');
        
        const tables = ['products', 'movements', 'suppliers', 'clients', 'categories'];
        let totalDeleted = 0;
        
        for (const table of tables) {
          try {
            // الحصول على جميع السجلات
            const { data: records, error: selectError } = await supabase
              .from(table)
              .select('id');
            
            if (selectError) {
              console.warn(`⚠️ خطأ في قراءة جدول ${table}:`, selectError);
              continue;
            }
            
            if (records && records.length > 0) {
              // حذف جميع السجلات بقوة
              const ids = records.map(r => r.id);
              const { error: deleteError } = await supabase
                .from(table)
                .delete()
                .in('id', ids);
              
              if (deleteError) {
                console.warn(`⚠️ خطأ في حذف جدول ${table}:`, deleteError);
              } else {
                console.log(`✅ تم حذف ${records.length} سجل من ${table}`);
                totalDeleted += records.length;
              }
            }
          } catch (err) {
            console.warn(`⚠️ خطأ في معالجة جدول ${table}:`, err);
          }
        }
        
        // حذف البيانات المحلية بقوة
        const result = forceResetAllData();
        
        console.log('📊 نتيجة الحذف القوي:', result);
        console.log(`📊 إجمالي السجلات المحذوفة من Supabase: ${totalDeleted}`);
        
        if (result.success) {
          showToast(`تم الحذف القوي بنجاح (${totalDeleted} سجل)`, 'success');
          
          console.log('✅ تم الحذف القوي بنجاح، إعادة تحميل الصفحة خلال 2 ثانية...');
          
          setTimeout(() => {
            console.log('🔄 إعادة تحميل الصفحة الآن...');
            window.location.reload();
          }, 2000);
        } else {
          console.error('❌ فشل الحذف القوي:', result.message);
          showToast('فشل الحذف القوي: ' + result.message, 'error');
        }
      } catch (error) {
        console.error('❌ خطأ في الحذف القوي:', error);
        showToast('خطأ في الحذف القوي: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'), 'error');
      }
    }
  };

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">
          {t.settings}
        </h1>
      </div>

      {/* Language Settings */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">⚙️ {t.language}</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.language}
              </label>
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value as 'ar' | 'fr')}
                className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ar">{t.languageArabic}</option>
                <option value="fr">{t.languageFrench}</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Supabase Database Management */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">☁️ {t.cloudDatabase}</h2>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-medium text-green-800 mb-2">✅ {t.connectedToSupabase}</h3>
              <p className="text-sm text-green-600 mb-3">
                {t.appNowWorksDirectly}
              </p>
              <div className="text-xs text-gray-600 space-y-1">
                <p>• {t.allDataSavedInCloud}</p>
                <p>• {t.automaticBackup}</p>
                <p>• {t.unlimitedStorage}</p>
                <p>• {t.advancedSecurity}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Local Data Management */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">📊 إدارة البيانات المحلية</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-medium">تشخيص البيانات</h3>
                <p className="text-sm text-gray-600">
                  عرض معلومات تفصيلية عن حالة البيانات المخزنة
                </p>
              </div>
              <Button
                onClick={() => setShowDiagnostics(!showDiagnostics)}
                variant="secondary"
              >
                {showDiagnostics ? '🔼 إخفاء' : '🔽 عرض التشخيص'}
              </Button>
            </div>

            {showDiagnostics && (
              <div className="mt-4">
                <DataDiagnostics />
              </div>
            )}

            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex-1">
                <h3 className="font-medium text-red-600">حذف جميع البيانات</h3>
                <p className="text-sm text-gray-600">
                  حذف جميع المنتجات والحركات والموردين والعملاء (لا يمكن التراجع)
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleResetData}
                  variant="danger"
                >
                  🗑️ حذف عادي
                </Button>
                <Button
                  onClick={handleForceResetData}
                  variant="danger"
                >
                  ⚡ حذف قوي
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* About */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">ℹ️ حول التطبيق</h2>
          <div className="space-y-2 text-gray-700">
            <p><strong>الإصدار:</strong> 2.0.0</p>
            <p><strong>الوصف:</strong> نظام إدارة المخزون مع دعم Supabase</p>
            <p className="text-sm text-gray-500 mt-4">
              💡 نصيحة: إذا واجهت مشكلة في تحميل البيانات، استخدم أداة التشخيص أعلاه للتحقق من حالة البيانات المخزنة.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Settings;
