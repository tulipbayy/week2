import express from 'express';
import { fetchAllItems, fetchItemById } from '../db/messages.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const items = await fetchAllItems();
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error getting items' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const item = await fetchItemById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error getting item' });
  }
});

export default router;
