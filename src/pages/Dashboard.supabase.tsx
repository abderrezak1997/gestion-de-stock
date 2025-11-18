import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Package,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  LayoutGrid,
} from 'lucide-react'
import StatCard from '../components/StatCard'
import Card from '../components/Card'
import { useLanguage } from '../contexts/LanguageContext'
import { useToast } from '../contexts/ToastContext'
import {
  getAllProducts
} from '../services/supabase/productService'
import {
  getAllCategories
} from '../services/supabase/categoryService'
import {
  getAllSuppliers
} from '../services/supabase/supplierService'
import {
  getAllClients
} from '../services/supabase/clientService'
import {
  getLatestMovements
} from '../services/supabase/movementService'
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

interface DashboardStats {
  totalProducts: number;
  totalValue: number;
  lowStockProducts: number;
  totalCategories: number;
  totalSuppliers: number;
  totalClients: number;
  recentMovements: any[];
  categoryDistribution: { name: string; value: number; }[];
  stockTrend: { date: string; stock: number; }[];
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const { isRTL } = useLanguage()
  const { showToast } = useToast()

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        
        // تحميل جميع البيانات بشكل متوازي
        const [products, categories, suppliers, clients, movements] = await Promise.all([
          getAllProducts(),
          getAllCategories(),
          getAllSuppliers(),
          getAllClients(),
          getLatestMovements(10)
        ]);

        // حساب الإحصائيات
        const totalProducts = products.length;
        const totalValue = products.reduce(
          (sum, product) => sum + (product.quantity * (product.sellingPrice || product.unitPrice || 0)),
          0
        );
        const lowStockProducts = products.filter(product => product.quantity <= product.minQuantity).length;
        
        // توزيع الفئات
        const categoryDistribution = categories.map(category => ({
          name: category.name,
          value: products.filter(product => product.category === category.name).length
        })).filter(item => item.value > 0);

        // اتجاه المخزون (بيانات وهمية للعرض)
        const stockTrend = Array.from({ length: 7 }, (_, i) => ({
          date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('ar-SA', { 
            month: 'short', 
            day: 'numeric' 
          }),
          stock: Math.floor(Math.random() * 100) + 50
        }));

        setStats({
          totalProducts,
          totalValue,
          lowStockProducts,
          totalCategories: categories.length,
          totalSuppliers: suppliers.length,
          totalClients: clients.length,
          recentMovements: movements,
          categoryDistribution,
          stockTrend
        });

        console.log('تم تحميل بيانات لوحة التحكم من Supabase');
      } catch (error) {
        console.error('خطأ في تحميل بيانات لوحة التحكم:', error);
        showToast('حدث خطأ أثناء تحميل بيانات لوحة التحكم', 'error');
      } finally {
        setLoading(false)
      }
    };

    loadDashboardData();
  }, [showToast]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <ArrowDownRight className="text-green-600" size={16} />;
      case 'out':
        return <ArrowUpRight className="text-red-600" size={16} />;
      default:
        return <TrendingUp className="text-blue-600" size={16} />;
    }
  };

  const getMovementTypeText = (type: string) => {
    switch (type) {
      case 'in':
        return 'إضافة';
      case 'out':
        return 'سحب';
      case 'adjustment':
        return 'تعديل';
      default:
        return type;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">فشل في تحميل البيانات</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">لوحة التحكم</h1>
        <p className="text-gray-600 mt-2">نظرة عامة على نشاط المخزون</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard
            title="إجمالي المنتجات"
            value={stats.totalProducts.toString()}
            icon={Package}
            color="#3B82F6"
            trend={12}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatCard
            title="قيمة المخزون"
            value={`${stats.totalValue.toLocaleString()} ريال`}
            icon={DollarSign}
            color="#10B981"
            trend={8}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatCard
            title="مخزون منخفض"
            value={stats.lowStockProducts.toString()}
            icon={AlertTriangle}
            color="#EF4444"
            trend={-5}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <StatCard
            title="الفئات"
            value={stats.totalCategories.toString()}
            icon={LayoutGrid}
            color="#8B5CF6"
          />
        </motion.div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <StatCard
            title="الموردين"
            value={stats.totalSuppliers.toString()}
            icon={Users}
            color="#6366F1"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <StatCard
            title="العملاء"
            value={stats.totalClients.toString()}
            icon={Users}
            color="#06B6D4"
          />
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">اتجاه المخزون</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.stockTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="stock" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">توزيع الفئات</h3>
              {stats.categoryDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stats.categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stats.categoryDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-gray-500">
                  لا توجد بيانات للعرض
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Movements */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">آخر الحركات</h3>
            {stats.recentMovements.length > 0 ? (
              <div className="space-y-3">
                {stats.recentMovements.map((movement) => (
                  <div
                    key={movement.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getMovementIcon(movement.type)}
                      <div>
                        <p className="font-medium text-gray-800">{movement.productName}</p>
                        <p className="text-sm text-gray-600">
                          {getMovementTypeText(movement.type)} • الكمية: {movement.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {new Date(movement.date).toLocaleDateString('ar-SA')}
                      </p>
                      {movement.totalAmount && (
                        <p className="text-sm font-medium text-gray-700">
                          {movement.totalAmount} ريال
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                لا توجد حركات حديثة
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default Dashboard
