const Interest = require('../models/Interest');
const Listing = require('../models/Listing');
const CompatibilityScore = require('../models/CompatibilityScore');
const { computeCompatibilityScore } = require('../services/scoringService');
const { notifyOwnerHighScoreInterest, notifyTenantInterestResponse } = require('../services/emailService');
const User = require('../models/User');

exports.expressInterest = async (req, res) => {
  try {
    const { listingId } = req.params;
    const listing = await Listing.findById(listingId).populate('owner');
    if (!listing || listing.isFilled) {
      return res.status(404).json({ message: 'Listing not found or filled' });
    }

    const existing = await Interest.findOne({ tenant: req.user._id, listing: listingId });
    if (existing) return res.status(409).json({ message: 'Interest already expressed' });

    // Get or compute compatibility score
    let scoreDoc = await CompatibilityScore.findOne({ tenant: req.user._id, listing: listingId });
    if (!scoreDoc) {
      const result = await computeCompatibilityScore(listing, req.user.tenantProfile || {});
      try {
        scoreDoc = await CompatibilityScore.create({ tenant: req.user._id, listing: listingId, ...result });
      } catch {
        // Race condition — another request saved it first; fetch it
        scoreDoc = await CompatibilityScore.findOne({ tenant: req.user._id, listing: listingId });
      }
    }

    const interest = await Interest.create({
      tenant: req.user._id,
      listing: listingId,
      owner: listing.owner._id,
      compatibilityScore: scoreDoc.score,
    });

    // Notify owner if high score
    const threshold = parseInt(process.env.HIGH_SCORE_THRESHOLD || '80', 10);
    if (scoreDoc.score >= threshold) {
      notifyOwnerHighScoreInterest({
        ownerEmail: listing.owner.email,
        ownerName: listing.owner.name,
        tenantName: req.user.name,
        score: scoreDoc.score,
        listingTitle: listing.title,
      });
    }

    res.status(201).json({ interest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.respondToInterest = async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' | 'declined'
    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const interest = await Interest.findOne({ _id: req.params.id, owner: req.user._id })
      .populate('tenant')
      .populate('listing');

    if (!interest) return res.status(404).json({ message: 'Interest not found' });

    interest.status = status;
    await interest.save();

    // Notify tenant of outcome
    notifyTenantInterestResponse({
      tenantEmail: interest.tenant.email,
      tenantName: interest.tenant.name,
      status,
      listingTitle: interest.listing.title,
      ownerName: req.user.name,
    });

    res.json({ interest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOwnerInterests = async (req, res) => {
  try {
    const interests = await Interest.find({ owner: req.user._id })
      .populate('tenant', 'name email tenantProfile')
      .populate('listing', 'title location rent')
      .sort({ createdAt: -1 });
    res.json({ interests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTenantInterests = async (req, res) => {
  try {
    const interests = await Interest.find({ tenant: req.user._id })
      .populate('listing', 'title location rent roomType furnishing photos')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    // Attach stored explanation to each interest
    const CompatibilityScore = require('../models/CompatibilityScore');
    const listingIds = interests.map(i => i.listing._id);
    const scores = await CompatibilityScore.find({ tenant: req.user._id, listing: { $in: listingIds } });
    const scoreMap = {};
    scores.forEach(s => { scoreMap[s.listing.toString()] = s.explanation; });

    const enriched = interests.map(i => ({
      ...i.toObject(),
      compatibilityExplanation: scoreMap[i.listing._id.toString()] || null,
    }));

    res.json({ interests: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
