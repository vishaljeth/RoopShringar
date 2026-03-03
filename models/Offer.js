import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema({
  title: String,
  description: String,
  bgColor: String,
  discountPercent: { type: Number, required: true }, // Yeh field honi chahiye
  isActive: { type: Boolean, default: true }
});

export default mongoose.model('Offer', offerSchema);