const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: {type: String, required: true},
  slug: {type: String, required: true, unique: true},
  sport: {type: String, required: true, default: 'football'},
  excerpt: String,
  author: String,
  publishedAt: Date,
  url: String,
  image: String,
  tags: { type: [String], default: [] }
});

// Indexes for faster listing/filtering
articleSchema.index({ sport: 1, publishedAt: -1 });
articleSchema.index({ tags: 1, publishedAt: -1 });
articleSchema.index({ publishedAt: -1 });

module.exports = mongoose.model('Article', articleSchema);
