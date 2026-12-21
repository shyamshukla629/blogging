import React, { useState } from "react";
import apiClient from "../api/apiClient";
import { readStoredUser } from "../utils/userStorage";

export default function CommentSection({ postId, initialComments = [] }) {
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const user = readStoredUser();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      setError("");
      const { data } = await apiClient.post(`/posts/${postId}/comments`, { text });
      setComments([data, ...comments]);
      setText("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post comment");
    }
  };

  return (
    <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h3 className="text-xl font-bold mb-5">Comments ({comments.length})</h3>
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts or ask a question..."
            rows={3}
            className="w-full resize-none bg-transparent text-sm outline-none placeholder-slate-400"
          />
          {error && <p className="text-xs text-rose-500 mb-2">{error}</p>}
          <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="submit" className="px-4 py-2 rounded-full text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white transition">
              Post Comment
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-slate-500 mb-6">Sign in to leave a comment.</p>
      )}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-400">No comments yet. Be the first to share a thought!</p>
        ) : (
          comments.map((c) => (
            <div key={c._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold">{c.author?.name || "User"}</span>
                <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{c.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
