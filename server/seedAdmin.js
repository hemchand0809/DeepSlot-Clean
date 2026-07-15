require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/deepslot';
const dbFile = require('./dbFile');

async function run() {
  const email = 'admin@deepslot.local';
  const password = 'Admin@123';

  // Try Mongo first
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB for seeding');

    const userSchema = new mongoose.Schema({
      email: { type: String, required: true, unique: true },
      passwordHash: { type: String, required: true },
      fullName: String,
      role: { type: String, enum: ['citizen', 'officer', 'admin'], default: 'citizen' },
      createdAt: { type: Date, default: Date.now }
    });

    const User = mongoose.model('User', userSchema);

    let user = await User.findOne({ email });
    if (user) {
      console.log('Admin user already exists. Updating password.');
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);
      await user.save();
      console.log(`Updated admin ${email} with password: ${password}`);
    } else {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      user = await User.create({ email, passwordHash, fullName: 'Administrator', role: 'admin' });
      console.log(`Created admin ${email} with password: ${password}`);
    }

    try {
      const jwt = require('jsonwebtoken');
      const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'dev_secret_change_me', { expiresIn: '7d' });
      console.log('Admin JWT token (valid 7d):', token);
    } catch (e) {}

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.warn('Mongo not available, seeding file DB fallback');
    // Use file DB
    const existing = await dbFile.findUserByEmail(email);
    if (existing) {
      console.log('Admin user already exists in file DB. Updating password.');
      const salt = await bcrypt.genSalt(10);
      const newHash = await bcrypt.hash(password, salt);
      await dbFile.updatePassword(email, newHash);
      console.log(`Updated admin ${email} with password: ${password}`);
      const jwt = require('jsonwebtoken');
      const token = jwt.sign({ id: existing.id, email: existing.email }, process.env.JWT_SECRET || 'dev_secret_change_me', { expiresIn: '7d' });
      console.log('Admin JWT token (valid 7d):', token);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const user = await dbFile.createUser({ email, passwordHash, fullName: 'Administrator', role: 'admin' });
    console.log(`Created admin ${email} in file DB with password: ${password}`);
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'dev_secret_change_me', { expiresIn: '7d' });
    console.log('Admin JWT token (valid 7d):', token);
    process.exit(0);
  }
}

run().catch((err) => { console.error(err); process.exit(1); });
