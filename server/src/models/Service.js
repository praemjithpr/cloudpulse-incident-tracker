const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String
  },
  status: {
    type: String,
    enum: ['Operational', 'Degraded', 'Outage'],
    default: 'Operational'
  },
  ownerTeam: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', ServiceSchema);
