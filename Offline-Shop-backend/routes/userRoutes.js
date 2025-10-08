const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  register,
  login,
  getMe,
  updateUser,
  getAllUsers,
  getUserById,
  deleteUser,
  getUserByEmail
} = require('../controllers/userController');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/update', protect, updateUser);

// Admin only routes
router.get('/', protect, authorize('shop_owner'), getAllUsers);
router.get('/:id', protect, authorize('shop_owner'), getUserById);
router.delete('/:id', protect, authorize('shop_owner'), deleteUser);

router.get('/email/:email', protect, authorize('shop_owner'), getUserByEmail);

module.exports = router;
