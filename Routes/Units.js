import { Router } from 'express';
import { AddUnit, getunit, Updateunit } from '../Services/Unit.services.js';



const router = Router();




router.get('/',getunit);

router.post('/addunit',AddUnit);

router.post('/updateunit',Updateunit);


export default router;