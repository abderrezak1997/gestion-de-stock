import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, ArrowDownRight, ArrowUpRight, Filter, TrendingUp } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { Movement, Product, Client, Supplier } from '../types'
import {
  getAllProducts
} from '../services/supabase/productService'
import {
  getAllClients
} from '../services/supabase/clientService'
import {
  getAllSuppliers
} from '../services/supabase/supplierService'
import {
  getAllMovements,
  addMovement as addMovementService
} from '../services/supabase/movementService'

const Movements = () => {
  const [movements, setMovements] = useState<Movement[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filterType, setFilterType] = useState<'all' | 'in' | 'out' | 'adjustment'>('all')
  const { showToast } = useToast()
  const { t, isRTL, language } = useLanguage()

  // دالة للحصول على locale المناسب للتاريخ
  const getDateLocale = () => {
    return language === 'fr' ? 'fr-FR' : 'ar-SA';
  };

  // تحميل البيانات من Supabase عند تحميل الصفحة
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [movementsData, productsData, clientsData, suppliersData] = await Promise.all([
          getAllMovements(),
          getAllProducts(),
          getAllClients(),
          getAllSuppliers()
        ]);
        
        setMovements(movementsData);
        setProducts(productsData);
        setClients(clientsData);
        setSuppliers(suppliersData);
        
        console.log('تم تحميل البيانات من Supabase', {
          movements: movementsData.length,
          products: productsData.length,
          clients: clientsData.length,
          suppliers: suppliersData.length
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
  
  // Form state
  const [formData, setFormData] = useState({
    productId: '',
    type: 'in' as 'in' | 'out' | 'adjustment',
    quantity: 0,
    reason: '',
    notes: '',
    clientId: '',
    supplierId: '',
    costPrice: 0,
    sellingPrice: 0,
  })

  // إضافة حركة جديدة
  const handleAddMovement = async () => {
    try {
      const selectedProduct = products.find(p => p.id === formData.productId);
      if (!selectedProduct) {
        showToast('يرجى اختيار منتج صحيح', 'error');
        return;
      }

      const newMovement = await addMovementService({
        productId: formData.productId,
        productName: selectedProduct.name,
        type: formData.type,
        quantity: formData.quantity,
        reason: formData.reason,
        notes: formData.notes,
        date: new Date(),
        clientId: formData.clientId || undefined,
        supplierId: formData.supplierId || undefined,
        costPrice: formData.costPrice || undefined,
        sellingPrice: formData.sellingPrice || undefined,
        totalAmount: formData.type === 'in' && formData.costPrice ? 
          formData.quantity * formData.costPrice : 
          formData.type === 'out' && formData.sellingPrice ? 
          formData.quantity * formData.sellingPrice : undefined
      });
      
      setMovements(prev => [newMovement, ...prev]);
      showToast(t.successfulSave, 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في إضافة الحركة:', error);
      showToast(t.errorSaving, 'error');
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      productId: '',
      type: 'in',
      quantity: 0,
      reason: '',
      notes: '',
      clientId: '',
      supplierId: '',
      costPrice: 0,
      sellingPrice: 0,
    });
  };

  // تصفية الحركات حسب النوع
  const filteredMovements = movements.filter(movement => {
    if (filterType === 'all') return true;
    return movement.type === filterType;
  });

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <ArrowDownRight className="text-green-600" size={20} />;
      case 'out':
        return <ArrowUpRight className="text-red-600" size={20} />;
      case 'adjustment':
        return <TrendingUp className="text-blue-600" size={20} />;
      default:
        return <TrendingUp className="text-gray-600" size={20} />;
    }
  };

  const getMovementTypeText = (type: string) => {
    switch (type) {
      case 'in':
        return t.addStock;
      case 'out':
        return t.removeStock;
      case 'adjustment':
        return t.adjustStock;
      default:
        return type;
    }
  };

  const getMovementColor = (type: string) => {
    switch (type) {
      case 'in':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'out':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'adjustment':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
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
          <TrendingUp className="text-blue-600" />
          {t.movements}
        </h1>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          {t.movementAddNew}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="p-4">
          <div className="flex items-center gap-4">
            <Filter size={20} className="text-gray-600" />
            <div className="flex gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'all' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
{t.all} ({movements.length})
              </button>
              <button
                onClick={() => setFilterType('in')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'in' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
{t.addStock} ({movements.filter(m => m.type === 'in').length})
              </button>
              <button
                onClick={() => setFilterType('out')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'out' 
                    ? 'bg-red-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
{t.removeStock} ({movements.filter(m => m.type === 'out').length})
              </button>
              <button
                onClick={() => setFilterType('adjustment')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'adjustment' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
{t.adjustStock} ({movements.filter(m => m.type === 'adjustment').length})
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Movements List */}
      <div className="space-y-4">
        {filteredMovements.map((movement, index) => (
          <motion.div
            key={movement.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getMovementIcon(movement.type)}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {movement.productName}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getMovementColor(movement.type)}`}>
                          {getMovementTypeText(movement.type)}
                        </span>
                        <span className="text-sm text-gray-600">
                          {t.fieldQuantity}: {movement.quantity}
                        </span>
                        {movement.totalAmount && (
                          <span className="text-sm text-gray-600">
                            {t.amount}: {movement.totalAmount} {t.currency}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(movement.date).toLocaleDateString(getDateLocale())}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(movement.date).toLocaleTimeString(getDateLocale())}
                    </p>
                  </div>
                </div>
                
                {(movement.reason || movement.notes) && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      {movement.reason || movement.notes}
                    </p>
                  </div>
                )}
                
                {(movement.clientName || movement.supplierName) && (
                  <div className="mt-3 flex gap-4 text-sm text-gray-600">
                    {movement.clientName && (
                      <span>{t.client}: {movement.clientName}</span>
                    )}
                    {movement.supplierName && (
                      <span>{t.supplier}: {movement.supplierName}</span>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredMovements.length === 0 && (
        <Card>
          <div className="p-8 text-center">
            <TrendingUp size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">{t.noMovementsAvailable}</p>
            <p className="text-sm text-gray-500 mt-2">
              {t.addMovementsToTrack}
            </p>
          </div>
        </Card>
      )}

      {/* Add Movement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={t.addNewMovement}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.movementProduct} *
              </label>
              <select
                value={formData.productId}
                onChange={(e) => setFormData(prev => ({ ...prev, productId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">{t.selectProduct}</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({t.currentStock}: {product.quantity})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.movementType} *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'in' | 'out' | 'adjustment' }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="in">{t.addStock}</option>
                <option value="out">{t.removeStock}</option>
                <option value="adjustment">{t.adjustStock}</option>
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
                min="1"
                required
              />
            </div>
            
            {formData.type === 'in' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.costPrice}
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
            )}
            
            {formData.type === 'out' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.sellingPrice}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData(prev => ({ ...prev, sellingPrice: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                />
              </div>
            )}
            
            {formData.type === 'out' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.client}
                </label>
                <select
                  value={formData.clientId}
                  onChange={(e) => setFormData(prev => ({ ...prev, clientId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">{t.selectClientOptional}</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            {formData.type === 'in' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.supplier}
                </label>
                <select
                  value={formData.supplierId}
                  onChange={(e) => setFormData(prev => ({ ...prev, supplierId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">{t.selectSupplierOptional}</option>
                  {suppliers.map(supplier => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.reason}
            </label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t.movementReason}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.notes}
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder={t.additionalNotes}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={handleCloseModal}>
              {t.cancel}
            </Button>
            <Button onClick={handleAddMovement}>
              {t.addMovement}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Movements;
