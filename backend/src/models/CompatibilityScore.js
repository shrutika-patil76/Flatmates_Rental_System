const mongoose = require('mongoose');

// Stores LLM-computed scores so we never recompute for the same pair
const compatibilityScoreSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  explanation: { type: String, required: true },
  computedBy: { type: String, enum: ['llm', 'fallback'], default: 'llm' },
}, { timestamps: true });

// Unique per tenant-listing pair
compatibilityScoreSchema.index({ tenant: 1, listing: 1 }, { unique: true });

module.exports = mongoose.model('CompatibilityScore', compatibilityScoreSchema);
