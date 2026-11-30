const mongoose = require('mongoose');

const CATEGORIES = [
  'Electronics',
  'Books',
  'ID Cards',
  'Bags',
  'Accessories',
  'Keys',
  'Clothing',
  'Other'
];

const LOCATIONS = [
  'Academic Block A',
  'Academic Block B',
  'Central Library',
  'Student Cafeteria',
  'Main Auditorium',
  'Computer Lab',
  'Sports Complex',
  'Hostel Area',
  'Parking Lot',
  'Other'
];

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters'],
      maxlength: [100, 'Item name cannot exceed 100 characters']
    },
    type: {
      type: String,
      required: [true, 'Listing type (lost or found) is required'],
      enum: {
        values: ['lost', 'found'],
        message: 'Type must be either lost or found'
      }
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Invalid category selected'
      }
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    location: {
      type: String,
      required: [true, 'Campus location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    date: {
      type: Date,
      required: [true, 'Date is required']
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['open', 'claimed', 'resolved'],
      default: 'open'
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

itemSchema.statics.CATEGORIES = CATEGORIES;
itemSchema.statics.LOCATIONS = LOCATIONS;

module.exports = mongoose.model('Item', itemSchema);
