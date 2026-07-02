const { Router } = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const historyController = require('../controllers/history.controller');

const router = Router();

router.get('/', asyncHandler(historyController.getHistory));

module.exports = router;
