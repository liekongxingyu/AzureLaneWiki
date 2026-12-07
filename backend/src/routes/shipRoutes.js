import { Router } from 'express';
import { listShips, shipDetail } from '../controllers/shipController.js';

const router = Router();

router.get('/', listShips);
router.get('/:name', shipDetail);

export default router;
