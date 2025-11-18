import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { motion } from 'framer-motion'
import { Plus, Search, Edit, Trash2, Users } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { Supplier } from '../types'
import {
  getAllSuppliers,
  addSupplier as addSupplierService,
  updateSupplier as updateSupplierService,
  deleteSupplier as deleteSupplierService
} from '../services/supabase/supplierService'

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast();
  const { isRTL, t } = useLanguage();
  
  // تحميل البيانات من Supabase عند تحميل الصفحة
  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        setLoading(true)
        const storedSuppliers = await getAllSuppliers();
        setSuppliers(storedSuppliers);
        console.log('تم تحميل الموردين من Supabase', storedSuppliers);
      } catch (error) {
        console.error('خطأ في تحميل الموردين من Supabase', error);
        showToast('حدث خطأ أثناء تحميل الموردين', 'error');
      } finally {
        setLoading(false)
      }
    };
    
    loadSuppliers();
  }, [showToast]);

  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  })

  // إضافة مورد جديد
  const handleAddSupplier = async () => {
    try {
      const newSupplier = await addSupplierService({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      });
      
      setSuppliers(prev => [newSupplier, ...prev]);
      showToast('تم إضافة المورد بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في إضافة المورد:', error);
      showToast('حدث خطأ أثناء إضافة المورد', 'error');
    }
  };

  // تحديث مورد
  const handleUpdateSupplier = async () => {
    if (!editingSupplier) return;
    
    try {
      const updatedSupplier = await updateSupplierService(editingSupplier.id, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      });
      
      setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? updatedSupplier : s));
      showToast('تم تحديث المورد بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في تحديث المورد:', error);
      showToast('حدث خطأ أثناء تحديث المورد', 'error');
    }
  };

  // حذف مورد
  const handleDeleteSupplier = async (supplierId: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المورد؟')) return;
    
    try {
      await deleteSupplierService(supplierId);
      setSuppliers(prev => prev.filter(s => s.id !== supplierId));
      showToast('تم حذف المورد بنجاح', 'success');
    } catch (error) {
      console.error('خطأ في حذف المورد:', error);
      showToast('حدث خطأ أثناء حذف المورد', 'error');
    }
  };

  const handleSubmit = () => {
    if (editingSupplier) {
      handleUpdateSupplier();
    } else {
      handleAddSupplier();
    }
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSupplier(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
    });
  };

  // تصفية الموردين حسب البحث
  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (supplier.email && supplier.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (supplier.phone && supplier.phone.toLowerCase().includes(searchQuery.toLowerCase()))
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
          <Users className="text-blue-600" />
          {t.suppliers}
        </h1>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          {t.supplierAddNew}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={`${t.search} ${t.suppliers}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      {/* Suppliers Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.fieldName}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.email}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.phone}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.address}</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier, index) => (
                <motion.tr
                  key={supplier.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">{supplier.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{supplier.email || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{supplier.phone || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{supplier.address || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(supplier)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title={t.buttonUpdate}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteSupplier(supplier.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title={t.delete}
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

      {filteredSuppliers.length === 0 && (
        <Card>
          <div className="p-8 text-center">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">{t.noSuppliersAvailable}</p>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-2">
                {t.tryDifferentSearchOrAdd}
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Add/Edit Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingSupplier ? t.editSupplier : t.addNewSupplier}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.fieldName} *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t.enterSupplierName}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.email}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t.enterEmail}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.phone}
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t.enterPhone}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.address}
            </label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder={t.enterAddress}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={handleCloseModal}>
              {t.cancel}
            </Button>
            <Button onClick={handleSubmit}>
              {editingSupplier ? t.buttonUpdate : t.buttonAdd}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Suppliers;
