const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  icon: {
    type: String,
    required: true
  },
  count: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('Category', categorySchema);

