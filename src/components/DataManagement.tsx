import React, { useState } from 'react';
import { Download, Database, Trash2 } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';
import { useLanguage } from '../contexts/LanguageContext';
import { resetApplicationData } from '../utils/localStorage';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';

interface DataManagementProps {
  className?: string;
}

const DataManagement: React.FC<DataManagementProps> = ({ className = '' }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Handle export data from Supabase
  const handleExportData = async () => {
    try {
      showToast('جاري تصدير البيانات...', 'info');
      
      const exportData: any = {};
      
      // تصدير الفئات
      const { data: categories } = await supabase.from('categories').select('*');
      if (categories) {
        exportData.categories = categories;
        console.log(`✅ تم تصدير ${categories.length} فئة`);
      }
      
      // تصدير الموردين
      const { data: suppliers } = await supabase.from('suppliers').select('*');
      if (suppliers) {
        exportData.suppliers = suppliers;
        console.log(`✅ تم تصدير ${suppliers.length} مورد`);
      }
      
      // تصدير العملاء
      const { data: clients } = await supabase.from('clients').select('*');
      if (clients) {
        exportData.clients = clients;
        console.log(`✅ تم تصدير ${clients.length} عميل`);
      }
      
      // تصدير المنتجات
      const { data: products } = await supabase.from('products').select('*');
      if (products) {
        exportData.products = products;
        console.log(`✅ تم تصدير ${products.length} منتج`);
      }
      
      // تصدير الحركات
      const { data: movements } = await supabase.from('movements').select('*');
      if (movements) {
        exportData.movements = movements;
        console.log(`✅ تم تصدير ${movements.length} حركة`);
      }
      
      // تحويل البيانات إلى JSON
      const jsonString = JSON.stringify(exportData, null, 2);
      
      // إنشاء رابط التحميل
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `stock-management-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      // Show success message
      showToast('تم تصدير البيانات بنجاح', 'success');
      
      // Close the dropdown
      setShowDropdown(false);
    } catch (error) {
      console.error('Error exporting data:', error);
      showToast('خطأ في تصدير البيانات: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'), 'error');
    }
  };
  
  // Handle data deletion
  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
    setShowDropdown(false);
  };
  
  const handleConfirmDelete = () => {
    try {
      const result = resetApplicationData();
      
      showToast(
        result.success ? 
          (t?.dataDeleted || 'تم حذف جميع البيانات بنجاح') :
          (result.message || t?.dataDeleteError || 'خطأ في حذف البيانات'),
        result.success ? 'success' : 'error'
      );
      
      // Reload page after successful deletion to apply changes
      if (result.success) {
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (error) {
      console.error('Error deleting data:', error);
      showToast(t?.dataDeleteError || 'خطأ في حذف البيانات', 'error');
    }
    
    setShowDeleteConfirm(false);
  };
  
  return (
    <>
      <div className={`relative ${className}`}>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-1 px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
          title={t?.dataManagement || 'إدارة البيانات'}
        >
          <Database size={18} />
          <span className="text-sm hidden md:inline">
            {t?.dataManagement || 'إدارة البيانات'}
          </span>
        </button>
        
        {showDropdown && (
          <div className="absolute right-0 mt-2 w-48 py-2 bg-white rounded-md shadow-xl z-20">
            <button
              onClick={handleExportData}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              <Download size={16} />
              {t?.backupData || 'نسخ احتياطي'}
            </button>
            
            <div className="border-t border-gray-200 my-1"></div>
            
            <button
              onClick={handleDeleteClick}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 size={16} />
              {t?.resetData || 'حذف جميع البيانات'}
            </button>
          </div>
        )}
      </div>
      
      {/* Boîte de dialogue de confirmation pour la suppression de données */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title={t?.resetData || 'Supprimer toutes les données'}
        message={t?.deleteConfirm || 'Toutes les données du système seront supprimées. Cette action est irréversible. Êtes-vous sûr?'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        variant="danger"
      />
    </>
  );
};

export default DataManagement;
