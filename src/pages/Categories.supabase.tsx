import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, LayoutGrid, Package } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { Category } from '../types'
import {
  getAllCategories,
  addCategory as addCategoryService,
  updateCategory as updateCategoryService,
  deleteCategory as deleteCategoryService
} from '../services/supabase/categoryService'

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast();
  const { isRTL } = useLanguage();
  
  // تحميل البيانات من Supabase عند تحميل الصفحة
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true)
        const storedCategories = await getAllCategories();
        setCategories(storedCategories);
        console.log('تم تحميل الفئات من Supabase', storedCategories);
      } catch (error) {
        console.error('خطأ في تحميل الفئات من Supabase', error);
        showToast('حدث خطأ أثناء تحميل الفئات', 'error');
      } finally {
        setLoading(false)
      }
    };
    
    loadCategories();
  }, [showToast]);

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3B82F6'
  })

  // إضافة فئة جديدة
  const handleAddCategory = async () => {
    try {
      const newCategory = await addCategoryService({
        name: formData.name,
        description: formData.description,
        color: formData.color,
      });
      
      setCategories(prev => [newCategory, ...prev]);
      showToast('تم إضافة الفئة بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في إضافة الفئة:', error);
      showToast('حدث خطأ أثناء إضافة الفئة', 'error');
    }
  };

  // تحديث فئة
  const handleUpdateCategory = async () => {
    if (!editingCategory) return;
    
    try {
      const updatedCategory = await updateCategoryService(editingCategory.id, {
        name: formData.name,
        description: formData.description,
        color: formData.color,
      });
      
      setCategories(prev => prev.map(c => c.id === editingCategory.id ? updatedCategory : c));
      showToast('تم تحديث الفئة بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في تحديث الفئة:', error);
      showToast('حدث خطأ أثناء تحديث الفئة', 'error');
    }
  };

  // حذف فئة
  const handleDeleteCategory = async (categoryId: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الفئة؟')) return;
    
    try {
      await deleteCategoryService(categoryId);
      setCategories(prev => prev.filter(c => c.id !== categoryId));
      showToast('تم حذف الفئة بنجاح', 'success');
    } catch (error) {
      console.error('خطأ في حذف الفئة:', error);
      showToast('حدث خطأ أثناء حذف الفئة', 'error');
    }
  };

  const handleSubmit = () => {
    if (editingCategory) {
      handleUpdateCategory();
    } else {
      handleAddCategory();
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      color: category.color || '#3B82F6',
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      color: '#3B82F6'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <LayoutGrid className="text-blue-600" />
          الفئات
        </h1>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          إضافة فئة
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((category, index) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color || '#3B82F6' }}
                    />
                    <h3 className="text-lg font-semibold text-gray-800">
                      {category.name}
                    </h3>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(category)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                {category.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {category.description}
                  </p>
                )}
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Package size={16} />
                  <span>{category.productCount || 0} منتج</span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {categories.length === 0 && (
        <Card>
          <div className="p-8 text-center">
            <LayoutGrid size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">لا توجد فئات متاحة</p>
            <p className="text-sm text-gray-500 mt-2">
              أضف فئات لتنظيم منتجاتك بشكل أفضل
            </p>
          </div>
        </Card>
      )}

      {/* Add/Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingCategory ? 'تعديل الفئة' : 'إضافة فئة جديدة'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              اسم الفئة *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              الوصف
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              اللون
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
              />
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="#3B82F6"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={handleCloseModal}>
              إلغاء
            </Button>
            <Button onClick={handleSubmit}>
              {editingCategory ? 'تحديث' : 'إضافة'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Categories;
