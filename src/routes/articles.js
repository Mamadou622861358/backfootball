const express = require('express');
const router = express.Router();
const Article = require('../models/article');
const Joi = require('joi');


// GET /api/articles (pagination & recherche)
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit) || 10));
    const q = req.query.q ? req.query.q.trim() : '';
    const sport = req.query.sport ? req.query.sport.trim().toLowerCase() : '';
    const tag = req.query.tag ? req.query.tag.trim().toLowerCase() : '';
    let filter = {};
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { author: { $regex: q, $options: 'i' } }
      ];
    }
    if (sport && sport !== 'tous') {
      filter.sport = sport;
    }
    if (tag) {
      filter.tags = { $in: [tag] };
    }
    const total = await Article.countDocuments(filter);
    const articles = await Article.find(filter)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.json({
      articles,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'slug already exists' });
    next(err);
  }
});

// GET /api/articles/tags - liste des tags distincts avec comptes
router.get('/tags', async (req, res, next) => {
  try {
    const pipeline = [
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } }
    ];
    const data = await Article.aggregate(pipeline);
    const tags = data.map(d => ({ tag: d._id, count: d.count }));
    res.json({ tags });
  } catch (err) { next(err); }
});

// GET /api/articles/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const a = await Article.findOne({slug: req.params.slug});
    if (!a) return res.status(404).json({error: 'Not found'});
    res.json(a);
  } catch (err) { next(err); }
});

const { requireAdmin } = require('../middleware/auth');

// POST /api/articles (protected)
const articleSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  slug: Joi.string().pattern(/^[a-z0-9-]+$/i).min(3).max(100).required(),
  sport: Joi.string().valid('football','basket','tennis','rugby','cyclisme','autre').required(),
  excerpt: Joi.string().allow('').max(500),
  author: Joi.string().allow('').max(100),
  publishedAt: Joi.date().optional(),
  url: Joi.string().uri().allow('').optional(),
  image: Joi.string().uri().allow('').optional(),
  tags: Joi.array().items(Joi.string().max(30)).default([])
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const {error, value} = articleSchema.validate(req.body);
    if (error) return res.status(400).json({error: error.details[0].message});
    const a = new Article({
      ...value,
      tags: (value.tags || []).map(t => String(t).toLowerCase()),
      publishedAt: value.publishedAt ? new Date(value.publishedAt) : new Date()
    });
    await a.save();
    res.status(201).json(a);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({error: 'slug already exists'});
    next(err);
  }
});

module.exports = router;

// PUT /api/articles/:id (protected) - mise à jour partielle
router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const update = req.body;
    const allowed = ['title','slug','sport','excerpt','author','publishedAt','url','image','tags'];
    const sanitized = {};
    for (const k of allowed) if (k in update) sanitized[k] = update[k];
    if (sanitized.tags) sanitized.tags = (sanitized.tags || []).map(t => String(t).toLowerCase());
    if (sanitized.publishedAt) sanitized.publishedAt = new Date(sanitized.publishedAt);
    const updated = await Article.findByIdAndUpdate(id, sanitized, { new: true });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) { next(err); }
});

// DELETE /api/articles/:id (protected)
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const del = await Article.findByIdAndDelete(id);
    if (!del) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) { next(err); }
});
