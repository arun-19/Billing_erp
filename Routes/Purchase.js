import { Router } from 'express';
import { AddPurchase, GetPurchase, GetPurchaseP, SubmitPurchase, Update_PurchasePwithPurchase, UpdatePurchase } from '../Services/Purchase.service.js';

import multerUpload_customer_bills from '../utils/multerUpload.js';



const router = Router();

router.get('/getpurchase', GetPurchase);



router.get('/getpurchasep', GetPurchaseP);

router.post('/addpurchase', AddPurchase);

router.post('/submitpurchase',multerUpload_customer_bills.single("file"), SubmitPurchase);
router.post("/Update_PurchasePwithPurchase",Update_PurchasePwithPurchase)

router.post('/updatepurchase', UpdatePurchase);

export default router;