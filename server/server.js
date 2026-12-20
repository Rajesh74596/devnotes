const dotenv = require('dotenv')
const app = require('./src/app');
const connectDB = require('./src/db/db');



// load .env variables
dotenv.config()

// connect to MongoDB
connectDB()


app.listen(3000, ()=>{
    console.log("server is running on port 3000");
    
})