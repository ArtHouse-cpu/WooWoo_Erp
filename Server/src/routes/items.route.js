import express from 'express';
import {authenticateUser} from '../middlewares/auth.middleware.js';
import {
  attachStaffContext,
  requireAnyPermission,
  requirePermission,
} from '../middlewares/authorize.middleware.js';
import {PERMISSIONS} from '../constants/permissions.js';
import {
  createBulk,
  createItems,
  deleteItems,
  getItemById,
  getItems,
  updateItems,
} from '../controllers/items.controller.js';

const router = express.Router();

router.use(authenticateUser, attachStaffContext);

const canReadItems = requireAnyPermission(
  PERMISSIONS.INVENTORY_READ,
  PERMISSIONS.INVENTORY_MANAGE,
  PERMISSIONS.PRODUCT_READ,
  PERMISSIONS.FOOD_READ,
);

router.get('/', canReadItems, getItems);
router.post('/', requirePermission(PERMISSIONS.INVENTORY_MANAGE), createItems);
router.post('/bulk', requirePermission(PERMISSIONS.INVENTORY_MANAGE), createBulk);
router.get('/:id', canReadItems, getItemById);
router.patch('/:id', requirePermission(PERMISSIONS.INVENTORY_MANAGE), updateItems);
router.delete('/:id', requirePermission(PERMISSIONS.INVENTORY_MANAGE), deleteItems);

export default router;
