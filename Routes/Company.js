import { Router } from 'express';

import {
    AddCompany,
    getCompany,
    UpdateCompany,
} from '../Services/Company.service.js';

const router = Router();

router.post('/addCompany', AddCompany);
router.post("/updateCompany",UpdateCompany)
router.get('/getCompany',getCompany)

export default router;