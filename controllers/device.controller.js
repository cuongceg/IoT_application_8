const Device = require('../models/device');

class DeviceController {
    // tạo thiết bị mới
    async createDevice(req, res) {
        try {
            const userId = req.user.userId;
            const { name, deviceKey, isOnline } = req.body;
            const newDevice = new Device({ userId, name, deviceKey, isOnline });
            await newDevice.save();
            res.status(201).json(newDevice);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Lấy danh sách tất cả thiết bị và lọc theo tên chủ sở hữu và trạng thái online/offline
    async getAllDevices(req, res) {
        try {
            const userId = req.user.userId;
            const userRole = req.user.role;
            const { name, offline } = req.query;
            let filter = {};
            if (userRole !== 'admin') {
                filter.userId = userId;// nếu không phải admin thì chỉ lấy thiết bị của chính người dùng đó
            }
            if (offline === 'true') filter.isOnline = false;
            else if (offline === 'false') filter.isOnline = true;
            const devices = await Device.find(filter).populate({// join collection User để lấy tên chủ sở hữu
                path: 'userId',
                select: 'name',
                match: name ? { name: name } : {}// nếu có tên thì lọc theo tên
            });
            const result = devices.filter(d => d.userId !== null)
            .map(d => {
                const obj = d.toObject();
                obj.ownerName = d.userId.name;// thêm trường ownerName từ trên
                delete obj.userId;// loại bỏ trường userId khỏi kết quả trả về
                return obj;
            });
            res.status(200).json({
                devices: result
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Cập nhật thiết bị dựa theo deviceKey
    async updateDevice(req, res) {
        try {
            const { deviceKey } = req.params;
            // Kiểm tra quyền sở hữu thiết bị
            const userId = req.user.userId;
            const device = await Device.findOne({ deviceKey });
            if (device.userId.toString() !== userId && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Forbidden' });
            }
            const updates = req.body;
            const updatedDevice = await Device.findOneAndUpdate({ deviceKey }, updates, { new: true });
            if (!updatedDevice) {
                return res.status(404).json({ message: 'Device not found' });
            }
            res.status(200).json(updatedDevice);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Xóa thiết bị dựa theo deviceKey
    async deleteDevice(req, res) {
        try {
            const { deviceKey } = req.params;
            // Kiểm tra quyền sở hữu thiết bị
            const userId = req.user.userId;
            const device = await Device.findOne({ deviceKey });
            if (device.userId.toString() !== userId && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Forbidden' });
            }
            const deletedDevice = await Device.findOneAndDelete({ deviceKey });
            if (!deletedDevice) {
                return res.status(404).json({ message: 'Device not found' });
            }

            res.status(200).json({ message: 'Device deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new DeviceController();
