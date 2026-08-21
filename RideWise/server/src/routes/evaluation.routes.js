const { Router } = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const evaluationController = require('../controllers/evaluation.controller');

const router = Router();

router.get('/', asyncHandler(evaluationController.getEvaluation));

module.exports = router;
