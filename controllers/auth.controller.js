const jwt = require('jsonwebtoken');
const User = require('../models/user');

class AuthenticationController {
    async login(req, res) {
        try {
            const { email, password } = req.body;
            
            if( !email || !password ) {
                return res.status(400).json({ message: 'Email and password are required' });
            }

            // Tìm người dùng theo email
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            // Do đã lưu mật khẩu trực tiếp, so sánh thẳng
            if( user.password !== password ) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            // tạo token bằng khóa bí mật
            const token = jwt.sign(
                { userId: user._id, role: user.role },
                process.env.SECRET_KEY,
                { expiresIn: '1h' }
            );
            
            res.status(200).json({ 
                user: {
                    id: user._id,
                    email: user.email,
                    role: user.role,
                },
                token: {
                    access_token: token,
                    expires_at: Date.now() + 3600 * 1000 // hết hạn sau 1 giờ
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
}

module.exports = new AuthenticationController();