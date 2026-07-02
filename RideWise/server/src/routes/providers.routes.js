const { Router } = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const providersController = require('../controllers/providers.controller');

const router = Router();

router.get('/', asyncHandler(providersController.getProviders));

module.exports = router;
