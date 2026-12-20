import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Filter state
  const [activeTag, setActiveTag] = useState("All");

  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    try {
      setLoading(true);
      const res = await api.get("/notes");
      setNotes(res.data.notes);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load notes");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      title: title.trim(),
      content: content.trim(),
      tag: tag.trim() || "General",
    };

    try {
      if (editingId) {
        const res = await api.put(`/notes/${editingId}`, payload);
        setNotes((prev) =>
          prev.map((note) => (note._id === editingId ? res.data.note : note)),
        );
      } else {
        const res = await api.post("/notes", payload);
        setNotes((prev) => [res.data.note, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save note");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(note) {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setTag(note.tag);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((note) => note._id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete note");
    }
  }

  function resetForm() {
    setTitle("");
    setContent("");
    setTag("");
    setEditingId(null);
  }

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch {
      setError("Failed to log out");
    }
  }

  const tags = ["All", ...new Set(notes.map((n) => n.tag || "General"))];
  const filteredNotes =
    activeTag === "All"
      ? notes
      : notes.filter((note) => (note.tag || "General") === activeTag);

 return (
   <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
     {/* Top Navbar */}
     <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 backdrop-blur sticky top-0 z-10">
       <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
         <div>
           <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
             DevNotes
           </h1>
           <p className="text-xs text-zinc-500 dark:text-zinc-400">
             Hi, {user?.name}
           </p>
         </div>

         <div className="flex items-center gap-2.5">
           <ThemeToggle />
           <button
             onClick={handleLogout}
             className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3.5 py-1.5 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
           >
             Logout
           </button>
         </div>
       </div>
     </header>

     <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
       {error && (
         <div className="rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm px-4 py-2.5">
           {error}
         </div>
       )}

       {/* Create / Edit Note Form */}
       <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm dark:shadow-lg">
         <h2 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">
           {editingId ? "Edit Note" : "Create a New Note"}
         </h2>

         <form onSubmit={handleSubmit} className="space-y-4">
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             <input
               type="text"
               required
               value={title}
               onChange={(e) => setTitle(e.target.value)}
               placeholder="Note title (e.g. JWT Middleware)"
               className="sm:col-span-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-400"
             />
             <input
               type="text"
               value={tag}
               onChange={(e) => setTag(e.target.value)}
               placeholder="Tag (e.g. Backend)"
               className="rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-400"
             />
           </div>

           <textarea
             required
             rows={3}
             value={content}
             onChange={(e) => setContent(e.target.value)}
             placeholder="Write your note or paste a code snippet..."
             className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-400 font-mono"
           />

           <div className="flex items-center gap-3">
             <button
               type="submit"
               disabled={saving}
               className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold text-sm px-5 py-2 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition disabled:opacity-60 cursor-pointer"
             >
               {saving ? "Saving..." : editingId ? "Update Note" : "Save Note"}
             </button>

             {editingId && (
               <button
                 type="button"
                 onClick={resetForm}
                 className="rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
               >
                 Cancel
               </button>
             )}
           </div>
         </form>
       </section>

       {/* Tag Filter */}
       {notes.length > 0 && (
         <div className="flex flex-wrap gap-2">
           {tags.map((t) => (
             <button
               key={t}
               onClick={() => setActiveTag(t)}
               className={`rounded-full px-3.5 py-1 text-xs font-medium transition cursor-pointer ${
                 activeTag === t
                   ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
                   : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600"
               }`}
             >
               {t}
             </button>
           ))}
         </div>
       )}

       {/* Notes Grid */}
       <section>
         {loading ? (
           <p className="text-zinc-500 dark:text-zinc-400 text-sm">
             Loading your notes...
           </p>
         ) : filteredNotes.length === 0 ? (
           <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-10 text-center text-zinc-500 dark:text-zinc-400 text-sm">
             No notes yet. Create your first note above!
           </div>
         ) : (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {filteredNotes.map((note) => (
               <article
                 key={note._id}
                 className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm dark:shadow-none hover:border-zinc-300 dark:hover:border-zinc-700 transition"
               >
                 <div className="space-y-2">
                   <div className="flex items-start justify-between gap-2">
                     <h3 className="font-semibold text-zinc-900 dark:text-white leading-snug">
                       {note.title}
                     </h3>
                     <span className="shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-600 dark:text-zinc-300">
                       {note.tag || "General"}
                     </span>
                   </div>
                   <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap break-words font-mono leading-relaxed">
                     {note.content}
                   </p>
                 </div>

                 <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                   <span className="text-zinc-400 dark:text-zinc-500">
                     {new Date(note.createdAt).toLocaleDateString()}
                   </span>
                   <div className="flex gap-3">
                     <button
                       onClick={() => handleEdit(note)}
                       className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                     >
                       Edit
                     </button>
                     <button
                       onClick={() => handleDelete(note._id)}
                       className="text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 cursor-pointer"
                     >
                       Delete
                     </button>
                   </div>
                 </div>
               </article>
             ))}
           </div>
         )}
       </section>
     </main>
   </div>
 );
}
