const router = require('express').Router();
const sensorDataController = require('../controllers/sensor_data.controller');

// API tạo dữ liệu cảm biến mới
router.post('/', sensorDataController.createSensorData);
// API lấy dữ liệu cảm biến
router.get('/', sensorDataController.getSensorData);
// API cập nhật dữ liệu cảm biến
router.put('/:id', sensorDataController.updateSensorData);
// API xóa dữ liệu cảm biến
router.delete('/:id', sensorDataController.deleteSensorData);

module.exports = router;