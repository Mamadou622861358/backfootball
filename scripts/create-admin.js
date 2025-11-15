const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();
const Admin = require('../src/models/admin');

async function main() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/footballplus';
  await mongoose.connect(uri);
  const username = process.argv[2] || 'admin';
  const password = process.argv[3] || 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.deleteMany({ username }); // Pour test, on écrase
  await Admin.create({ username, passwordHash });
  console.log('Admin créé:', username);
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
