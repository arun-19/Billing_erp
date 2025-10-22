import { Router } from 'express';
import { AddProduct, GetBarcode, GetProduct, GetProductById, GetProductStockById, Updateproduct } from '../Services/Product.services.js';



const router = Router();

router.get('/getproduct', GetProduct);

router.post('/addproduct', AddProduct);

router.get("/GetProductById",GetProductById)

router?.get("/GetBarcode",GetBarcode)

router?.get('/GetProductStockById',GetProductStockById)


router.post('/updateproduct', Updateproduct);

export default router;