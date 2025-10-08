const mongoose = require('mongoose');
const User = require('./User');

const shopSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: User,
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    coordinates: {
        latitude: {
            type: Number,
            required: true
        },
        longitude: {
            type: Number,
            required: true
        }
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    imgae:{
        type: String,
        default: 'no-photo.jpg'
    },
    email: {
        type: String,
        required: true,
        trim: true
    }
}, { timestamps: true});

shopSchema.pre('save', async function(next) {
    if (this.isNew) {
        const user = await User.findById(this.user);
        if (user) {
            user.role = 'shop_owner';
            await user.save();
        }
    }
    next();
});

shopSchema.pre('deleteOne', async function(next) {
    const user = await User.findById(this.user);
    if (user) {
        user.role = 'user';
        await user.save();
    }
    next();
});

const Shop = mongoose.model('Shop', shopSchema);

module.exports = Shop;