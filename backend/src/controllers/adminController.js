const User = require('../models/User');
const Listing = require('../models/Listing');
const Interest = require('../models/Interest');

exports.getStats = async (req, res) => {
  try {
    const [users, listings, interests] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments(),
      Interest.countDocuments(),
    ]);
    const filled = await Listing.countDocuments({ isFilled: true });
    res.json({ users, listings, interests, filledListings: filled });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user: user.toPublic() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllListings = async (req, res) => {
  try {
    const listings = await Listing.find()
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
