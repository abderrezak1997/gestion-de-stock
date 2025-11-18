import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { motion } from 'framer-motion'
import { Plus, Search, Edit, Trash2, Users } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { Client } from '../types'
import {
  getAllClients,
  addClient as addClientService,
  updateClient as updateClientService,
  deleteClient as deleteClientService
} from '../services/supabase/clientService'

const Clients = () => {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast();
  const { isRTL, t } = useLanguage();
  
  // تحميل البيانات من Supabase عند تحميل الصفحة
  useEffect(() => {
    const loadClients = async () => {
      try {
        setLoading(true)
        const storedClients = await getAllClients();
        setClients(storedClients);
        console.log('تم تحميل العملاء من Supabase', storedClients);
      } catch (error) {
        console.error('خطأ في تحميل العملاء من Supabase', error);
        showToast('حدث خطأ أثناء تحميل العملاء', 'error');
      } finally {
        setLoading(false)
      }
    };
    
    loadClients();
  }, [showToast]);

  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    address: '',
    city: '',
  })

  // إضافة عميل جديد
  const handleAddClient = async () => {
    try {
      const newClient = await addClientService({
        name: formData.name,
        company: formData.company,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
      });
      
      setClients(prev => [newClient, ...prev]);
      showToast('تم إضافة العميل بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في إضافة العميل:', error);
      showToast('حدث خطأ أثناء إضافة العميل', 'error');
    }
  };

  // تحديث عميل
  const handleUpdateClient = async () => {
    if (!editingClient) return;
    
    try {
      const updatedClient = await updateClientService(editingClient.id, {
        name: formData.name,
        company: formData.company,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
      });
      
      setClients(prev => prev.map(c => c.id === editingClient.id ? updatedClient : c));
      showToast('تم تحديث العميل بنجاح', 'success');
      handleCloseModal();
    } catch (error) {
      console.error('خطأ في تحديث العميل:', error);
      showToast('حدث خطأ أثناء تحديث العميل', 'error');
    }
  };

  // حذف عميل
  const handleDeleteClient = async (clientId: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا العميل؟')) return;
    
    try {
      await deleteClientService(clientId);
      setClients(prev => prev.filter(c => c.id !== clientId));
      showToast('تم حذف العميل بنجاح', 'success');
    } catch (error) {
      console.error('خطأ في حذف العميل:', error);
      showToast('حدث خطأ أثناء حذف العميل', 'error');
    }
  };

  const handleSubmit = () => {
    if (editingClient) {
      handleUpdateClient();
    } else {
      handleAddClient();
    }
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      company: client.company || '',
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || '',
      city: client.city || '',
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingClient(null);
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      address: '',
      city: '',
    });
  };

  // تصفية العملاء حسب البحث
  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (client.company && client.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (client.email && client.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (client.phone && client.phone.toLowerCase().includes(searchQuery.toLowerCase()))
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
          {t.clients}
        </h1>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          {t.clientAddNew}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={`${t.search} ${t.clients}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      {/* Clients Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.fieldName}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.company}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.email}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.phone}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.city}</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{t.address}</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client, index) => (
                <motion.tr
                  key={client.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">{client.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{client.company || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{client.email || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{client.phone || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{client.city || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{client.address || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(client)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title={t.buttonUpdate}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteClient(client.id)}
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

      {filteredClients.length === 0 && (
        <Card>
          <div className="p-8 text-center">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">{t.noClientsAvailable}</p>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-2">
                {t.tryDifferentSearchOrAdd}
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Add/Edit Client Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingClient ? t.editClient : t.addNewClient}
      >
        <div className="space-y-4">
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
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.company}
              </label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.city}
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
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
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={handleCloseModal}>
              {t.cancel}
            </Button>
            <Button onClick={handleSubmit}>
              {editingClient ? t.buttonUpdate : t.buttonAdd}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Clients;
