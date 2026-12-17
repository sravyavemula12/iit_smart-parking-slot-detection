import mongoose from 'mongoose';

const loginLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  email: { type: String, required: true, index: true },
  site: { type: String, required: false },
  ip: { type: String, required: false },
  userAgent: { type: String, required: false }
}, { timestamps: true });

export default mongoose.model('LoginLog', loginLogSchema);


