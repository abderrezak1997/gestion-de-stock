import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

const RestoreDataButton: React.FC = () => {
  const { showToast } = useToast();
  const { isRTL } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // التحقق من نوع الملف
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      showToast(isRTL ? 'الرجاء اختيار ملف JSON صحيح' : 'Veuillez sélectionner un fichier JSON valide', 'error');
      event.target.value = '';
      return;
    }

    // التأكيد من المستخدم
    const confirmed = window.confirm(
      isRTL 
        ? 'هل أنت متأكد من رغبتك في استعادة البيانات؟\n\nسيتم حذف جميع البيانات الحالية واستبدالها بالبيانات من الملف.'
        : 'Êtes-vous sûr de vouloir restaurer les données?\n\nToutes les données actuelles seront supprimées et remplacées par les données du fichier.'
    );

    if (!confirmed) {
      event.target.value = '';
      return;
    }

    setIsLoading(true);
    await processFileImport(file);
    setIsLoading(false);
    event.target.value = '';
  };

  const processFileImport = async (file: File) => {
    console.log(`بدء استيراد الملف: ${file.name}`);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;

        if (!content || content.trim() === '') {
          showToast(isRTL ? 'الملف فارغ' : 'Le fichier est vide', 'error');
          return;
        }

        // تحليل JSON
        console.log('تحليل بيانات JSON...');
        let data;
        try {
          data = JSON.parse(content);
        } catch (parseError) {
          console.error('خطأ في تحليل JSON:', parseError);
          showToast(isRTL ? 'خطأ في تحليل ملف JSON' : 'Erreur lors de l\'analyse du fichier JSON', 'error');
          return;
        }

        console.log('البيانات المستخرجة:', data);
        showToast(isRTL ? 'جاري استيراد البيانات...' : 'Importation des données en cours...', 'info');

        // دعم الصيغ القديمة والجديدة
        const getCategories = () => data.categories || data.gestion_stock_categories || [];
        const getSuppliers = () => data.suppliers || data.gestion_stock_suppliers || [];
        const getClients = () => data.clients || data.gestion_stock_clients || [];
        const getProducts = () => data.products || data.gestion_stock_products || [];
        const getMovements = () => data.movements || data.gestion_stock_movements || [];

        // حذف البيانات القديمة أولاً
        console.log('🗑️ حذف البيانات القديمة...');
        try {
          await supabase.from('movements').delete().neq('id', '');
          await supabase.from('products').delete().neq('id', '');
          await supabase.from('clients').delete().neq('id', '');
          await supabase.from('suppliers').delete().neq('id', '');
          await supabase.from('categories').delete().neq('id', '');
          console.log('✅ تم حذف البيانات القديمة');
        } catch (err) {
          console.warn('⚠️ تحذير عند حذف البيانات:', err);
        }

        let importedCount = 0;

        // استيراد الفئات
        const categories = getCategories();
        if (categories && Array.isArray(categories) && categories.length > 0) {
          try {
            console.log('📥 استيراد الفئات:', categories.length);
            const { error } = await supabase.from('categories').insert(categories);
            if (error) {
              console.error('❌ خطأ في استيراد الفئات:', error);
            } else {
              console.log(`✅ تم استيراد ${categories.length} فئة`);
              importedCount += categories.length;
            }
          } catch (err) {
            console.error('❌ خطأ في استيراد الفئات:', err);
          }
        }

        // استيراد الموردين
        const suppliers = getSuppliers();
        if (suppliers && Array.isArray(suppliers) && suppliers.length > 0) {
          try {
            console.log('📥 استيراد الموردين:', suppliers.length);
            const { error } = await supabase.from('suppliers').insert(suppliers);
            if (error) {
              console.error('❌ خطأ في استيراد الموردين:', error);
            } else {
              console.log(`✅ تم استيراد ${suppliers.length} مورد`);
              importedCount += suppliers.length;
            }
          } catch (err) {
            console.error('❌ خطأ في استيراد الموردين:', err);
          }
        }

        // استيراد العملاء
        const clients = getClients();
        if (clients && Array.isArray(clients) && clients.length > 0) {
          try {
            console.log('📥 استيراد العملاء:', clients.length);
            const { error } = await supabase.from('clients').insert(clients);
            if (error) {
              console.error('❌ خطأ في استيراد العملاء:', error);
            } else {
              console.log(`✅ تم استيراد ${clients.length} عميل`);
              importedCount += clients.length;
            }
          } catch (err) {
            console.error('❌ خطأ في استيراد العملاء:', err);
          }
        }

        // استيراد المنتجات
        const products = getProducts();
        if (products && Array.isArray(products) && products.length > 0) {
          try {
            console.log('📥 استيراد المنتجات:', products.length);
            const productsForDb = products.map((p: any) => ({
              id: p.id,
              name: p.name,
              description: p.description,
              category_id: p.categoryId || p.category_id,
              supplier_id: p.supplierId || p.supplier_id,
              quantity: p.quantity,
              min_quantity: p.minQuantity || p.min_quantity,
              selling_price: p.sellingPrice || p.selling_price,
              barcode: p.barcode,
              image_url: p.imageUrl || p.image_url,
              created_at: p.created_at || p.createdAt,
              updated_at: p.updated_at || p.updatedAt
            }));
            const { error } = await supabase.from('products').insert(productsForDb);
            if (error) {
              console.error('❌ خطأ في استيراد المنتجات:', error);
            } else {
              console.log(`✅ تم استيراد ${productsForDb.length} منتج`);
              importedCount += productsForDb.length;
            }
          } catch (err) {
            console.error('❌ خطأ في استيراد المنتجات:', err);
          }
        }

        // استيراد الحركات
        const movements = getMovements();
        if (movements && Array.isArray(movements) && movements.length > 0) {
          try {
            console.log('📥 استيراد الحركات:', movements.length);
            const movementsForDb = movements.map((m: any) => ({
              id: m.id,
              product_id: m.productId || m.product_id,
              type: m.type,
              quantity: m.quantity,
              notes: m.notes,
              created_at: m.created_at || m.createdAt,
              updated_at: m.updated_at || m.updatedAt
            }));
            const { error } = await supabase.from('movements').insert(movementsForDb);
            if (error) {
              console.error('❌ خطأ في استيراد الحركات:', error);
            } else {
              console.log(`✅ تم استيراد ${movementsForDb.length} حركة`);
              importedCount += movementsForDb.length;
            }
          } catch (err) {
            console.error('❌ خطأ في استيراد الحركات:', err);
          }
        }

        // عرض النتيجة
        if (importedCount > 0) {
          showToast(
            isRTL 
              ? `✅ تم استيراد ${importedCount} عنصر بنجاح`
              : `✅ ${importedCount} éléments importés avec succès`,
            'success'
          );
          console.log('🔄 إعادة تحميل الصفحة...');
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        } else {
          showToast(isRTL ? '❌ لم يتم العثور على بيانات للاستيراد' : '❌ Aucune donnée trouvée à importer', 'warning');
        }
      } catch (error) {
        console.error('❌ خطأ في الاستيراد:', error);
        showToast(
          isRTL
            ? 'خطأ في الاستيراد: ' + (error instanceof Error ? error.message : 'خطأ غير معروف')
            : 'Erreur lors de l\'importation: ' + (error instanceof Error ? error.message : 'Erreur inconnue'),
          'error'
        );
      }
    };

    reader.onerror = () => {
      console.error('❌ خطأ في قراءة الملف');
      showToast(isRTL ? 'خطأ في قراءة الملف' : 'Erreur lors de la lecture du fichier', 'error');
    };

    reader.readAsText(file);
  };

  return (
    <>
      <button
        onClick={handleClick}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title={isRTL ? 'استعادة البيانات من ملف JSON' : 'Restaurer les données depuis un fichier JSON'}
      >
        <Upload size={18} />
        <span className="hidden md:inline">
          {isLoading ? (isRTL ? 'جاري الاستيراد...' : 'Importation en cours...') : (isRTL ? 'استعادة البيانات' : 'Restaurer les données')}
        </span>
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />
    </>
  );
};

export default RestoreDataButton;
