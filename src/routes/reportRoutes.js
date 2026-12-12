const express = require('express');
const router = express.Router();
const ReportController = require('../controllers/ReportController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

router.get('/', isAuthenticated, ReportController.showDashboard);
router.get('/stats', isAuthenticated, ReportController.getStatsApi);
router.get('/inventory/excel', isAuthenticated, ReportController.exportInventoryExcel);

module.exports = router;
