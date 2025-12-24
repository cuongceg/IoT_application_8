const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
    // Reference đến user_id trong collection User
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    deviceKey: {
        type: String,
        required: true,
        unique: true
    },
    isOnline: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Device', deviceSchema);