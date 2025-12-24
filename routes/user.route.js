const router = require('express').Router();
const userController = require('../controllers/user.controller');

// API lấy danh sách tất cả người dùng
router.get('/', userController.getAllUsers);
// API tạo nguời dùng mới
router.post('/', userController.createUser);
// API cập nhật thông tin người dùng
router.put('/:id', userController.updateUser);
// API xóa người dùng
router.delete('/:id', userController.deleteUser);

module.exports = router;