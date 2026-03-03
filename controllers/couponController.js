const Coupon = require('../models/Coupon');

// Apply Coupon
exports.applyCoupon = async (req, res) => {
  try {
    const { code, userId } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(400).json({ message: 'Invalid coupon code' });

    if (coupon.usedBy.includes(userId)) {
      return res.status(400).json({ message: 'Coupon already used' });
    }

    res.json({ discount: coupon.discount, message: 'Coupon applied successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Mark coupon as used after order
exports.markCouponUsed = async (code, userId) => {
  try {
    await Coupon.updateOne(
      { code: code.toUpperCase() },
      { $push: { usedBy: userId } }
    );
  } catch (err) {
    console.error('Error marking coupon as used:', err);
  }
};