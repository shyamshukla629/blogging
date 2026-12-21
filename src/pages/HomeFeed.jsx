import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import apiClient from "../api/apiClient";
import PostCard from "../components/PostCard";
import { getPostsFromResponse } from "../utils/postResponse";

const TAG_OPTIONS = ["All", "AI", "MERN", "SEO", "Guides"];

export default function HomeFeed() {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [activeTag, setActiveTag] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const query = searchParams.get("q") || "";

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    const params = {};
    if (query) params.q = query;
    if (activeTag !== "All") params.tag = activeTag;

    apiClient
      .get("/posts", { params })
      .then(({ data }) => setPosts(getPostsFromResponse(data)))
      .catch((err) => {
        console.error("Failed to load articles:", err);
        setPosts([]);
        setLoadError("Articles are unavailable right now. Please try again later.");
      })
      .finally(() => setLoading(false));
  }, [query, activeTag]);

  const handleSubscribe = (e) => {
    e.preventDefault();
    setEmail("");
    setSubscribed(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2">
              {TAG_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition shrink-0 ${
                    activeTag === tag
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-slate-500 shrink-0 hidden sm:inline">
              {posts.length} article{posts.length === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading posts...</p>
          ) : loadError ? (
            <p role="alert" className="text-sm text-rose-500">{loadError}</p>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-slate-500">
              No articles found yet. Click <strong>Write</strong> to publish your first post!
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              Popular Topics
            </h3>
            <div className="flex flex-wrap gap-2">
              {["AI", "MERN", "SEO", "Guides"].map((topic) => (
                <button
                  key={topic}
                  onClick={() => setActiveTag(topic)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 transition"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 p-6 text-white shadow-md">
            <span className="inline-block px-2.5 py-1 rounded-full bg-white/20 text-xs font-semibold mb-3">
              Weekly Digest
            </span>
            <h3 className="text-lg font-bold leading-snug mb-2">
              Get practical tech guides in your inbox.
            </h3>
            <p className="text-sm text-blue-100 mb-4">
              One concise email every Sunday covering AI workflows, web dev, and honest tech reviews.
            </p>
            {subscribed ? (
              <p className="text-sm font-semibold bg-white/20 rounded-xl px-4 py-2.5 text-center">
                Subscribed!
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-slate-900 bg-white placeholder-slate-400 outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white transition"
                >
                  Subscribe Free
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
