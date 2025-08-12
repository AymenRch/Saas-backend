import express from 'express';
import { login, register, logout, getProfile } from '../controllers/authController.js';

const router = express.Router();

router.get('/', (req, res) => {
    res.send('Auth route is working');
});

// Public routes
router.post('/login', login);
router.post('/register', register);

// Protected routes
router.post('/logout',  logout);
router.get('/profile',  getProfile);

export default router;