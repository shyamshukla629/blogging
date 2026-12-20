import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

export default function PostEditor() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("AI, Guides");
  const [coverImage, setCoverImage] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [error, setError] = useState("");

  const slugPreview = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || "your-post-title";

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      const { data } = await apiClient.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCoverImage(data.url);
    } catch {
      setError("Image upload failed");
    }
  };

  const publish = async (status) => {
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }
    try {
      setError("");
      const { data } = await apiClient.post("/posts", {
        title,
        summary,
        content,
        coverImage,
        status,
        metaTitle,
        metaDescription,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      navigate(status === "published" ? `/article/${data.slug || data._id}` : "/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save post");
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          Draft Editor
        </span>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => publish("draft")}
            className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => publish("published")}
            className="px-5 py-2 rounded-full text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white shadow-sm transition"
          >
            Publish Now
          </button>
        </div>
      </div>

      {error && <p className="mb-4 text-sm font-medium text-rose-500">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-5">
          <input
            type="text"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="Cover image URL (or upload below)"
            className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-brand-600"
          />
          <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs text-slate-500" />
          {coverImage && <img src={coverImage} alt="Preview" className="w-full max-h-56 object-cover rounded-xl" />}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article title..."
            className="w-full text-3xl sm:text-4xl font-extrabold bg-transparent outline-none placeholder-slate-300 dark:placeholder-slate-700"
          />
          <input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short summary..."
            className="w-full text-sm bg-transparent outline-none border-b border-slate-100 dark:border-slate-800 pb-3"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your practical guide, tutorial, or review here..."
            rows={14}
            className="w-full bg-transparent text-base leading-relaxed outline-none resize-none placeholder-slate-400"
          />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Publishing & SEO</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">URL Slug Preview</label>
              <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-brand-600 dark:text-blue-400 truncate">
                techink.dev/blog/{slugPreview}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Tags (comma separated)</label>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                <label>SEO Meta Title</label>
                <span>{metaTitle.length}/70</span>
              </div>
              <input
                value={metaTitle}
                maxLength={70}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Clean title for Google search"
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                <label>SEO Meta Description</label>
                <span>{metaDescription.length}/160</span>
              </div>
              <textarea
                rows={3}
                maxLength={160}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Concise summary shown in search results..."
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-brand-600 resize-none"
              />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
