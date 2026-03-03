import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
    UserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer'
    },
    Products: [{
      ProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Products'
      },
      ProductMainImgUrl: {
        type: String,
      },
      ProductName: {
        type: String,
      },
      ProductPrice: {
        type: Number,
      },
      ProductColor: {
        type: String,
      },
      ProductSize: {
        type: String,
      },
      ProductQuantity: {
        type: Number,
      },
    }],
    TotalAmount: {
      type: Number,
      default: 0,
    },
    Status: {
      type: String,
      default: "Pending",
    },
    couponCode: { type: String, default: null },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { versionKey: false, strict: false }
);

export default mongoose.model('Orders', OrderSchema);
