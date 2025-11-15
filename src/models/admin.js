const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  email: { type: String },
  name: { type: String },
  bio: { type: String },
  avatarUrl: { type: String }
});

module.exports = mongoose.model('Admin', adminSchema);