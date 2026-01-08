const router = require('express').Router();
const deviceController = require('../controllers/device.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware.authMiddleware);

// API lấy danh sách thiết bị
router.get('/',deviceController.getAllDevices);
// API tạo thiết bị mới
router.post('/', deviceController.createDevice);
// API cập nhật thiết bị dựa theo deviceKey
router.put('/:deviceKey', deviceController.updateDevice);
// API xóa thiết bị dựa theo deviceKey
router.delete('/:deviceKey', deviceController.deleteDevice);

module.exports = router;