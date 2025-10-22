import { Router } from 'express';


import { AddRole, DeleteRole, GetRole } from '../Services/RoleOnPage.services.js';

const router = Router();

router.post('/addrole', AddRole);
router.get('/getrole',GetRole)
router.post("/deleterole",DeleteRole)


export default router;