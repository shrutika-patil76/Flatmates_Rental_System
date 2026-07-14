const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getStats, getUsers, toggleUser, getAllListings } = require('../controllers/adminController');

router.use(authenticate, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.patch('/users/:id/toggle', toggleUser);
router.get('/listings', getAllListings);

module.exports = router;
