const mongoose = require('mongoose')

async function connectDB(){
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("connected to Database");
        
    } catch (err) {
        console.error("Database connection eror:", err)
        process.exit(1)
    }
}

module.exports = connectDB