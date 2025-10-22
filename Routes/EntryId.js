import { Router } from 'express';
import { AddEntryId, getEntryId } from '../Services/EntryId.services.js';



const router = Router();

router.get('/getEntryId', getEntryId);
router.post("/addEntryId",AddEntryId)


export default router;