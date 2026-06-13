import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package, Users, Grid, TrendingUp, AlertTriangle,
  Plus, Eye, ArrowRight, Clock, ShoppingBag,
  ShieldAlert, CheckCircle, ListOrdered, AlertCircle
} from 'lucide-react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalUsers: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    recentProducts: [],
    lowStockProducts: [],
  });
  const [loading, setLoading] = useState(true);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data: res } = await api.get('/admin/dashboard');
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const {
    totalProducts,
    totalCategories,
    totalUsers,
    lowStockCount,
    outOfStockCount,
    recentProducts,
    lowStockProducts,
  } = data;

  const hasProducts = totalProducts > 0;
  const hasLowStock = lowStockCount > 0 || outOfStockCount > 0;
  const hasOutOfStock = outOfStockCount > 0;

  const stockIconColor = hasOutOfStock ? 'text-red-400' : 'text-amber-400';
  const stockBg = hasOutOfStock ? 'bg-red-500/10' : 'bg-amber-500/10';
  const stockBorder = hasOutOfStock ? 'border-red-500/10' : 'border-amber-500/10';
  const stockValueColor = hasOutOfStock ? 'text-red-400' : hasLowStock ? 'text-amber-400' : 'text-white';

  const statCards = [
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/10',
      link: '/admin/products',
    },
    {
      title: 'Total Categories',
      value: totalCategories,
      icon: Grid,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/10',
      link: '/admin/categories',
    },
    {
      title: 'Total Users',
      value: totalUsers,
      icon: Users,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/10',
      link: '/admin/users',
    },
    {
      title: 'Low Stock Items',
      value: lowStockCount + outOfStockCount,
      icon: AlertTriangle,
      color: stockIconColor,
      bg: stockBg,
      border: stockBorder,
      link: '/admin/products?filter=low-stock',
      danger: hasLowStock,
      outOfStock: hasOutOfStock,
    },
  ];

  const quickActions = [
    { label: 'Add Product', icon: Plus, action: () => navigate('/admin/products'), color: 'bg-primary-600 hover:bg-primary-700' },
    { label: 'Add Category', icon: Grid, action: () => navigate('/admin/categories'), color: 'bg-blue-600 hover:bg-blue-700' },
    { label: 'View Products', icon: Eye, action: () => navigate('/admin/products'), color: 'bg-gray-700 hover:bg-gray-600' },
    { label: 'View Low Stock Products', icon: AlertTriangle, action: () => navigate('/admin/products?filter=low-stock'), color: 'bg-amber-600 hover:bg-amber-700' },
    { label: 'Manage Categories', icon: ListOrdered, action: () => navigate('/admin/categories'), color: 'bg-emerald-600 hover:bg-emerald-700' },
  ];

  const getStatusBadge = (stock) => {
    if (stock === 0) {
      return { label: 'Out of Stock', class: 'text-red-400 bg-red-500/10 border-red-500/30' };
    }
    return { label: 'Low Stock', class: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
  };

  const imageUrl = (url) =>
    url?.startsWith('http') ? url : `http://localhost:5001${url}`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 pb-12">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white">
            {greeting()}, {user?.name?.split(' ')[0] || 'Admin'}
          </h1>
          <p className="text-gray-400 mt-1">Here&apos;s your inventory overview for today.</p>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-500/25 text-sm"
        >
          <Plus size={18} />
          Add New Product
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
                <Skeleton circle height={44} width={44} baseColor="#1f2937" highlightColor="#374151" />
                <Skeleton className="mt-4" width="60%" baseColor="#1f2937" highlightColor="#374151" />
                <Skeleton className="mt-1" width="40%" height={28} baseColor="#1f2937" highlightColor="#374151" />
              </div>
            ))
          : statCards.map((stat, i) => (
              <Link to={stat.link} key={i}>
                <div
                  className={`bg-gray-900 rounded-2xl border ${stat.border} p-5 hover:border-opacity-60 transition-all group relative overflow-hidden cursor-pointer`}
                >
                  <div className="absolute right-0 top-0 w-24 h-24 opacity-5">
                    <stat.icon size={96} className={stat.color} />
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`${stat.bg} p-2.5 rounded-xl`}>
                      <stat.icon className={stat.color} size={22} />
                    </div>
                    <ArrowRight size={16} className="text-gray-600 group-hover:text-primary-400 transition-colors" />
                  </div>
                  <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                  <h2 className={`text-2xl font-bold mt-0.5 ${stat.outOfStock ? 'text-red-400' : stat.danger ? 'text-amber-400' : 'text-white'}`}>
                    {stat.value}
                  </h2>
                  {stat.outOfStock && (
                    <p className="text-xs text-red-400/80 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle size={10} />
                      Out of Stock
                    </p>
                  )}
                  {stat.danger && !stat.outOfStock && (
                    <p className="text-xs text-amber-500/70 mt-1 font-medium">
                      Restock Required
                    </p>
                  )}
                </div>
              </Link>
            ))}
      </div>

      {loading ? (
        /* Loading State */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gray-900 rounded-2xl border border-gray-800 p-6">
            <Skeleton height={24} width={160} baseColor="#1f2937" highlightColor="#374151" />
            <div className="mt-4 space-y-4">
              <Skeleton height={48} baseColor="#1f2937" highlightColor="#374151" />
              <Skeleton height={48} baseColor="#1f2937" highlightColor="#374151" />
              <Skeleton height={48} baseColor="#1f2937" highlightColor="#374151" />
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <Skeleton height={24} width={120} baseColor="#1f2937" highlightColor="#374151" />
              <div className="mt-4 space-y-3">
                <Skeleton height={44} baseColor="#1f2937" highlightColor="#374151" />
                <Skeleton height={44} baseColor="#1f2937" highlightColor="#374151" />
                <Skeleton height={44} baseColor="#1f2937" highlightColor="#374151" />
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <Skeleton height={24} width={140} baseColor="#1f2937" highlightColor="#374151" />
              <div className="mt-4 space-y-2">
                <Skeleton height={20} width="40%" baseColor="#1f2937" highlightColor="#374151" />
                <Skeleton height={20} width="60%" baseColor="#1f2937" highlightColor="#374151" />
              </div>
            </div>
          </div>
        </div>
      ) : !hasProducts ? (
        /* Empty State */
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-12 lg:p-16 text-center">
          <div className="max-w-sm mx-auto">
            <div className="bg-gray-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={40} className="text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No products available</h2>
            <p className="text-gray-400 mb-8">Add your first product to start managing your inventory.</p>
            <button
              onClick={() => navigate('/admin/products')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-500/25"
            >
              <Plus size={20} />
              Add Your First Product
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Products */}
            <div className="lg:col-span-2 bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                <h3 className="text-white font-bold flex items-center gap-2">
                  <Clock size={18} className="text-primary-500" />
                  Recent Products
                </h3>
                <Link to="/admin/products" className="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors">
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Category</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Stock</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {recentProducts.map((product) => (
                      <tr key={product._id} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={imageUrl(product.image)}
                              alt=""
                              className="w-10 h-10 rounded-lg object-cover bg-gray-800 shrink-0 ring-1 ring-gray-700"
                            />
                            <span className="font-semibold text-white text-sm truncate max-w-[180px]">
                              {product.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 hidden sm:table-cell">
                          <span className="text-xs font-medium text-gray-400 bg-gray-800 px-2.5 py-1 rounded-full">
                            {product.categoryId?.name || '—'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="font-semibold text-white text-sm">${product.price.toFixed(2)}</span>
                        </td>
                        <td className="px-6 py-3.5 hidden md:table-cell">
                          <span className={`text-sm font-semibold ${
                            product.stock > 5 ? 'text-green-400' :
                            product.stock > 0 ? 'text-amber-400' :
                            'text-red-400'
                          }`}>
                            {product.stock > 0 ? product.stock : 'Out of stock'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 hidden lg:table-cell">
                          <span className="text-sm text-gray-500">{formatDate(product.createdAt)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <TrendingUp size={18} className="text-primary-500" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {quickActions.map((action, i) => (
                    <button
                      key={i}
                      onClick={action.action}
                      className={`flex items-center gap-3 px-4 py-3 ${action.color} text-white rounded-xl text-sm font-semibold transition-all shadow-sm`}
                    >
                      <action.icon size={18} />
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inventory Alerts */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-400" />
                  Inventory Alerts
                </h3>
                {outOfStockCount > 0 || lowStockCount > 0 ? (
                  <Link to="/admin/products?filter=low-stock" className="block space-y-3.5">
                    {outOfStockCount > 0 && (
                      <div className="flex items-start gap-3 p-3.5 bg-red-500/5 rounded-xl border border-red-500/10 hover:bg-red-500/10 transition-colors cursor-pointer">
                        <div className="p-1.5 bg-red-500/10 rounded-lg shrink-0">
                          <AlertCircle size={16} className="text-red-400" />
                        </div>
                        <div>
                          <p className="text-red-400 font-bold text-lg leading-none">{outOfStockCount}</p>
                          <p className="text-sm text-red-400/80 mt-1">product(s) out of stock</p>
                        </div>
                      </div>
                    )}
                    {lowStockCount > 0 && (
                      <div className="flex items-start gap-3 p-3.5 bg-amber-500/5 rounded-xl border border-amber-500/10 hover:bg-amber-500/10 transition-colors cursor-pointer">
                        <div className="p-1.5 bg-amber-500/10 rounded-lg shrink-0">
                          <AlertTriangle size={16} className="text-amber-400" />
                        </div>
                        <div>
                          <p className="text-amber-400 font-bold text-lg leading-none">{lowStockCount}</p>
                          <p className="text-sm text-amber-400/80 mt-1">product(s) need restocking</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 pt-1 text-xs text-gray-500 font-medium">
                      <AlertTriangle size={12} className="text-amber-400" />
                      {outOfStockCount + lowStockCount} product(s) need attention
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 text-green-400">
                    <CheckCircle size={20} />
                    <p className="text-sm font-medium">All products well stocked</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Low Stock Products Section */}
          {lowStockProducts.length > 0 && (
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gradient-to-r from-gray-900 to-transparent">
                <h3 className="text-white font-bold flex items-center gap-2">
                  <ShieldAlert size={18} className="text-amber-400" />
                  Low Stock Products
                  <span className="text-xs font-normal text-gray-500 ml-1">
                    ({lowStockProducts.length} items)
                  </span>
                </h3>
                <Link to="/admin/products" className="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors">
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/50">
                      <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Image</th>
                      <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Name</th>
                      <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Current Stock</th>
                      <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {lowStockProducts.map((product) => {
                      const status = getStatusBadge(product.stock);
                      return (
                        <tr key={product._id} className="hover:bg-gray-800/30 transition-colors">
                          <td className="px-6 py-3.5">
                            <img
                              src={imageUrl(product.image)}
                              alt=""
                              className="w-10 h-10 rounded-lg object-cover bg-gray-800 shrink-0 ring-1 ring-gray-700"
                            />
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-sm font-semibold text-white">{product.name}</span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-xs font-medium text-gray-400 bg-gray-800 px-2.5 py-1 rounded-full">
                              {product.categoryId?.name || '—'}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`text-sm font-bold ${
                              product.stock === 0 ? 'text-red-400' : 'text-amber-400'
                            }`}>
                              {product.stock}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex text-xs font-semibold px-3 py-1.5 rounded-full border ${status.class}`}>
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
