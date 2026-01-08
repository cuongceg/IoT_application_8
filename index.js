const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// nạp các biến môi trường từ file .env
dotenv.config();

// Kết nối đến cơ sở dữ liệu
connectDB();

const app = express();
app.use(express.json());

app.use('/api/users', require('./routes/user.route'));
app.use('/api/devices', require('./routes/device.route'));
app.use('/api/sensor-data', require('./routes/sensor_data.route'));
app.use('/api/auth', require('./routes/auth.routes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
