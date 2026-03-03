import express from 'express';
import { 
    getOffers, 
    createOffer, 
    deleteOffer, 
    validateCoupon 
} from '../controllers/offerController.js';

const router = express.Router();

router.get('/', getOffers);

router.post('/add', createOffer);

router.delete('/:id', deleteOffer);

router.post('/validate', validateCoupon); 

export default router;