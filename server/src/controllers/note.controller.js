const noteModel = require("../models/note.model");

// GET /api/notes — get all notes for the logged-in user
async function getNotes(req, res) {
  try {
    const notes = await noteModel
      .find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({ notes });
  } catch (err) {
    console.error("Get notes error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

// POST /api/notes — create a new note
async function createNote(req, res) {
  try {
    const { title, content, tag } = req.body;

    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Title and content are required" });
    }

    const note = await noteModel.create({
      title,
      content,
      tag: tag || "General",
      user: req.user._id,
    });

    res.status(201).json({ message: "Note created", note });
  } catch (err) {
    console.error("Create note error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

// PUT /api/notes/:id — update a note owned by the logged-in user
async function updateNote(req, res) {
  try {
    const { id } = req.params;
    const { title, content, tag } = req.body;

    const note = await noteModel.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { title, content, tag },
      { new: true, runValidators: true },
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({ message: "Note updated", note });
  } catch (err) {
    console.error("Update note error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

// DELETE /api/notes/:id — delete a note owned by the logged-in user
async function deleteNote(req, res) {
  try {
    const { id } = req.params;

    const note = await noteModel.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({ message: "Note deleted" });
  } catch (err) {
    console.error("Delete note error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
};
