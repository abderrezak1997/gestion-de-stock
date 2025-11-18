import React, { useState, useEffect } from 'react';
import { 
  getAllProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct,
  getAllCategories,
  getAllSuppliers
} from '../services/stockService';
import { Product, Category, Supplier } from '../types';
import Button from './Button';
import Modal from './Modal';
import Card from './Card';

const ProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product> | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // تحميل البيانات عند تحميل المكون
  useEffect(() => {
    loadData();
  }, []);
  
  // تحميل جميع البيانات اللازمة
  const loadData = () => {
    const productsData = getAllProducts();
    const categoriesData = getAllCategories();
    const suppliersData = getAllSuppliers();
    
    setProducts(productsData);
    setCategories(categoriesData);
    setSuppliers(suppliersData);
  };
  
  // فتح نافذة إضافة منتج جديد
  const handleAddNew = () => {
    setCurrentProduct({
      name: '',
      description: '',
      category: categories.length > 0 ? categories[0].id : '',
      supplier: suppliers.length > 0 ? suppliers[0].id : '',
      quantity: 0,
      minQuantity: 0,
      unitPrice: 0
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };
  
  // فتح نافذة تعديل منتج
  const handleEdit = (product: Product) => {
    setCurrentProduct(product);
    setIsEditing(true);
    setIsModalOpen(true);
  };
  
  // حذف منتج
  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      deleteProduct(id);
      loadData();
    }
  };
  
  // حفظ المنتج (إضافة أو تعديل)
  const handleSave = (formData: Partial<Product>) => {
    if (isEditing && currentProduct?.id) {
      updateProduct(currentProduct.id, formData);
    } else {
      addProduct(formData as Omit<Product, 'id' | 'createdAt' | 'updatedAt'>);
    }
    
    setIsModalOpen(false);
    loadData();
  };
  
  // تغيير قيم نموذج المنتج
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let parsedValue: any = value;
    
    // تحويل القيم العددية
    if (name === 'quantity' || name === 'minQuantity' || name === 'unitPrice') {
      parsedValue = parseFloat(value) || 0;
    }
    
    setCurrentProduct(prev => ({
      ...prev,
      [name]: parsedValue
    }));
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">إدارة المنتجات</h1>
        <Button onClick={handleAddNew}>إضافة منتج جديد</Button>
      </div>
      
      {products.length === 0 ? (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500">لا توجد منتجات. انقر على "إضافة منتج جديد" لإضافة أول منتج.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(product => (
            <Card key={product.id} className="p-0">
              <div className="p-4">
                <h3 className="font-bold text-lg">{product.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{product.description}</p>
                
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">الكمية:</span>
                  <span className={`text-sm ${product.quantity <= product.minQuantity ? 'text-red-500 font-bold' : ''}`}>
                    {product.quantity}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm font-medium">السعر:</span>
                  <span className="text-sm">{((product.unitPrice ?? product.sellingPrice) ?? 0).toFixed(2)} د.ج</span>
                </div>
                
                <div className="mt-4 flex justify-end space-x-2 rtl:space-x-reverse">
                  <Button 
                    onClick={() => handleEdit(product)}
                    variant="secondary"
                    size="sm"
                  >
                    تعديل
                  </Button>
                  <Button 
                    onClick={() => handleDelete(product.id)}
                    variant="danger"
                    size="sm"
                  >
                    حذف
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      
      {isModalOpen && currentProduct && (
        <Modal 
          isOpen={isModalOpen}
          title={isEditing ? "تعديل منتج" : "إضافة منتج جديد"} 
          onClose={() => setIsModalOpen(false)}
        >
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            handleSave(currentProduct);
          }}>
            <div>
              <label className="block text-sm font-medium mb-1">اسم المنتج</label>
              <input
                type="text"
                name="name"
                value={currentProduct.name || ''}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">الوصف</label>
              <textarea
                name="description"
                value={currentProduct.description || ''}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">الفئة</label>
                <select
                  name="category"
                  value={currentProduct.category || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  required
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">المورد</label>
                <select
                  name="supplier"
                  value={currentProduct.supplier || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  required
                >
                  {suppliers.map(supplier => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">الكمية</label>
                <input
                  type="number"
                  name="quantity"
                  value={currentProduct.quantity || 0}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  min="0"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">الحد الأدنى</label>
                <input
                  type="number"
                  name="minQuantity"
                  value={currentProduct.minQuantity || 0}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  min="0"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">السعر</label>
                <input
                  type="number"
                  name="unitPrice"
                  value={currentProduct.unitPrice || 0}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <Button 
                type="button" 
                variant="secondary"
                onClick={() => setIsModalOpen(false)}
                className="mr-2"
              >
                إلغاء
              </Button>
              <Button type="submit">
                {isEditing ? "حفظ التعديلات" : "إضافة منتج"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ProductManager;
