import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar } from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import { useToast } from '../contexts/ToastContext'
import { useLanguage } from '../contexts/LanguageContext'
import { Product } from '../types'
import {
  getAllProducts
} from '../services/supabase/productService'
import {
  getAllMovements
} from '../services/supabase/movementService'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'

interface ReportStats {
  totalValue: number;
  totalProducts: number;
  totalIn: number;
  totalOut: number;
  lowStockCount: number;
  topProducts: Product[];
  monthlyMovements: { month: string; in: number; out: number; }[];
  categoryDistribution: { name: string; value: number; }[];
}

const Reports = () => {
  const [stats, setStats] = useState<ReportStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const { showToast } = useToast()
  const { isRTL, t, language } = useLanguage()

  // دالة للحصول على locale المناسب للتاريخ
  const getDateLocale = () => {
    return language === 'fr' ? 'fr-FR' : 'ar-SA';
  };

  useEffect(() => {
    const loadReportData = async () => {
      try {
        setLoading(true)
        
        const [products, movements] = await Promise.all([
          getAllProducts(),
          getAllMovements()
        ]);

        // حساب الإحصائيات
        const totalValue = products.reduce(
          (sum, product) => sum + product.quantity * product.sellingPrice,
          0
        );

        const totalProducts = products.length;

        const totalIn = movements
          .filter((m) => m.type === 'in')
          .reduce((sum, m) => sum + m.quantity, 0);

        const totalOut = movements
          .filter((m) => m.type === 'out')
          .reduce((sum, m) => sum + m.quantity, 0);

        const lowStockCount = products.filter(
          product => product.quantity <= product.minQuantity
        ).length;

        // أفضل المنتجات حسب القيمة
        const topProducts = [...products]
          .sort((a, b) => (b.quantity * b.sellingPrice) - (a.quantity * a.sellingPrice))
          .slice(0, 5);

        // الحركات الشهرية (آخر 6 أشهر)
        const monthlyMovements = Array.from({ length: 6 }, (_, i) => {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          const monthName = date.toLocaleDateString(getDateLocale(), { month: 'short' });
          
          const monthMovements = movements.filter(m => {
            const movementDate = new Date(m.date);
            return movementDate.getMonth() === date.getMonth() && 
                   movementDate.getFullYear() === date.getFullYear();
          });

          return {
            month: monthName,
            in: monthMovements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0),
            out: monthMovements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0)
          };
        }).reverse();

        // توزيع الفئات
        const categoryMap = new Map();
        products.forEach(product => {
          const category = product.category;
          const currentValue = categoryMap.get(category) || 0;
          categoryMap.set(category, currentValue + (product.quantity * product.sellingPrice));
        });

        const categoryDistribution = Array.from(categoryMap.entries()).map(([name, value]) => ({
          name,
          value
        }));

        setStats({
          totalValue,
          totalProducts,
          totalIn,
          totalOut,
          lowStockCount,
          topProducts,
          monthlyMovements,
          categoryDistribution
        });

        console.log('تم تحميل بيانات التقارير من Supabase');
      } catch (error) {
        console.error('خطأ في تحميل بيانات التقارير:', error);
        showToast('حدث خطأ أثناء تحميل بيانات التقارير', 'error');
      } finally {
        setLoading(false)
      }
    };

    loadReportData();
  }, [showToast, dateRange]);

  const handleExportReport = () => {
    if (!stats) return;
    
    // إنشاء تقرير نصي بسيط
    const reportContent = `
تقرير المخزون - ${new Date().toLocaleDateString(getDateLocale())}
=====================================

الإحصائيات العامة:
- إجمالي المنتجات: ${stats.totalProducts}
- قيمة المخزون الإجمالية: ${stats.totalValue.toLocaleString()} ريال
- إجمالي الداخل: ${stats.totalIn}
- إجمالي الخارج: ${stats.totalOut}
- منتجات منخفضة المخزون: ${stats.lowStockCount}

أفضل المنتجات:
${stats.topProducts.map((product, index) => 
  `${index + 1}. ${product.name} - ${(product.quantity * product.sellingPrice).toLocaleString()} ريال`
).join('\n')}

توزيع الفئات:
${stats.categoryDistribution.map(cat => 
  `- ${cat.name}: ${cat.value.toLocaleString()} ريال`
).join('\n')}
    `;

    // تحميل الملف
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقرير_المخزون_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(t.reportExportedSuccessfully, 'success');
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <BarChart3 className="text-blue-600" />
            {t.reportsAndStatistics}
          </h1>
          <p className="text-gray-600 mt-2">{t.comprehensiveAnalysis}</p>
        </div>
        <Button
          onClick={handleExportReport}
          className="flex items-center gap-2"
        >
          <Download size={20} />
          {t.exportReport}
        </Button>
      </div>

      {/* Date Range Filter */}
      <Card>
        <div className="p-4">
          <div className="flex items-center gap-4">
            <Calendar size={20} className="text-gray-600" />
            <div className="flex gap-4 items-center">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.fromDate}</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.toDate}</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t.totalStockValue}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalValue.toLocaleString()} {t.currency}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="text-blue-600" size={24} />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t.totalIn}</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.totalIn.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-green-600" size={24} />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t.totalOut}</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.totalOut.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="text-red-600" size={24} />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t.lowStock}</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {stats.lowStockCount}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="text-orange-600" size={24} />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Movements Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t.monthlyMovements}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.monthlyMovements}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="in" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    name={t.movementTypeIn}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="out" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    name={t.movementTypeOut}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Top Products Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t.topProducts}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.topProducts.map(product => ({
                  name: product.name.length > 15 ? product.name.substring(0, 15) + '...' : product.name,
                  value: product.quantity * product.sellingPrice
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} ${t.currency}`, t.totalValue]} />
                  <Bar dataKey="value" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Category Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t.valueDistributionByCategory}</h3>
            {stats.categoryDistribution.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                    <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} ${t.currency}`, t.totalValue]} />
                  </PieChart>
                </ResponsiveContainer>
                
                <div className="space-y-3">
                  {stats.categoryDistribution.map((category, index) => (
                    <div key={category.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="font-medium">{category.name}</span>
                      </div>
                      <span className="text-gray-600">{category.value.toLocaleString()} {t.currency}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                {t.noDataToDisplay}
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Top Products Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t.topProductsDetailed}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-3 px-4">{t.productName}</th>
                    <th className="text-right py-3 px-4">{t.quantity}</th>
                    <th className="text-right py-3 px-4">{t.sellingPrice}</th>
                    <th className="text-right py-3 px-4">{t.totalValue}</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topProducts.map((product) => (
                    <tr key={product.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{product.name}</td>
                      <td className="py-3 px-4">{product.quantity}</td>
                      <td className="py-3 px-4">{product.sellingPrice.toLocaleString()} {t.currency}</td>
                      <td className="py-3 px-4 font-bold text-blue-600">
                        {(product.quantity * product.sellingPrice).toLocaleString()} {t.currency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default Reports
