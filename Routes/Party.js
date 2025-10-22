import { Router } from 'express';
import { AddParent, AddParty, UpdateParent , UpdateParty, getParent, getParty} from '../Services/Party.Services.js';



const router = Router();

router.post('/addParent', AddParent);
router.post("/updateParent",UpdateParent)
router.get('/getParent',getParent)
router?.get("/getparty",getParty)
router?.post("/addparty",AddParty)
router?.post("/updateparty",UpdateParty)

export default router;