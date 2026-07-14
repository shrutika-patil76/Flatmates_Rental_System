const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  location: { type: String, required: true },
  rent: { type: Number, required: true },
  availableFrom: { type: Date, required: true },
  roomType: { type: String, enum: ['single', 'double', 'studio', 'shared'], required: true },
  furnishing: { type: String, enum: ['furnished', 'unfurnished', 'semi-furnished'], required: true },
  photos: [String], // Cloudinary URLs
  description: String,
  isFilled: { type: Boolean, default: false },
}, { timestamps: true });

// Index for location-based search
listingSchema.index({ location: 'text', title: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
