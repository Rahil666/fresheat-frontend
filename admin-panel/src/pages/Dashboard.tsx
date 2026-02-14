import { useState, useEffect } from 'react';
import { 
  Users, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp,
  Package,
  Tag,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  ChevronRight
} from 'lucide-react';
import { endpoints } from '../lib/api';
import { Link } from 'react-router-dom';

interface Order {
    id: string;
    order_number: string;
    created_at: string;
    status: string;
    total_amount: number;
    customer: {
        name: string;
        email: string;
    };
}

interface Product {
    id: string;
    name: string;
    stock_quantity: number;
    price: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [productsRes, categoriesRes, ordersRes] = await Promise.all([
          endpoints.products.getAll(),
          endpoints.categories.getAll(),
          endpoints.orders.getAll(),
        ]);

        const products = productsRes.data;
        const orders = ordersRes.data;

        const revenue = orders.reduce((acc: number, order: any) => acc + Number(order.total_amount), 0);
        const pending = orders.filter((o: any) => o.status === 'pending').length;
        const lowStock = products.filter((p: any) => p.stock_quantity > 0 && p.stock_quantity < 10);

        setStats({
          totalProducts: products.length,
          totalCategories: categoriesRes.data.length,
          totalOrders: orders.length,
          totalRevenue: revenue,
          pendingOrders: pending,
        });

        setRecentOrders(orders.slice(0, 5));
        setLowStockProducts(lowStock.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { name: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100', trend: '+12.5%' },
    { name: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-100', trend: '+8.2%' },
    { name: 'Pending Orders', value: stats.pendingOrders, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-100', trend: 'Needs action' },
    { name: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-purple-600', bg: 'bg-purple-100', trend: 'Active items' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        case 'delivered': return 'bg-green-100 text-green-800';
        case 'cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-blue-100 text-blue-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-gray-500 font-medium">Welcome back, Admin! Here's your store's performance summary.</p>
        </div>
        <div className="flex gap-3">
            <Link to="/products" className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition flex items-center gap-2">
                <Package className="w-4 h-4" /> Add Product
            </Link>
            <Link to="/orders" className="bg-white text-gray-700 border border-gray-200 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-50 transition flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" /> View Orders
            </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition group">
            <div className="flex items-center justify-between mb-4">
              <div className={`${card.bg} p-3 rounded-xl transition group-hover:scale-110 duration-300`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded-full ${typeof card.trend === 'string' && card.trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                {card.trend}
              </span>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">{card.name}</p>
              <p className="mt-1 text-3xl font-black text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" /> Recent Orders
            </h2>
            <Link to="/orders" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-50">
                <thead className="bg-gray-50/50">
                    <tr>
                        <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-wider">Order</th>
                        <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50/50 transition">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">#{order.order_number}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <p className="text-sm font-bold text-gray-900">{order.customer?.name || 'Guest'}</p>
                                <p className="text-xs text-gray-500">{order.customer?.email || 'N/A'}</p>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-gray-900">₹{order.total_amount.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${getStatusColor(order.status)}`}>
                                    {order.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        </div>
        
        {/* Stock Alerts & Quick Actions */}
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-500" /> Stock Alerts
                </h2>
                <div className="space-y-4">
                    {lowStockProducts.length > 0 ? lowStockProducts.map(product => (
                        <div key={product.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-xl">
                            <div>
                                <p className="text-sm font-bold text-gray-900">{product.name}</p>
                                <p className="text-xs text-orange-600 font-bold">Only {product.stock_quantity} left in stock</p>
                            </div>
                            <Link to="/products" className="text-xs font-black text-orange-700 bg-white px-2 py-1 rounded-lg shadow-sm border border-orange-200">
                                Restock
                            </Link>
                        </div>
                    )) : (
                        <div className="text-center py-6">
                            <CheckCircle className="w-12 h-12 text-emerald-100 mx-auto mb-2" />
                            <p className="text-sm text-gray-500 font-bold">All products well stocked!</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-black text-gray-900 mb-6">Quick Insights</h2>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="bg-emerald-100 p-2 rounded-lg">
                            <TrendingUp className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-tight">Avg. Order Value</p>
                            <p className="text-sm font-black text-gray-900">₹{(stats.totalRevenue / (stats.totalOrders || 1)).toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-100 p-2 rounded-lg">
                            <Tag className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-tight">Conversion Rate</p>
                            <p className="text-sm font-black text-gray-900">3.4%</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}

// Helper component for lucide check icon since it wasn't imported
function CheckCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
