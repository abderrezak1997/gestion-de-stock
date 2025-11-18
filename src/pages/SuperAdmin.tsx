import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useSuperAdminAuth } from '../contexts/SuperAdminAuthContext';
import Card from '../components/Card';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../contexts/ToastContext';
import { Plus, Trash2, Edit2, Eye, EyeOff, Lock, Unlock, LogOut, Loader } from 'lucide-react';
import * as superAdminService from '../services/superAdminService';
import { saveLocalUserCredentials } from '../services/simpleAuthService';

interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  role: 'admin' | 'manager' | 'user';
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

const SuperAdmin = () => {
  const { isRTL } = useLanguage();
  const { isAuthenticated, logout } = useSuperAdminAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<UserAccount | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    password: '',
    role: 'user' as 'admin' | 'manager' | 'user',
  });

  // Load users from Supabase
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const fetchedUsers = await superAdminService.fetchUsers();
      setUsers(fetchedUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      showToast('خطأ في تحميل المستخدمين', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      username: '',
      fullName: '',
      email: '',
      password: '',
      role: 'user',
    });
    setShowForm(true);
  };

  const handleEditUser = (user: UserAccount) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      fullName: user.fullName,
      email: user.email || '',
      password: '',
      role: user.role,
    });
    setShowForm(true);
  };

  const handleSaveUser = async () => {
    // Validation
    if (!formData.username.trim() || !formData.fullName.trim()) {
      showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
      return;
    }

    try {
      setIsLoading(true);

      if (editingUser) {
        // Update existing user
        const updated = await superAdminService.updateUser(editingUser.id, {
          fullName: formData.fullName,
          email: formData.email,
          role: formData.role,
        });

        if (updated) {
          // تحديث بيانات المستخدم المخزنة محلياً (بدون تغيير كلمة المرور)
          saveLocalUserCredentials(updated);
          await loadUsers();
          showToast('تم تحديث المستخدم بنجاح', 'success');
        } else {
          showToast('خطأ في تحديث المستخدم', 'error');
        }
      } else {
        // Add new user
        if (!formData.password) {
          showToast('يرجى إدخال كلمة المرور', 'error');
          return;
        }

        // Check if username already exists
        const exists = await superAdminService.checkUsernameExists(formData.username);
        if (exists) {
          showToast('اسم المستخدم موجود بالفعل', 'error');
          return;
        }

        const newUser = await superAdminService.addUser({
          username: formData.username,
          fullName: formData.fullName,
          email: formData.email,
          role: formData.role,
          isActive: true,
        });

        if (newUser) {
          // حفظ المستخدم الجديد وكلمة المرور في localStorage لاستخدام SimpleLogin
          saveLocalUserCredentials(newUser, formData.password);
          await loadUsers();
          showToast('تم إضافة المستخدم بنجاح', 'success');
        } else {
          showToast('خطأ في إضافة المستخدم', 'error');
        }
      }

      setShowForm(false);
      setFormData({
        username: '',
        fullName: '',
        email: '',
        password: '',
        role: 'user',
      });
    } catch (error) {
      console.error('Error saving user:', error);
      showToast('حدث خطأ أثناء الحفظ', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = (user: UserAccount) => {
    if (user.role === 'admin' && users.filter(u => u.role === 'admin').length === 1) {
      showToast('لا يمكن حذف آخر مسؤول في النظام', 'error');
      return;
    }
    setConfirmDelete(user);
  };

  const confirmDeleteUser = async () => {
    if (!confirmDelete) return;

    try {
      setIsLoading(true);
      const success = await superAdminService.deleteUser(confirmDelete.id);
      
      if (success) {
        await loadUsers();
        showToast('تم حذف المستخدم بنجاح', 'success');
      } else {
        showToast('خطأ في حذف المستخدم', 'error');
      }
      setConfirmDelete(null);
    } catch (error) {
      console.error('Error deleting user:', error);
      showToast('حدث خطأ أثناء الحذف', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleUserStatus = async (user: UserAccount) => {
    try {
      setIsLoading(true);
      const updated = await superAdminService.toggleUserStatus(user.id, user.isActive);
      
      if (updated) {
        // مزامنة حالة التفعيل مع المستخدمين المخزنين محلياً
        saveLocalUserCredentials(updated);
        await loadUsers();
        showToast(
          user.isActive ? 'تم تعطيل المستخدم' : 'تم تفعيل المستخدم',
          'success'
        );
      } else {
        showToast('خطأ في تحديث حالة المستخدم', 'error');
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      showToast('حدث خطأ أثناء التحديث', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Check if authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/super-admin-login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/super-admin-login', { replace: true });
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-red-50 to-gray-100 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Top Navigation */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              👨‍💼 {isRTL ? 'لوحة المسؤول الأعلى' : 'Super Admin Dashboard'}
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <LogOut size={20} />
            <span>{isRTL ? 'خروج' : 'Déconnexion'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            👨‍💼 إدارة حسابات المستخدمين
          </h1>
          <p className="text-gray-600 mt-1">
            إدارة جميع حسابات دخول المستخدمين والصلاحيات
          </p>
        </div>
        <Button
          onClick={handleAddUser}
          variant="primary"
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          إضافة مستخدم جديد
        </Button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingUser ? '✏️ تعديل المستخدم' : '➕ إضافة مستخدم جديد'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم المستخدم *
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!!editingUser}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  placeholder="أدخل اسم المستخدم"
                />
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="أدخل الاسم الكامل"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="أدخل البريد الإلكتروني"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الصلاحية *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="user">مستخدم عادي</option>
                  <option value="manager">مدير</option>
                  <option value="admin">مسؤول</option>
                </select>
              </div>

              {/* Password */}
              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    كلمة المرور *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="أدخل كلمة المرور"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-2.5 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 mt-6 justify-end">
              <Button
                onClick={() => setShowForm(false)}
                variant="secondary"
              >
                إلغاء
              </Button>
              <Button
                onClick={handleSaveUser}
                variant="primary"
              >
                حفظ
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Users List */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">
            📋 قائمة المستخدمين ({users.length})
          </h2>

          {isLoading ? (
            <div className="text-center py-8 flex items-center justify-center gap-2 text-gray-500">
              <Loader size={20} className="animate-spin" />
              جاري التحميل...
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              لا توجد مستخدمين حالياً
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      اسم المستخدم
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      الاسم الكامل
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      البريد الإلكتروني
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      الصلاحية
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      الحالة
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span className="font-medium text-gray-900">
                          {user.username}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {user.fullName}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {user.email || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'manager' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role === 'admin' ? '👨‍💼 مسؤول' :
                           user.role === 'manager' ? '👤 مدير' :
                           '👥 مستخدم'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          user.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {user.isActive ? '✅ مفعل' : '❌ معطل'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="تعديل"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => toggleUserStatus(user)}
                            className={`p-2 rounded-lg transition ${
                              user.isActive
                                ? 'text-orange-600 hover:bg-orange-50'
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={user.isActive ? 'تعطيل' : 'تفعيل'}
                          >
                            {user.isActive ? <Lock size={18} /> : <Unlock size={18} />}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="حذف"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {users.length}
            </div>
            <div className="text-gray-600">إجمالي المستخدمين</div>
          </div>
        </Card>
        <Card>
          <div className="p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {users.filter(u => u.isActive).length}
            </div>
            <div className="text-gray-600">مستخدمين مفعلين</div>
          </div>
        </Card>
        <Card>
          <div className="p-6 text-center">
            <div className="text-3xl font-bold text-red-600 mb-2">
              {users.filter(u => u.role === 'admin').length}
            </div>
            <div className="text-gray-600">مسؤولين</div>
          </div>
        </Card>
      </div>

      {/* Delete Confirmation */}
      {confirmDelete && (
        <ConfirmDialog
          isOpen={true}
          title="حذف المستخدم"
          message={`هل أنت متأكد من حذف المستخدم "${confirmDelete.fullName}"؟`}
          onConfirm={confirmDeleteUser}
          onCancel={() => setConfirmDelete(null)}
          variant="danger"
        />
      )}
      </div>
    </div>
  );
};

export default SuperAdmin;
