import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { motion } from 'framer-motion'
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { Product } from '../types'
import {
  getAllProducts,
  addProduct as addProductService,
  updateProduct as updateProductService,
  deleteProduct as deleteProductService
} from '../services/supabase/productService'

const Products = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast();
  const { isRTL } = useLanguage();
  
  // تحميل البيانات من Supabase عند تحميل الصفحة
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true)
        const storedProducts = await getAllProducts();
        setProducts(storedProducts);
        console.log('تم تحميل المنتجات من Supabase', storedProducts);
      } catch (error) {
        console.error('خطأ في تحميل المنتجات من Supabase', error);
        showToast('حدث خطأ أثناء تحميل المنتجات', 'error');
      } finally {
        setLoading(false)
      }
    };
    
    loadProducts();
  }, [showToast]);

  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    supplier: '',
    quantity: 0,
    minQuantity: 0,
    costPrice: 0,
    sellingPrice: 0,
    unit: 'قطعة',
    barcode: '',
    imageUrl: ''
  })

  // إضافة منتج جديد
  const handleAddProduct = async () => {
    try {
      const newProduct = await addProductService({
        name: formData.name,
        description: formData.description,
        category: formData.category,
        supplier: formData.supplier,
        quantity: formData.quantity,
        minQuantity: formData.minQuantity,
        costPrice: formData.costPrice,
        sellingPrice: formData.sellingPrice,
        unit: formData.unit,
        barcode: formData.barcode,
        imageUrl: formData.imageUrl
      });
      
      setProducts(prev => [newProduct, ...prev]);
      showToast('تم إضافة المنتج بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في إضافة المنتج:', error);
      showToast('حدث خطأ أثناء إضافة المنتج', 'error');
    }
  };

  // تحديث منتج
  const handleUpdateProduct = async () => {
    if (!editingProduct) return;
    
    try {
      const updatedProduct = await updateProductService(editingProduct.id, {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        supplier: formData.supplier,
        quantity: formData.quantity,
        minQuantity: formData.minQuantity,
        costPrice: formData.costPrice,
        sellingPrice: formData.sellingPrice,
        unit: formData.unit,
        barcode: formData.barcode,
        imageUrl: formData.imageUrl
      });
      
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? updatedProduct : p));
      showToast('تم تحديث المنتج بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في تحديث المنتج:', error);
      showToast('حدث خطأ أثناء تحديث المنتج', 'error');
    }
  };

  // حذف منتج
  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    
    try {
      await deleteProductService(productId);
      setProducts(prev => prev.filter(p => p.id !== productId));
      showToast('تم حذف المنتج بنجاح', 'success');
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error);
      showToast('حدث خطأ أثناء حذف المنتج', 'error');
    }
  };

  const handleSubmit = () => {
    if (editingProduct) {
      handleUpdateProduct();
    } else {
      handleAddProduct();
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      supplier: product.supplier,
      quantity: product.quantity,
      minQuantity: product.minQuantity,
      costPrice: product.costPrice ?? 0,
      sellingPrice: product.sellingPrice,
      unit: product.unit || 'قطعة',
      barcode: product.barcode || '',
      imageUrl: product.imageUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      category: '',
      supplier: '',
      quantity: 0,
      minQuantity: 0,
      costPrice: 0,
      sellingPrice: 0,
      unit: 'قطعة',
      barcode: '',
      imageUrl: ''
    });
  };

  // تصفية المنتجات حسب البحث
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (product.barcode && product.barcode.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
          <Package className="text-blue-600" />
          المنتجات
        </h1>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          إضافة منتج
        </Button>
      </div>

      {/* Search */}
      <Card>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="البحث في المنتجات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <p><span className="font-medium">الفئة:</span> {product.category}</p>
                  <p><span className="font-medium">المورد:</span> {product.supplier}</p>
                  <p><span className="font-medium">الكمية:</span> {product.quantity} {product.unit || 'قطعة'}</p>
                  <p><span className="font-medium">سعر البيع:</span> {product.sellingPrice} ريال</p>
                  {product.barcode && (
                    <p><span className="font-medium">الباركود:</span> {product.barcode}</p>
                  )}
                </div>
                
                {product.quantity <= product.minQuantity && (
                  <div className="mt-4 p-2 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm font-medium">⚠️ المخزون منخفض</p>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <div className="p-8 text-center">
            <Package size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">لا توجد منتجات متاحة</p>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-2">
                جرب البحث بكلمات مختلفة أو أضف منتجات جديدة
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                اسم المنتج *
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
                الفئة *
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                المورد *
              </label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData(prev => ({ ...prev, supplier: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الكمية *
              </label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الحد الأدنى
              </label>
              <input
                type="number"
                value={formData.minQuantity}
                onChange={(e) => setFormData(prev => ({ ...prev, minQuantity: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                سعر التكلفة
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.costPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, costPrice: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                سعر البيع *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.sellingPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, sellingPrice: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الوحدة
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="قطعة">قطعة</option>
                <option value="كرتون">كرتون</option>
                <option value="كيلو">كيلو</option>
                <option value="لتر">لتر</option>
                <option value="متر">متر</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الباركود
              </label>
              <input
                type="text"
                value={formData.barcode}
                onChange={(e) => setFormData(prev => ({ ...prev, barcode: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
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
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={handleCloseModal}>
              إلغاء
            </Button>
            <Button onClick={handleSubmit}>
              {editingProduct ? 'تحديث' : 'إضافة'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Products;
