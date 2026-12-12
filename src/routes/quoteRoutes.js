const express = require('express');
const router = express.Router();
const QuoteController = require('../controllers/QuoteController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

router.get('/create', isAuthenticated, QuoteController.showCreate);
router.post('/', isAuthenticated, QuoteController.createQuote);
router.get('/:id', isAuthenticated, QuoteController.getQuoteById);
router.get('/:id/pdf', isAuthenticated, QuoteController.downloadPdf);

module.exports = router;
