import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto text-center py-24 px-4">
      <h1 className="text-5xl font-extrabold text-brand-600 mb-3">404</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-6">The page you are looking for does not exist.</p>
      <Link to="/" className="px-5 py-2.5 rounded-full text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white transition">
        Go Home
      </Link>
    </div>
  );
}
