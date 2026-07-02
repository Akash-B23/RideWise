const { Router } = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const { validateRideSearch } = require('../middlewares/validateRequest');
const ridesController = require('../controllers/rides.controller');

const router = Router();

router.post('/search', validateRideSearch, asyncHandler(ridesController.searchRides));

module.exports = router;
