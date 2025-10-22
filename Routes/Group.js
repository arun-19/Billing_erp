import { Router } from 'express';
import { AddGroup, getGroup, UpdateGroup } from '../Services/Group.service.js';



const router = Router();

router.get('/getGroup', getGroup);
router.post("/addGroup",AddGroup)
router?.post("/updateGroup",UpdateGroup)


export default router;