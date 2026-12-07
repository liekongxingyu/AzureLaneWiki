import { Router } from 'express';
import { proxyMedia } from '../controllers/mediaController.js';

const router = Router();

router.get('/', proxyMedia);

export default router;
