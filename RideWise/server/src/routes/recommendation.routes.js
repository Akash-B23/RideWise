const { Router } = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const recommendationController = require('../controllers/recommendation.controller');

const router = Router();

router.get('/:id', asyncHandler(recommendationController.getBySearchId));

module.exports = router;
