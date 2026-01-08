const SensorData = require('../models/sensor_data');
const Device = require("../models/device");

class SensorDataController {
    // tạo dữ liệu cảm biến mới
    async createSensorData(req, res) {
        try {
            const deviceId = req.device.id;
            const { type, value, receivedAt } = req.body;
            const device = await Device.findById(deviceId);

            if (!device) {
                return res.status(400).json({ message: 'Invalid deviceId' });
            }

            const newSensorData = new SensorData({ deviceId, type, value, receivedAt });
            await newSensorData.save();
            res.status(201).json(newSensorData);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getSensorData(req, res) {
        try {
            const user = req.user;
            const { deviceName, lastSeconds } = req.query;
            let deviceFilter = {};
            if (user.role !== 'admin') {
                // Nếu không phải admin, chỉ lấy dữ liệu từ các thiết bị của người dùng đó
                const userDevices = await Device.find({ ownerId: user.id });
                const userDeviceIds = userDevices.map(d => d._id);
                deviceFilter.deviceId = { $in: userDeviceIds };
            }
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
            const user = req.user;
            const sensorData = await SensorData.findById(id).populate('deviceId');
            
            if (!sensorData) {
                return res.status(404).json({ message: 'Sensor data not found' });
            }

            if (!sensorData.deviceId) {
                return res.status(400).json({ message: 'Device information missing' });
            }
            
            const device = await Device.findById(sensorData.deviceId._id);
            
            if (!device) {
                return res.status(404).json({ message: 'Device not found' });
            }
            
            // Kiểm tra quyền: chỉ admin hoặc chủ sở hữu device mới được update
            if (user.role !== 'admin' && device.userId.toString() !== user.userId) {
                return res.status(403).json({ message: 'Forbidden' });
            }
            
            const updates = req.body;
            const updatedSensorData = await SensorData.findByIdAndUpdate(
                id, 
                updates, 
                { new: true }
            );
            
            res.status(200).json(updatedSensorData);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Xóa dữ liệu cảm biến dựa theo id 
    async deleteSensorData(req, res) {
        try {
            const { id } = req.params;
            const user = req.user;
            const sensorData = await SensorData.findById(id).populate('deviceId');
            if (!sensorData) {
                return res.status(404).json({ message: 'Sensor data not found' });
            }

            if (!sensorData.deviceId) {
                return res.status(400).json({ message: 'Device information missing' });
            }
            
            const device = await Device.findById(sensorData.deviceId._id);
            
            if (!device) {
                return res.status(404).json({ message: 'Device not found' });
            }
            console.log("Device name:", device.name);

            if (device.userId.toString() !== user.userId && user.role !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }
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
