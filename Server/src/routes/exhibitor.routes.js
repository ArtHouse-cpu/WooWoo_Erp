import express from 'express';
import {authenticateUser} from '../middlewares/auth.middleware.js';
import {attachStaffContext, requirePermission} from '../middlewares/authorize.middleware.js';
import {PERMISSIONS} from '../constants/permissions.js';
import {
  approveExhibitor,
  createExhibitor,
  deleteExhibitor,
  getExhibitorById,
  getExhibitors,
  updateExhibitor,
  uploadExhibitorProof,
} from '../controllers/exhibitor.controller.js';

const receiveProof = (req, res, next) => {
  uploadExhibitorProof.single('proof')(req, res, error => {
    if (!error) {
      next();
      return;
    }
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Proof image must be 5 MB or smaller.'
        : error.message || 'Could not upload the proof image.';
    res.status(400).json({success: false, message});
  });
};

const router = express.Router();

router.use(authenticateUser, attachStaffContext);

router.get('/', requirePermission(PERMISSIONS.EXHIBITION_READ), getExhibitors);
router.get('/:id', requirePermission(PERMISSIONS.EXHIBITION_READ), getExhibitorById);
router.post('/', requirePermission(PERMISSIONS.EXHIBITION_CREATE), createExhibitor);
router.post(
  '/:id/approve',
  requirePermission(PERMISSIONS.EXHIBITION_UPDATE),
  receiveProof,
  approveExhibitor,
);
router.patch('/:id', requirePermission(PERMISSIONS.EXHIBITION_UPDATE), updateExhibitor);
router.delete('/:id', requirePermission(PERMISSIONS.EXHIBITION_DELETE), deleteExhibitor);

export default router;
