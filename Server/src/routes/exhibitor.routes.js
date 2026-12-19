import express from 'express';
import {authenticateUser} from '../middlewares/auth.middleware.js';
import {attachStaffContext, requirePermission} from '../middlewares/authorize.middleware.js';
import {PERMISSIONS} from '../constants/permissions.js';
import {
  createExhibitor,
  deleteExhibitor,
  getExhibitorById,
  getExhibitors,
  updateExhibitor,
} from '../controllers/exhibitor.controller.js';

const router = express.Router();

router.use(authenticateUser, attachStaffContext);

router.get('/', requirePermission(PERMISSIONS.EXHIBITION_READ), getExhibitors);
router.get('/:id', requirePermission(PERMISSIONS.EXHIBITION_READ), getExhibitorById);
router.post('/', requirePermission(PERMISSIONS.EXHIBITION_CREATE), createExhibitor);
router.patch('/:id', requirePermission(PERMISSIONS.EXHIBITION_UPDATE), updateExhibitor);
router.delete('/:id', requirePermission(PERMISSIONS.EXHIBITION_DELETE), deleteExhibitor);

export default router;
