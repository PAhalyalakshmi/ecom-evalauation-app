const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/products', dashboardController.getProductTrends);
router.get('/visitors', dashboardController.getVisitorStats);

module.exports = router;