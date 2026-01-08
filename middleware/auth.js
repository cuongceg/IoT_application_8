const jwt = require("jsonwebtoken");
const User = require("../models/user");
const Device = require("../models/device");

const authMiddleware = async (req, res, next) => {
    const authHeader = req.header("Authorization");
    
    // Kiểm tra xem có bearer token trong header Authorization không
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided or invalid format" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "No token, authorization denied" });
    }

    try {
        // Dùng hàm verify và khóa đã dùng mã hóa để giải mã
        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        
        // Kiểm tra người dùng có tồn tại trong database không
        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({ message: "User not found, token invalid" });
        }

        // Đính kèm thông tin người dùng vào req để các middleware hoặc route handler tiếp theo sử dụng
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role
        };
        
        next();
    } catch (err) {
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired" });
        }
        if (err.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Invalid token" });
        }
        console.error('Auth middleware error:', err);
        return res.status(500).json({ message: "Server error in authentication" });
    }
};

// Middleware kiểm tra quyền admin
const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ message: "Admin access required" });
    }
};

// Middleware xác thực device
async function verifyDevice(req, res, next) {
    const deviceKey = req.headers['x-device-key'];

    if (!deviceKey)
        return res.status(401).json({ message: 'Missing device credentials' });

    const device = await Device.findOne({ deviceKey });
    if (!device)
        return res.status(403).json({ message: 'Invalid device credentials' });

    req.device = device;
    next();
}


module.exports = {
    authMiddleware,
    adminMiddleware,
    verifyDevice
};