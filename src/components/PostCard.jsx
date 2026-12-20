import React from "react";
import { Link } from "react-router-dom";

export default function PostCard({ post }) {
  const authorName = post.author?.name || "Unknown";
  const initials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link to={`/article/${post._id}`} className="block group">
      <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 hover:border-brand-500/50 dark:hover:border-brand-500/50 shadow-sm hover:shadow-md transition-all flex flex-col-reverse sm:flex-row gap-5">
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span className="w-5 h-5 rounded-full bg-brand-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                {initials}
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{authorName}</span>
              <span>·</span>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-blue-400 transition line-clamp-2 mb-1.5">
              {post.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {post.summary || post.content?.slice(0, 140)}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-wrap gap-1.5">
              {(post.tags || []).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  {t}
                </span>
              ))}
            </div>
            <span className="text-xs font-medium text-slate-500 shrink-0">
              ♥ {post.likes?.length || 0}
            </span>
          </div>
        </div>
        {post.coverImage && (
          <div className="sm:w-48 sm:h-36 w-full h-44 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          </div>
        )}
      </article>
    </Link>
  );
}
