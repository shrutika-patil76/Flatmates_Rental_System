const Listing = require('../models/Listing');
const CompatibilityScore = require('../models/CompatibilityScore');
const { computeCompatibilityScore } = require('../services/scoringService');
const { upload, uploadToCloudinary } = require('../middleware/upload');

exports.createListing = async (req, res) => {
  try {
    const { title, location, rent, availableFrom, roomType, furnishing, description } = req.body;

    // Upload photos to Cloudinary in parallel
    const photos = req.files
      ? await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)))
      : [];

    const listing = await Listing.create({
      owner: req.user._id,
      title, location, rent: Number(rent),
      availableFrom, roomType, furnishing,
      description, photos,
    });
    res.status(201).json({ listing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getListings = async (req, res) => {
  try {
    const { location, budgetMin, budgetMax, page = 1, limit = 10 } = req.query;
    const filter = { isFilled: false };

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (budgetMin || budgetMax) {
      filter.rent = {};
      if (budgetMin) filter.rent.$gte = Number(budgetMin);
      if (budgetMax) filter.rent.$lte = Number(budgetMax);
    }

    const listings = await Listing.find(filter)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Listing.countDocuments(filter);

    // If tenant is logged in, attach their compatibility scores
    if (req.user?.role === 'tenant') {
      const tenantProfile = req.user.tenantProfile || {};
      const listingIds = listings.map(l => l._id);

      const existingScores = await CompatibilityScore.find({
        tenant: req.user._id,
        listing: { $in: listingIds },
      });

      const scoreMap = {};
      existingScores.forEach(s => { scoreMap[s.listing.toString()] = s; });

      // Compute missing scores in parallel
      const scoringTasks = listings.map(async (listing) => {
        const key = listing._id.toString();
        if (scoreMap[key]) return;
        if (!tenantProfile.preferredLocation && !tenantProfile.budgetMax) return;

        const result = await computeCompatibilityScore(listing, tenantProfile);
        try {
          const saved = await CompatibilityScore.create({
            tenant: req.user._id,
            listing: listing._id,
            ...result,
          });
          scoreMap[key] = saved;
        } catch {
          // Duplicate key race condition — ignore
        }
      });

      await Promise.allSettled(scoringTasks);

      const enriched = listings.map(l => ({
        ...l.toObject(),
        compatibilityScore: scoreMap[l._id.toString()]?.score ?? null,
        compatibilityExplanation: scoreMap[l._id.toString()]?.explanation ?? null,
      }));

      // Sort by compatibility score descending if available
      enriched.sort((a, b) => (b.compatibilityScore ?? -1) - (a.compatibilityScore ?? -1));

      return res.json({ listings: enriched, total, page: Number(page) });
    }

    res.json({ listings, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name email');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    let compatibilityScore = null;
    let compatibilityExplanation = null;

    // Inject score if a tenant is viewing
    if (req.user?.role === 'tenant') {
      let scoreDoc = await CompatibilityScore.findOne({ tenant: req.user._id, listing: listing._id });
      if (!scoreDoc && req.user.tenantProfile?.preferredLocation) {
        const result = await computeCompatibilityScore(listing, req.user.tenantProfile);
        try {
          scoreDoc = await CompatibilityScore.create({ tenant: req.user._id, listing: listing._id, ...result });
        } catch { /* duplicate — refetch */ scoreDoc = await CompatibilityScore.findOne({ tenant: req.user._id, listing: listing._id }); }
      }
      if (scoreDoc) { compatibilityScore = scoreDoc.score; compatibilityExplanation = scoreDoc.explanation; }
    }

    res.json({ listing: { ...listing.toObject(), compatibilityScore, compatibilityExplanation } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateListing = async (req, res) => {
  try {
    const query = req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user._id };

    const listing = await Listing.findOne(query);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    const allowed = ['title', 'location', 'rent', 'availableFrom', 'roomType', 'furnishing', 'description', 'isFilled'];
    allowed.forEach(key => { if (req.body[key] !== undefined) listing[key] = req.body[key]; });

    if (req.files?.length) {
      const newUrls = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)));
      listing.photos = [...listing.photos, ...newUrls];
    }

    await listing.save();
    res.json({ listing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    const query = req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user._id };

    const listing = await Listing.findOneAndDelete(query);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
