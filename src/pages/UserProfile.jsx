import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import apiClient from "../api/apiClient";
import PostCard from "../components/PostCard";
import { readStoredUser } from "../utils/userStorage";

export default function UserProfile() {
  const { id } = useParams();
  const currentUser = readStoredUser();
  const isOwn = currentUser && currentUser._id === id;

  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("published");
  const [drafts, setDrafts] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get(`/users/${id}`)
      .then((res) => setProfile(res.data))
      .catch(() => setError("User not found"));

    if (isOwn) {
      apiClient.get("/users/me/drafts").then((res) => setDrafts(res.data)).catch(() => {});
      apiClient.get("/users/me/bookmarks").then((res) => setBookmarks(res.data)).catch(() => {});
    }
  }, [id, isOwn]);

  const handlePublishDraft = async (post) => {
    try {
      const { data } = await apiClient.put(`/posts/${post._id}`, {
        title: post.title,
        content: post.content,
        summary: post.summary,
        coverImage: post.coverImage,
        tags: post.tags,
        metaTitle: post.metaTitle,
        metaDescription: post.metaDescription,
        status: "published",
      });
      setDrafts((prev) => prev.filter((d) => d._id !== post._id));
      setProfile((prev) => ({
        ...prev,
        posts: [data, ...prev.posts],
      }));
      setTab("published");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to publish draft");
    }
  };

  if (error) return <p className="max-w-5xl mx-auto px-4 py-16 text-rose-500">{error}</p>;
  if (!profile) return <p className="max-w-5xl mx-auto px-4 py-16 text-slate-500">Loading profile...</p>;

  const initials = profile.user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const items =
    tab === "published"
      ? profile.posts.map((p) => ({ ...p, author: profile.user }))
      : tab === "drafts"
      ? drafts
      : bookmarks;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-brand-600 text-white text-2xl font-extrabold flex items-center justify-center shadow-sm">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{profile.user.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md">
              {profile.user.bio || "Tech writer sharing practical tutorials and guides."}
            </p>
            <div className="flex items-center gap-4 mt-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>{profile.posts.length} Published</span>
              {isOwn && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span>{drafts.length} Drafts</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span>{bookmarks.length} Saved</span>
                </>
              )}
            </div>
          </div>
        </div>
        <Link
          to="/editor"
          className="px-4 py-2 rounded-full text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white transition shrink-0"
        >
          + New Article
        </Link>
      </div>

      <div className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800 mb-6 text-sm font-semibold">
        {["published", ...(isOwn ? ["drafts", "bookmarks"] : [])].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 border-b-2 capitalize transition ${
              tab === t
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {t === "bookmarks" ? "Saved Bookmarks" : t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
            Nothing here yet.
          </div>
        ) : (
          items.map((post) => (
            <div key={post._id} className="space-y-2">
              <PostCard post={post} />
              {tab === "drafts" && isOwn && (
                <div className="flex justify-end">
                  <button
                    onClick={() => handlePublishDraft(post)}
                    className="px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
                  >
                    Publish Draft
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
