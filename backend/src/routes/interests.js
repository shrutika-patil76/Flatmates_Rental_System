const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  expressInterest, respondToInterest,
  getOwnerInterests, getTenantInterests,
} = require('../controllers/interestController');

// Named routes MUST come before param routes to avoid Express treating 'owner' or 'tenant' as an ID
router.get('/owner/list', authenticate, authorize('owner'), getOwnerInterests);
router.get('/tenant/list', authenticate, authorize('tenant'), getTenantInterests);
router.post('/:listingId', authenticate, authorize('tenant'), expressInterest);
router.patch('/:id/respond', authenticate, authorize('owner'), respondToInterest);

module.exports = router;
