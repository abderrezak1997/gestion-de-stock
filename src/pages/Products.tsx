import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { motion } from 'framer-motion'
import { Plus, Search, Package, Edit, Trash2, Grid3X3, List, RefreshCw } from 'lucide-react'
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
import { getAllCategories } from '../services/supabase/categoryService'
import { getAllSuppliers } from '../services/supabase/supplierService'
import { Category, Supplier } from '../types'

const Products = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast();
  const { t, isRTL } = useLanguage();
  
  // تحميل البيانات من Supabase عند تحميل الصفحة
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [storedProducts, storedCategories, storedSuppliers] = await Promise.all([
          getAllProducts(),
          getAllCategories(),
          getAllSuppliers()
        ]);
        setProducts(storedProducts);
        setCategories(storedCategories);
        setSuppliers(storedSuppliers);
        console.log('تم تحميل البيانات من Supabase', {
          products: storedProducts.length,
          categories: storedCategories.length,
          suppliers: storedSuppliers.length
        });
      } catch (error) {
        console.error('خطأ في تحميل البيانات من Supabase', error);
        showToast('حدث خطأ أثناء تحميل البيانات', 'error');
      } finally {
        setLoading(false)
      }
    };
    
    loadData();
  }, [showToast]);

  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    categoryId: '',
    supplier: '',
    supplierId: '',
    quantity: 0,
    minQuantity: 0,
    sellingPrice: 0,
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
        categoryId: formData.categoryId,
        supplier: formData.supplier,
        supplierId: formData.supplierId,
        quantity: formData.quantity,
        minQuantity: formData.minQuantity,
        sellingPrice: formData.sellingPrice,
        barcode: formData.barcode,
        imageUrl: formData.imageUrl
      });
      
      setProducts(prev => [newProduct, ...prev]);
      showToast(t.successfulSave, 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في إضافة المنتج:', error);
      showToast(t.errorSaving, 'error');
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
        categoryId: formData.categoryId,
        supplier: formData.supplier,
        supplierId: formData.supplierId,
        quantity: formData.quantity,
        minQuantity: formData.minQuantity,
        sellingPrice: formData.sellingPrice,
        barcode: formData.barcode,
        imageUrl: formData.imageUrl
      });
      
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? updatedProduct : p));
      showToast(t.successfulUpdate, 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في تحديث المنتج:', error);
      showToast(t.errorSaving, 'error');
    }
  };

  // حذف منتج
  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    
    try {
      await deleteProductService(productId);
      setProducts(prev => prev.filter(p => p.id !== productId));
      showToast(t.successfulDelete, 'success');
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error);
      showToast(t.errorSaving, 'error');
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
      categoryId: product.categoryId || '',
      supplier: product.supplier,
      supplierId: product.supplierId || '',
      quantity: product.quantity,
      minQuantity: product.minQuantity,
      sellingPrice: product.sellingPrice,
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
      categoryId: '',
      supplier: '',
      supplierId: '',
      quantity: 0,
      minQuantity: 0,
      sellingPrice: 0,
      barcode: '',
      imageUrl: ''
    });
  };

  // توليد رمز باركود فريد تلقائياً
  const generateBarcode = () => {
    // توليد رقم عشوائي من 13 رقم (معيار EAN-13)
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    const barcode = (timestamp + random).slice(-13);
    setFormData(prev => ({ ...prev, barcode }));
    showToast('تم توليد الباركود بنجاح', 'success');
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
          {t.products}
        </h1>
        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
              title="عرض شبكي"
            >
              <Grid3X3 size={18} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
              title="عرض جدولي"
            >
              <List size={18} />
            </button>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus size={20} />
            {t.add} {t.productName}
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={`${t.search} ${t.products}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      {/* Products Display */}
      {viewMode === 'grid' ? (
        /* Grid View */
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
                    <p><span className="font-medium">{t.fieldCategory}:</span> {product.category}</p>
                    <p><span className="font-medium">{t.fieldSupplier}:</span> {product.supplier}</p>
                    <p><span className="font-medium">{t.fieldQuantity}:</span> {product.quantity}</p>
                    <p><span className="font-medium">{t.sellingPrice}:</span> {product.sellingPrice} {t.currency}</p>
                    {product.barcode && (
                      <p><span className="font-medium">{t.barcode}:</span> {product.barcode}</p>
                    )}
                  </div>
                  
                  {product.quantity <= product.minQuantity && (
                    <div className="mt-4 p-2 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-600 text-sm font-medium">⚠️ {t.lowStockWarning}</p>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Table View */
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.productName}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.fieldCategory}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.fieldSupplier}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.fieldQuantity}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.sellingPrice}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.status}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map((product, index) => (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        {product.barcode && (
                          <div className="text-sm text-gray-500">{t.barcode}: {product.barcode}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.supplier}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.sellingPrice.toLocaleString()} {t.currency}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {product.quantity <= product.minQuantity ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          {t.lowStock}
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {t.available}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {filteredProducts.length === 0 && (
        <Card>
          <div className="p-8 text-center">
            <Package size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">{t.noProductsAvailable}</p>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-2">
                {t.tryDifferentSearchOrAdd}
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingProduct ? t.editProduct : t.addNewProduct}
      >
        <div className="space-y-6">
          {/* Section 1: معلومات أساسية */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-blue-500">
              📋 معلومات أساسية
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.fieldName} *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="أدخل اسم المنتج"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.fieldCategory} *
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => {
                    const selectedCategory = categories.find(c => c.id === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      categoryId: e.target.value,
                      category: selectedCategory?.name || ''
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">{t.selectCategory}</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 mt-4">
                الوصف
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                placeholder="أدخل وصف المنتج (اختياري)"
              />
            </div>
          </div>

          {/* Section 2: المورد والمخزون */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-green-500">
              📦 المورد والمخزون
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.fieldSupplier} *
                </label>
                <select
                  value={formData.supplierId}
                  onChange={(e) => {
                    const selectedSupplier = suppliers.find(s => s.id === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      supplierId: e.target.value,
                      supplier: selectedSupplier?.name || ''
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">{t.selectSupplier}</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.fieldQuantity} *
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  placeholder="الكمية الحالية"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.productMinQuantity}
                </label>
                <input
                  type="number"
                  value={formData.minQuantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, minQuantity: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  placeholder="الحد الأدنى للمخزون"
                />
              </div>
            </div>
          </div>

          {/* Section 3: الأسعار والباركود */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-purple-500">
              💰 الأسعار والباركود
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.sellingPrice} *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData(prev => ({ ...prev, sellingPrice: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  placeholder="سعر البيع"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الباركود
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData(prev => ({ ...prev, barcode: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="الباركود (اختياري)"
                  />
                  <button
                    type="button"
                    onClick={generateBarcode}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 whitespace-nowrap"
                    title="توليد باركود تلقائي"
                  >
                    <RefreshCw size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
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
