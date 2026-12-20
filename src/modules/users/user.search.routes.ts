import { Router } from 'express';
import { searchDonorsController } from './user.search.controller.js';

const router = Router();

router.get('/', searchDonorsController);

export default router;
