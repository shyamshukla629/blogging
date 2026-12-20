import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";
import HomeFeed from "./pages/HomeFeed";
import ArticlePage from "./pages/ArticlePage";
import PostEditor from "./pages/PostEditor";
import UserProfile from "./pages/UserProfile";
import AuthPage from "./pages/AuthPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function AppRouter() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Navbar />
        <main className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<HomeFeed />} />
            <Route path="/article/:id" element={<ArticlePage />} />
            <Route path="/editor" element={<PostEditor />} />
            <Route path="/profile/:id" element={<UserProfile />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
