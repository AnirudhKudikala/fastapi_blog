import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ErrorPage from "./pages/ErrorPage";
import HomePage from "./pages/HomePage";
import PostPage from "./pages/PostPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="posts/:postId" element={<PostPage />} />
          <Route
            path="*"
            element={
              <ErrorPage statusCode={404} message="Page not found." />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
