const user = require('../models/user');

class UserController {
    // API tạo nguời dùng mới
    async createUser(req, res) {
        try {
            const { name, email, password } = req.body;
            // Lấy dữ liệu từ req.body và tạo người dùng mới
            const newUser = new user({ name, email, password });
            await newUser.save();
            // Không trả password vì lý do bảo mật
            res.status(201).json({
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                createdAt: newUser.createdAt,
                updatedAt: newUser.updatedAt,
                __v: newUser.__v
            });
        }catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // API lấy danh sách tất cả người dùng
    async getAllUsers(req, res) {
        try {
            // Tùy chọn tìm kiếm theo tên
            const { name } = req.query;
            const users = await user.find({ name: name ? name : { $exists: true } });
            res.status(200).json(users.map(user => ({
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                __v: user.__v
            })));
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }


    // API cập nhật thông tin người dùng
    async updateUser(req, res) {
        try {
            //Cập nhật theo id của bản ghi trong collection
            const { id } = req.params;
            const userId = req.user.userId;
            console.log('Authenticated userId:', userId, id);
            if (userId !== id && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Forbidden' });
            }
            const updates = req.body;
            // trả về bản ghi đã được cập nhật
            const updatedUser = await user.findOneAndUpdate({ _id: id }, updates, { new: true });
            if (!updatedUser) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.status(200).json({
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                createdAt: updatedUser.createdAt,
                updatedAt: updatedUser.updatedAt,
                __v: updatedUser.__v
            });
        } catch (error) {
            // Trường hợp người dùng cập nhật trùng các trường unique
            if (error.code === 11000) {
                return res.status(400).json({ message: 'Duplicate field value error' });
            }
            res.status(500).json({ error: error.message });
        }
    }

    // API xóa người dùng theo id
    async deleteUser(req, res) {
        try {
            const { id } = req.params;
            const deletedUser = await user.findOneAndDelete({ _id: id });
            // Không tìm thấy người dùng
            if (!deletedUser) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.status(200).json({ message: 'User deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new UserController();