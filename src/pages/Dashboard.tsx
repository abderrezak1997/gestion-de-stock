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
  stockTrendValue?: number;
  valueTrendValue?: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const { isRTL, t, language } = useLanguage()
  const { showToast } = useToast()

  // دالة للحصول على locale المناسب للتاريخ
  const getDateLocale = () => {
    return language === 'fr' ? 'fr-FR' : 'ar-SA';
  };

  // حساب اتجاه المخزون بناءً على الحركات الأخيرة
  const calculateStockTrend = (movements: any[]) => {
    if (movements.length < 2) return 0;
    
    const last7Days = movements.filter(movement => {
      const movementDate = new Date(movement.date);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return movementDate >= weekAgo;
    });

    const stockIn = last7Days.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0);
    const stockOut = last7Days.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0);
    
    const netChange = stockIn - stockOut;
    const totalMovements = stockIn + stockOut;
    
    if (totalMovements === 0) return 0;
    return Math.round((netChange / totalMovements) * 100);
  };

  // حساب اتجاه القيمة بناءً على المبيعات
  const calculateValueTrend = (movements: any[]) => {
    if (movements.length < 2) return 0;
    
    const last30Days = movements.filter(movement => {
      const movementDate = new Date(movement.date);
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return movementDate >= monthAgo;
    });

    const currentWeek = last30Days.filter(m => {
      const movementDate = new Date(m.date);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return movementDate >= weekAgo;
    });

    const previousWeek = last30Days.filter(m => {
      const movementDate = new Date(m.date);
      const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return movementDate >= twoWeeksAgo && movementDate < weekAgo;
    });

    const currentValue = currentWeek.reduce((sum, m) => sum + (m.totalAmount || 0), 0);
    const previousValue = previousWeek.reduce((sum, m) => sum + (m.totalAmount || 0), 0);
    
    if (previousValue === 0) return 0;
    return Math.round(((currentValue - previousValue) / previousValue) * 100);
  };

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
        const totalValue = products.reduce((sum, product) => sum + (product.quantity * (product.sellingPrice || 0)), 0);
        const lowStockProducts = products.filter(product => product.quantity <= product.minQuantity).length;
        
        // توزيع الفئات
        const categoryDistribution = categories.map(category => ({
          name: category.name,
          value: products.filter(product => product.category === category.name).length
        })).filter(item => item.value > 0);

        // حساب الاتجاهات الديناميكية
        const stockTrendValue = calculateStockTrend(movements);
        const valueTrendValue = calculateValueTrend(movements);
        
        // اتجاه المخزون (بيانات حقيقية بناءً على الحركات)
        const stockTrend = Array.from({ length: 7 }, (_, i) => {
          const date = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
          const dayMovements = movements.filter(m => {
            const moveDate = new Date(m.date);
            return moveDate.toDateString() === date.toDateString();
          });
          
          const stockIn = dayMovements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0);
          const stockOut = dayMovements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0);
          
          return {
            date: date.toLocaleDateString(getDateLocale(), { 
              month: 'short', 
              day: 'numeric' 
            }),
            stock: totalProducts + (stockIn - stockOut) // تقدير المخزون لذلك اليوم
          };
        });

        setStats({
          totalProducts,
          totalValue,
          lowStockProducts,
          totalCategories: categories.length,
          totalSuppliers: suppliers.length,
          totalClients: clients.length,
          recentMovements: movements,
          categoryDistribution,
          stockTrend,
          stockTrendValue,
          valueTrendValue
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
        <p className="text-gray-600">{t.failedToLoadData}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">{t.dashboard}</h1>
        <p className="text-gray-600 mt-2">{t.overview} {t.activity} {t.stock}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard
            title={t.totalProducts}
            value={stats.totalProducts.toString()}
            icon={Package}
            color="#3B82F6"
            trend={stats.stockTrendValue || 0}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatCard
            title={t.stockValue}
            value={`${stats.totalValue.toLocaleString()} ${t.currency}`}
            icon={DollarSign}
            color="#10B981"
            trend={stats.valueTrendValue || 0}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatCard
            title={t.lowStock}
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
            title={t.categories}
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
            title={t.suppliers}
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
            title={t.clients}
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
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Tendance du stock</h3>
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
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t.categoryDistribution}</h3>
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
                  {t.noDataToDisplay}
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
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t.recentMovements}</h3>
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
                        {new Date(movement.date).toLocaleDateString(getDateLocale())}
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
                {t.noRecentMovements}
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default Dashboard
