import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import {
  Plus, Edit, Trash2, X, Upload, Package, Loader2, Search,
  AlertTriangle, AlertCircle, CheckCircle, PackageMinus
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

const FILTER_TABS = [
  { label: 'All Products', value: '' },
  { label: 'Low Stock', value: 'low' },
  { label: 'Out Of Stock', value: 'out' },
  { label: 'In Stock', value: 'in' },
];

const AdminProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeTab, setActiveTab] = useState(searchParams.get('filter') || '');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Product Add/Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', image: '', categoryId: '', stock: '',
  });
  const [uploading, setUploading] = useState(false);

  // Stock update modal
  const [stockUpdateTarget, setStockUpdateTarget] = useState(null);
  const [stockValue, setStockValue] = useState('');
  const [updatingStock, setUpdatingStock] = useState(false);

  const fetchProducts = useCallback(async (tab = '', searchKeyword = '', searchCategory = '') => {
    try {
      const params = new URLSearchParams();
      if (tab) params.append('stockFilter', tab);
      if (searchKeyword) params.append('keyword', searchKeyword);
      if (searchCategory) params.append('category', searchCategory);
      const query = params.toString() ? `?${params.toString()}` : '';
      const { data } = await api.get(`/admin/products${query}`);
      setProducts(data);
    } catch (err) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const filter = searchParams.get('filter') || '';
    const mappedFilter = filter === 'low-stock' ? 'low-stock' : filter;
    setActiveTab(mappedFilter);
    setLoading(true);
    fetchProducts(mappedFilter, '', '');
    fetchCategories();
  }, [searchParams, fetchProducts]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setKeyword('');
    setCategoryFilter('');
    setLoading(true);
    if (tab) {
      setSearchParams({ filter: tab });
    } else {
      setSearchParams({});
    }
    fetchProducts(tab, '', '');
  };

  const handleSearch = () => {
    setLoading(true);
    fetchProducts(activeTab, keyword, categoryFilter);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const clearFilters = () => {
    setKeyword('');
    setCategoryFilter('');
    setLoading(true);
    fetchProducts(activeTab, '', '');
  };

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/upload', formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData((prev) => ({ ...prev, image: data }));
      toast.success('Image uploaded');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct._id}`, formData);
        toast.success('Product updated');
      } else {
        await api.post('/admin/products', formData);
        toast.success('Product created');
      }
      setShowModal(false);
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: '', image: '', categoryId: '', stock: '' });
      fetchProducts(activeTab, keyword, categoryFilter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/products/${deleteTarget}`);
      toast.success('Product deleted');
      setDeleteTarget(null);
      fetchProducts(activeTab, keyword, categoryFilter);
    } catch (err) {
      toast.error('Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      categoryId: product.categoryId?._id || '',
      stock: product.stock ?? '',
    });
    setShowModal(true);
  };

  const openStockUpdate = (product) => {
    setStockUpdateTarget(product);
    setStockValue(String(product.stock));
  };

  const handleStockUpdate = async (e) => {
    e.preventDefault();
    if (!stockUpdateTarget) return;
    setUpdatingStock(true);
    try {
      const newStock = Number(stockValue);
      await api.put(`/admin/products/${stockUpdateTarget._id}`, {
        ...stockUpdateTarget,
        stock: newStock,
        categoryId: stockUpdateTarget.categoryId?._id || '',
      });
      toast.success(`Stock updated to ${newStock}`);
      setStockUpdateTarget(null);
      fetchProducts(activeTab, keyword, categoryFilter);
    } catch (err) {
      toast.error('Failed to update stock');
    } finally {
      setUpdatingStock(false);
    }
  };

  const imageUrl = (url) =>
    url?.startsWith('http') ? url : `http://localhost:5001${url}`;

  const getStatusBadge = (stock) => {
    if (stock === 0) {
      return { label: 'Out of Stock', class: 'text-red-400 bg-red-500/10 border-red-500/30' };
    }
    if (stock <= 5) {
      return { label: 'Low Stock', class: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
    }
    return { label: 'In Stock', class: 'text-green-400 bg-green-500/10 border-green-500/30' };
  };

  const activeLabel = FILTER_TABS.find((t) => t.value === activeTab)?.label || (activeTab === 'low-stock' ? 'Needs Restock' : 'All Products');

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white flex items-center gap-2">
            <Package className="text-primary-500" size={28} />
            Products
          </h1>
          <p className="text-gray-400 mt-1">
            {products.length} {activeLabel.toLowerCase()}
            {activeTab && ` • filtered`}
          </p>
        </div>
        <button
          onClick={() => {
            setEditingProduct(null);
            setFormData({ name: '', description: '', price: '', image: '', categoryId: '', stock: '' });
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-500/25"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Stock Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.value;
          const tabColors = {
            low: isActive ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'text-gray-400 border-gray-700 hover:border-gray-600 hover:text-gray-300',
            out: isActive ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'text-gray-400 border-gray-700 hover:border-gray-600 hover:text-gray-300',
            in: isActive ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'text-gray-400 border-gray-700 hover:border-gray-600 hover:text-gray-300',
          };
          const defaultActive = isActive && !tab.value ? 'bg-primary-600/20 text-primary-400 border-primary-500/30' : '';
          const activeStyle = tab.value ? tabColors[tab.value] : defaultActive;
          const inactiveStyle = !isActive ? 'text-gray-400 border-gray-700 hover:border-gray-600 hover:text-gray-300' : '';
          return (
            <button
              key={tab.value}
              onClick={() => switchTab(tab.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                isActive ? activeStyle : inactiveStyle
              } ${!tab.value && isActive ? 'bg-primary-600/20 text-primary-400 border-primary-500/30' : ''}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all text-sm min-w-[160px]"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>
        <button
          onClick={handleSearch}
          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all text-sm"
        >
          Search
        </button>
        {(keyword || categoryFilter) && (
          <button
            onClick={clearFilters}
            className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold rounded-xl transition-all text-sm"
          >
            Clear
          </button>
        )}
      </div>

      {/* Products Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-gray-800 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-800 rounded w-1/3" />
                  <div className="h-3 bg-gray-800 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Image</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Name</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Category</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Current Stock</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Status</th>
                  <th className="text-center px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {products.map((product) => {
                  const status = getStatusBadge(product.stock);
                  return (
                    <tr key={product._id} className="hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <img
                          src={imageUrl(product.image)}
                          alt=""
                          className="w-12 h-12 rounded-xl object-cover bg-gray-800 shrink-0 ring-1 ring-gray-700"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-white text-sm truncate max-w-[200px]">
                          {product.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <span className="text-xs font-medium text-gray-400 bg-gray-800 px-2.5 py-1 rounded-full">
                          {product.categoryId?.name || '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-white text-sm">${product.price.toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className={`text-sm font-bold ${
                          product.stock === 0 ? 'text-red-400' :
                          product.stock <= 5 ? 'text-amber-400' :
                          'text-green-400'
                        }`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className={`inline-flex text-xs font-semibold px-3 py-1.5 rounded-full border ${status.class}`}>
                          {product.stock === 0 ? <AlertCircle size={12} className="mr-1.5" /> :
                           product.stock <= 5 ? <AlertTriangle size={12} className="mr-1.5" /> :
                           <CheckCircle size={12} className="mr-1.5" />}
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-2 text-gray-400 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"
                            title="Edit Product"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => openStockUpdate(product)}
                            className={`p-2 rounded-lg transition-colors ${
                              product.stock <= 5
                                ? 'text-amber-400 hover:text-amber-300 hover:bg-amber-500/10'
                                : 'text-gray-400 hover:text-green-400 hover:bg-green-500/10'
                            }`}
                            title="Update Stock"
                          >
                            <PackageMinus size={16} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product._id)}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center text-gray-500">
                      <Package size={32} className="mx-auto mb-2 text-gray-600" />
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmLabel="Delete Product"
        isLoading={deleting}
      />

      {/* Stock Update Modal */}
      {stockUpdateTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setStockUpdateTarget(null)}>
          <div className="bg-gray-900 rounded-2xl w-full max-w-sm shadow-2xl border border-gray-800 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <PackageMinus size={20} className="text-primary-500" />
                Update Stock
              </h2>
              <button onClick={() => setStockUpdateTarget(null)} className="text-gray-500 hover:text-gray-300 transition-colors">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              <span className="text-white font-semibold">{stockUpdateTarget.name}</span> &mdash; Current stock: <span className="font-bold text-amber-400">{stockUpdateTarget.stock}</span>
            </p>
            <form onSubmit={handleStockUpdate}>
              <input
                type="number"
                min="0"
                required
                autoFocus
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all mb-4"
                value={stockValue}
                onChange={(e) => setStockValue(e.target.value)}
                placeholder="Enter new stock quantity"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStockUpdateTarget(null)}
                  className="flex-1 px-4 py-2.5 bg-gray-800 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingStock}
                  className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50 text-sm"
                >
                  {updatingStock ? 'Updating...' : 'Update Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-2xl shadow-2xl border border-gray-800 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-800">
              <h2 className="text-lg font-bold text-white">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-200 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
                <select
                  required
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
                <textarea
                  required
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all resize-none"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Product Image</label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Image URL"
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all flex-1"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  />
                  <label className="cursor-pointer p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors shrink-0 border border-gray-700">
                    {uploading ? <Loader2 size={20} className="animate-spin text-primary-500" /> : <Upload size={20} className="text-primary-500" />}
                    <input type="file" className="hidden" onChange={uploadFileHandler} />
                  </label>
                </div>
                {formData.image && (
                  <img src={formData.image} alt="Preview" className="mt-3 w-20 h-20 rounded-xl object-cover bg-gray-800" />
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-500/25">
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 bg-gray-800 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
