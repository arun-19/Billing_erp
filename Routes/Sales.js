import { Router } from 'express';
import { 
  AddSale, 
  GetSales, 
  SubmitSales, 
  DeleteSale, 
  GetSalesP,
  Update_SalesPwithSales,
  GetGstTemplate,
  UpdateSales
} from '../Services/Sales.service.js';

const router = Router();

// Get all sales or filtered sales
router.get('/getsales', GetSales);


router?.get("/GetSalesP",GetSalesP)

// Add a new sale record
router.post('/addsales', AddSale);

// Submit sales for processing
router.post('/submitsales', SubmitSales);

router?.post("/Update_SalesPwithSales", Update_SalesPwithSales)

// Update an existing sale record
router.post('/updatesales', UpdateSales);


router?.get("/GetGstTemplate",GetGstTemplate)


// Delete a sale record
router.delete('/deletesale/:id', DeleteSale);

export default router;