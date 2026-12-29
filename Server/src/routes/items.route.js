import express from 'express';
import {
    createBulk,
    createItems,
    deleteItems,
    getItems,
    updateItems
} from '../controllers/items.controller.js';

const router = express.Router();

router.get('/', getItems);

router.post('/', createItems);

router.post('/bulk', createBulk);

router.patch('/:id', updateItems);

router.delete('/:id', deleteItems);

export default router;