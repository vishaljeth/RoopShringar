import mongoose from "mongoose";

const CouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true }, // coupon code
  discountPercentage: { type: Number, required: true }, // discount % 
  expiryDate: { type: Date }, // optional expiry
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Customer' }] // track users who used it
}, { versionKey: false });

const Coupon = mongoose.model("Coupon", CouponSchema);

export default Coupon;