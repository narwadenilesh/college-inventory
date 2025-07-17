const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    trim: true
  },
  lab: {  
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lab',
    required: true
  },
  status: {
    type: String,
    enum: ['working', 'damaged', 'under_repair', 'disposed'],
    default: 'working'
  },
  purchaseDate: {
    type: Date,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  vendor: {
    type: String,
    trim: true
  },
  serialNumber: {
    type: String,
    trim: true,
    unique: true
  },
  invoiceUrl: {
    type: String
  },
  notes: {
    type: String
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
inventoryItemSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);

module.exports = InventoryItem;