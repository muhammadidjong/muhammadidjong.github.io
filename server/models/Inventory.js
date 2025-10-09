const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  itemCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['medication', 'medical_supplies', 'equipment', 'consumables', 'furniture', 'other']
  },
  subcategory: {
    type: String,
    trim: true
  },
  unit: {
    type: String,
    required: true,
    enum: ['piece', 'box', 'bottle', 'vial', 'tablet', 'capsule', 'ml', 'mg', 'gram', 'liter', 'meter', 'set']
  },
  currentStock: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  minimumStock: {
    type: Number,
    required: true,
    default: 10
  },
  maximumStock: {
    type: Number,
    required: true,
    default: 1000
  },
  unitCost: {
    type: Number,
    required: true,
    min: 0
  },
  sellingPrice: {
    type: Number,
    min: 0
  },
  supplier: {
    name: String,
    contact: String,
    address: String,
    email: String
  },
  batchNumber: String,
  expiryDate: Date,
  location: {
    building: String,
    floor: String,
    room: String,
    shelf: String
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'discontinued', 'recalled'],
    default: 'active'
  },
  isControlled: {
    type: Boolean,
    default: false
  },
  requiresPrescription: {
    type: Boolean,
    default: false
  },
  barcode: String,
  image: String,
  notes: String,
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function() {
  if (this.currentStock <= 0) return 'out_of_stock';
  if (this.currentStock <= this.minimumStock) return 'low_stock';
  if (this.currentStock >= this.maximumStock) return 'overstock';
  return 'normal';
});

// Virtual for total value
inventorySchema.virtual('totalValue').get(function() {
  return this.currentStock * this.unitCost;
});

// Index for search
inventorySchema.index({ name: 'text', itemCode: 'text', category: 1 });
inventorySchema.index({ currentStock: 1, minimumStock: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);