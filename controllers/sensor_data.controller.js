const SensorData = require('../models/sensor_data');
const Device = require("../models/device");

class SensorDataController {
    // tạo dữ liệu cảm biến mới
    async createSensorData(req, res) {
        try {
            const { deviceId, type, value, receivedAt } = req.body;
            const newSensorData = new SensorData({ deviceId, type, value, receivedAt });
            await newSensorData.save();
            res.status(201).json(newSensorData);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getSensorData(req, res) {
        try {
            const { deviceName, lastSeconds } = req.query;
            let deviceFilter = {};
            // Kiểm tra nếu có trường deviceName trong query
            if (deviceName) {
                const device = await Device.findOne({ name: deviceName });
                if (!device) return res.status(200).json({ sensorData: [] });
                // Lọc theo deviceId tương ứng với deviceName
                deviceFilter.deviceId = device._id;
            }
            // Lọc theo khoảng thời gian nếu lastSeconds được cung cấp
            const timeFilter = lastSeconds
                ? { receivedAt: { $gte: new Date(Date.now() - lastSeconds * 1000) } }
                : {};
            const sensorData = await SensorData.find({
                ...deviceFilter,
                ...timeFilter
            }).populate({ path: 'deviceId', select: 'name' });// join collection để lấy tên thiết bị
            const result = sensorData.map(s => {
                const obj = s.toObject();
                obj.deviceName = s.deviceId ? s.deviceId.name : null; // thêm trường deviceName từ trên
                delete obj.deviceId;// loại bỏ trường deviceId khỏi kết quả trả về
                return obj;
            });
            res.status(200).json({ sensorData: result });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Cập nhật dữ liệu cảm biến dựa theo id
    async updateSensorData(req, res) {
        try {
            const { id } = req.params;
            const updates = req.body;
            const updatedSensorData = await SensorData.findByIdAndUpdate(id, updates, { new: true });
            if (!updatedSensorData) {
                return res.status(404).json({ message: 'Sensor data not found' });
            }
            res.status(200).json(updatedSensorData);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Xóa dữ liệu cảm biến dựa theo id 
    async deleteSensorData(req, res) {
        try {
            const { id } = req.params;
            const deletedSensorData = await SensorData.findByIdAndDelete(id);
            if (!deletedSensorData) {
                return res.status(404).json({ message: 'Sensor data not found' });
            }
            res.status(200).json({ message: 'Sensor data deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new SensorDataController();
