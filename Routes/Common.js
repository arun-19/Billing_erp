import { Router } from 'express';
import { CommonCreate, CommonDelete, CommonUpdate, get_User_Maped_OR_Company, getAuthuntication, getDistrict, getState } from '../Services/Common.service.js';

const router = Router();

router.get('/getstate', getState);
router.get('/getdistrict',getDistrict)
router.get('/getAuthunticate',getAuthuntication)
router.get("/get_User_Maped_OR_Company",get_User_Maped_OR_Company)
router.post("/update",CommonUpdate)
router.post("/delete",CommonDelete)
router.post('/create',CommonCreate)

export default router;