const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectionDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (e) {
        console.log(e);
        process.exit(1);
    }
}

module.exports = connectionDB;