const express = require('express');
const router = express.Router();
const {
  getStats,
  getDashboard,
  adminGetProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
  getRecentProducts,
  getLowStockProducts,
  getUsers,
  toggleUserRole,
  getOrders,
  updateOrderStatus,
} = require('../controllers/adminController');
const { adminProtect } = require('../middleware/adminMiddleware');

router.use(adminProtect);

router.get('/dashboard', getDashboard);
router.get('/stats', getStats);
router.get('/recent-products', getRecentProducts);
router.get('/low-stock', getLowStockProducts);
router.get('/users', getUsers);
router.put('/users/:id/toggle-role', toggleUserRole);

router.route('/products')
  .get(adminGetProducts)
  .post(adminCreateProduct);

router.route('/products/:id')
  .put(adminUpdateProduct)
  .delete(adminDeleteProduct);

router.route('/categories')
  .get(adminGetCategories)
  .post(adminCreateCategory);

router.route('/categories/:id')
  .put(adminUpdateCategory)
  .delete(adminDeleteCategory);

router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);

module.exports = router;
