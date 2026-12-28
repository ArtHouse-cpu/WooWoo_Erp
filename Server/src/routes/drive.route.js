import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { attachStaffContext } from '../middlewares/authorize.middleware.js';
import {
  createDriveUploadUrl,
  completeDriveUpload,
  listDriveFiles,
  deleteDriveFile,
  getDriveFileById,
} from '../controllers/drive.controller.js';

const router = express.Router();

router.use(authenticateUser, attachStaffContext);

router.get('/', listDriveFiles);
router.get('/:id',getDriveFileById);
router.post('/upload-url', createDriveUploadUrl);
router.post('/:id/complete', completeDriveUpload);
router.delete('/:id', deleteDriveFile);

export default router;