import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import apiClient from "../api/apiClient";
import CommentSection from "../components/CommentSection";

export default function ArticlePage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [likes, setLikes] = useState(0);

  useEffect(() => {
    apiClient
      .get(`/posts/${id}`)
      .then((res) => {
        setData(res.data);
        setLikes(res.data.post.likes?.length || 0);
      })
      .catch(() => setError("Article not found"));
  }, [id]);

  const handleLike = async () => {
    try {
      const { data: res } = await apiClient.post(`/posts/${data.post._id}/like`);
      setLikes(res.likes.length);
    } catch {
      // ignore if not signed in
    }
  };

  if (error) {
    return (
      <div className="max-w-[740px] mx-auto px-4 py-16 text-center">
        <p className="text-rose-500 font-semibold mb-4">{error}</p>
        <Link to="/" className="px-4 py-2 rounded-full bg-brand-600 text-white text-sm font-semibold">
          Back to Feed
        </Link>
      </div>
    );
  }
  if (!data) return <p className="max-w-[740px] mx-auto px-4 py-16 text-slate-500">Loading article...</p>;

  const { post, comments } = data;
  const authorName = post.author?.name || "Unknown";
  const initials = authorName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <section className="max-w-[740px] mx-auto px-4 sm:px-6 py-10 animate-fade">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600 mb-6 transition">
        ← Back to feed
      </Link>

      <div className="flex flex-wrap gap-2 mb-4">
        {(post.tags || []).map((t) => (
          <span key={t} className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-blue-300">
            {t}
          </span>
        ))}
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white mb-5">
        {post.title}
      </h1>

      <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
        <Link to={`/profile/${post.author?._id}`} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center">
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold">{authorName}</p>
            <p className="text-xs text-slate-500">{new Date(post.createdAt).toLocaleDateString()}</p>
          </div>
        </Link>
        <button
          onClick={handleLike}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-rose-400 hover:text-rose-500 transition"
        >
          ♥ {likes}
        </button>
      </div>

      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          className="w-full h-64 sm:h-80 object-cover rounded-2xl mb-8 shadow-sm"
        />
      )}

      <div className="text-[17px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
        {post.content}
      </div>

      <CommentSection postId={post._id} initialComments={comments} />
    </section>
  );
}
