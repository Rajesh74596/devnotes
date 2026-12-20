const express = require ('express')
const cors = require("cors");
const authRoutes = require("./routes/auth.routes")
const cookieParser = require("cookie-parser");
const noteRoutes = require("./routes/note.routes")

const app = express()

// middleware
app.use(
  cors({
    origin: "http://localhost:5173", // Your Vite React frontend URL
    credentials: true, // Allow cookies to be sent across origins
  }),
);
app.use(express.json())
app.use(cookieParser()); // Reads cookies into req.cookies


app.use("/api/auth", authRoutes)
app.use("/api/notes", noteRoutes);

app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);


module.exports = app