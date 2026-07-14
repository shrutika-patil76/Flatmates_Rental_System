const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const {
  createListing, getListings, getListing,
  updateListing, deleteListing, getMyListings,
} = require('../controllers/listingController');

// Optional auth middleware — attaches user if token present, but doesn't require it
const optionalAuth = (req, res, next) => {
  const jwt = require('jsonwebtoken');
  const User = require('../models/User');
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET, async (err, decoded) => {
      if (!err) {
        req.user = await User.findById(decoded.id).select('-password');
      }
      next();
    });
  } else {
    next();
  }
};

// IMPORTANT: specific named routes MUST come before /:id to avoid Express matching 'my' or 'create' as an id
router.get('/my', authenticate, authorize('owner'), getMyListings);

// Public browse with optional tenant score injection
router.get('/', optionalAuth, getListings);

router.get('/:id', optionalAuth, getListing);
router.post('/', authenticate, authorize('owner'), upload.array('photos', 8), createListing);
router.patch('/:id', authenticate, authorize('owner', 'admin'), upload.array('photos', 8), updateListing);
router.delete('/:id', authenticate, authorize('owner', 'admin'), deleteListing);

module.exports = router;
