const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
    deviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Device',
        required: true
    },
    type: {
        type: String,
        required: true,
        default: ''
    },
    value: {
        type: Number,
        required: true
    },
    receivedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('SensorData', sensorDataSchema);