import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  securityQuestion: { type: String, required: true },
  securityAnswerHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  lastLoginAt: { type: Date },
  lastSite: { type: String },
  lastIp: { type: String }
}, { timestamps: true });

export default mongoose.model('User', userSchema);



