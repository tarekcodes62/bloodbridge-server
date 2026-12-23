import { Router } from 'express';
import { getPublicStatisticsController } from './public.controller.js';

const router = Router();

router.get('/statistics', getPublicStatisticsController);

export default router;
