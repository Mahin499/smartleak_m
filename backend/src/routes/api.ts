import express from 'express';
import { analyzeReading } from '../services/ai';

const router = express.Router();

router.post('/analyze', (req, res) => {
  try {
    const { reading } = req.body;
    if (!reading) {
      return res.status(400).json({ error: 'Reading data is required' });
    }
    const result = analyzeReading(reading);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/status', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

export default router;
