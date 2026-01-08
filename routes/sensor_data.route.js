const router = require('express').Router();
const sensorDataController = require('../controllers/sensor_data.controller');
const authMiddleware = require('../middleware/auth');
const  verifyDevice = require('../middleware/auth').verifyDevice;

// API tạo dữ liệu cảm biến mới
router.post('/', verifyDevice, sensorDataController.createSensorData);
// API lấy dữ liệu cảm biến
router.get('/', authMiddleware.authMiddleware, sensorDataController.getSensorData);
// API cập nhật dữ liệu cảm biến
router.put('/:id', authMiddleware.authMiddleware, sensorDataController.updateSensorData);
// API xóa dữ liệu cảm biến
router.delete('/:id', authMiddleware.authMiddleware, sensorDataController.deleteSensorData);

module.exports = router;