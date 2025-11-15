const express = require('express');
const router = express.Router();
const Admin = require('../models/admin');
const Joi = require('joi');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAdmin } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// POST /api/admin/login
router.post('/login', async (req, res, next) => {
  try {
    const schema = Joi.object({
      username: Joi.string().required(),
      password: Joi.string().required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    const admin = await Admin.findOne({ username: value.username });
    if (!admin) return res.status(401).json({ error: 'Identifiants invalides' });
    const valid = await bcrypt.compare(value.password, admin.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Identifiants invalides' });
    const token = jwt.sign({ adminId: admin._id, username: admin.username }, JWT_SECRET, { expiresIn: '2h' });
    res.json({ token });
  } catch (err) { next(err); }
});

// Profile routes
router.get('/me', requireAdmin, async (req, res, next) => {
  try {
    const me = await Admin.findById(req.admin.adminId).select('username email name bio avatarUrl');
    if (!me) return res.status(404).json({ error: 'Not found' });
    res.json(me);
  } catch (err) { next(err); }
});

router.put('/me', requireAdmin, async (req, res, next) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().allow('', null),
      name: Joi.string().max(100).allow('', null),
      bio: Joi.string().max(500).allow('', null)
    });
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    const updated = await Admin.findByIdAndUpdate(req.admin.adminId, value, { new: true }).select('username email name bio avatarUrl');
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) { next(err); }
});

// Change password
router.put('/password', requireAdmin, async (req, res, next) => {
  try {
    const schema = Joi.object({
      oldPassword: Joi.string().required(),
      newPassword: Joi.string().min(6).required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    const admin = await Admin.findById(req.admin.adminId);
    if (!admin) return res.status(404).json({ error: 'Not found' });
    const ok = await bcrypt.compare(value.oldPassword, admin.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Ancien mot de passe incorrect' });
    const hash = await bcrypt.hash(value.newPassword, 10);
    admin.passwordHash = hash;
    await admin.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Avatar upload
const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const storage = multer.diskStorage({
  destination: function(req, file, cb){ cb(null, uploadsDir); },
  filename: function(req, file, cb){
    const ext = path.extname(file.originalname || '');
    cb(null, 'avatar-' + req.admin.adminId + '-' + Date.now() + ext);
  }
});
const upload = multer({ storage });

router.post('/avatar', requireAdmin, upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const relUrl = '/uploads/' + path.basename(req.file.path);
    const updated = await Admin.findByIdAndUpdate(req.admin.adminId, { avatarUrl: relUrl }, { new: true }).select('username email name bio avatarUrl');
    res.json({ avatarUrl: relUrl, profile: updated });
  } catch (err) { next(err); }
});

module.exports = router;
