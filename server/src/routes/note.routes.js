const express = require("express");
const protectRoute = require("../middleware/auth.middleware");
const {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} = require("../controllers/note.controller");

const router = express.Router();

// Protect all /api/notes routes
router.use(protectRoute);

router.get("/", getNotes);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
