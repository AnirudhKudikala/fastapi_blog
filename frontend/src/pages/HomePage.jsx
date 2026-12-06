import { useEffect, useState } from "react";
import { getPosts } from "../api";
import PostCard from "../components/PostCard";
import useDocumentTitle from "../useDocumentTitle";
import ErrorPage from "./ErrorPage";

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useDocumentTitle(status === "error" ? "Error" : "Home");

  useEffect(() => {
    let ignore = false;

    getPosts()
      .then((data) => {
        if (!ignore) {
          setPosts(data);
          setStatus("ready");
        }
      })
      .catch((error) => {
        if (!ignore) {
          setMessage(error.message);
          setStatus("error");
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (status === "loading") {
    return <p className="text-body-secondary">Loading posts...</p>;
  }

  if (status === "error") {
    return <ErrorPage statusCode="Error" message={message} />;
  }

  if (posts.length === 0) {
    return <p className="text-body-secondary">No posts yet. Create the first one.</p>;
  }

  return posts.map((post) => <PostCard key={post.id} post={post} />);
}
