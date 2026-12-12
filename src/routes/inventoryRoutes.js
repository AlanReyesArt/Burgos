const express = require('express');
const router = express.Router();
const InventoryController = require('../controllers/InventoryController');
const { isAuthenticated, checkRole } = require('../middlewares/authMiddleware');

router.get('/', isAuthenticated, InventoryController.listProducts);
router.get('/products', isAuthenticated, InventoryController.listProducts);
router.get('/low-stock', isAuthenticated, InventoryController.getLowStockAlerts);
router.post('/movement', isAuthenticated, checkRole(['ADMIN', 'VENDEDOR']), InventoryController.postMovement);

module.exports = router;
