import Offer from '../models/Offer.js';
import Orders from '../models/Order.js';

// 1. Sare active offers fetch karna (Display ke liye)
export const getOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ isActive: true });
    res.status(200).json(offers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Naya Offer banana (Discount Percent ke saath)
export const createOffer = async (req, res) => {
  try {
    // Forcefully title ko uppercase karo taaki coupon code mismatch na ho
    if (req.body.title) {
        req.body.title = req.body.title.toUpperCase();
    }
    
    const offer = new Offer(req.body);
    const newOffer = await offer.save();
    res.status(201).json(newOffer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// 3. Delete offer
export const deleteOffer = async (req, res) => {
  try {
    await Offer.findByIdAndDelete(req.params.id);
    res.json({ message: "Offer deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --- NAYA FUNCTION: Coupon Validate karne ke liye ---
// --- NAYA FUNCTION: Coupon Validate karne ke liye ---
// controllers/offerController.js (Updated)

export const validateCoupon = async (req, res) => {
  try {
    const { code, subtotal, userId } = req.body; 

    // 1. Check karo coupon exists hai ya nahi
    const offer = await Offer.findOne({ title: code.toUpperCase(), isActive: true });
    if (!offer) {
      return res.status(404).json({ success: false, message: "Invalid Coupon" });
    }

    // 2. 🔥 Strict Check: Kya user pehle ise use kar chuka hai?
    if (userId) {
      // Dhyan de: Agar tere model mein 'Orders' hai toh wahi use kar
      // Aur fields 'UserId' aur 'CouponCode' check kar (Case Sensitive)
      const alreadyUsed = await Orders.findOne({
        UserId: userId,
        couponCode: code.toUpperCase()
      });

      if (alreadyUsed) {
        return res.status(400).json({ 
          success: false, 
          message: "Bhai, aap ye coupon pehle hi use kar chuke ho!" 
        });
      }
    }

    // 3. Agar sab theek hai, toh discount calculate karo
    const discountAmount = (subtotal * offer.discountPercent) / 100;
    
    return res.status(200).json({
      success: true,
      discountPercent: offer.discountPercent,
      discountAmount: discountAmount, // Ye bhi bhej de calculation ke liye
      message: "Coupon Applied!"
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};