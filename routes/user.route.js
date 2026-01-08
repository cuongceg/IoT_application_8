const router = require('express').Router();
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware.authMiddleware);
// API lấy danh sách tất cả người dùng
router.get('/', authMiddleware.adminMiddleware, userController.getAllUsers);
// API tạo nguời dùng mới
router.post('/', authMiddleware.adminMiddleware, userController.createUser);
// API cập nhật thông tin người dùng
router.put('/:id', userController.updateUser);
// API xóa người dùng
router.delete('/:id', authMiddleware.adminMiddleware, userController.deleteUser);

module.exports = router;