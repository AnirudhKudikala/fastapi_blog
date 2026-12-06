import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPost } from "../api";
import PostCard from "../components/PostCard";
import useDocumentTitle from "../useDocumentTitle";
import ErrorPage from "./ErrorPage";

export default function PostPage() {
  const { postId } = useParams();
  const [result, setResult] = useState(null);
  const current = result?.postId === postId ? result : null;
  const status = current?.status ?? "loading";
  const post = current?.status === "ready" ? current.post : null;
  const error = current?.status === "error" ? current.error : null;

  useDocumentTitle(
    status === "error"
      ? String(error.statusCode)
      : post
        ? post.title.slice(0, 50)
        : "Post",
  );

  useEffect(() => {
    let ignore = false;

    getPost(postId)
      .then((data) => {
        if (!ignore) {
          setResult({ postId, status: "ready", post: data });
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setResult({
            postId,
            status: "error",
            error: {
              statusCode: requestError.status || 500,
              message: requestError.message,
            },
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [postId]);

  if (status === "loading") {
    return <p className="text-body-secondary">Loading post...</p>;
  }

  if (status === "error") {
    return (
      <ErrorPage statusCode={error.statusCode} message={error.message} />
    );
  }

  return <PostCard post={post} linked={false} />;
}
