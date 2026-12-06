import { Link } from "react-router-dom";

const DEFAULT_AVATAR = "/profile_pics/default.jpg";

export default function PostCard({ post, linked = true }) {
  return (
    <article className="content-section py-3 px-4 mb-4">
      <div className="d-flex align-items-start gap-4">
        <img
          className="rounded-circle article-img flex-shrink-0"
          src={DEFAULT_AVATAR}
          alt={`${post.author}'s profile picture`}
          width="64"
          height="64"
          loading="lazy"
        />
        <div className="flex-grow-1">
          <div className="article-metadata mb-2">
            <span className="me-2 fw-semibold">{post.author}</span>
            <small className="text-body-secondary">{post.date_posted}</small>
          </div>
          {linked ? (
            <h2>
              <Link className="article-title" to={`/posts/${post.id}`}>
                {post.title}
              </Link>
            </h2>
          ) : (
            <h2 className="article-title">{post.title}</h2>
          )}
          <p className="article-content">{post.content}</p>
        </div>
      </div>
    </article>
  );
}
