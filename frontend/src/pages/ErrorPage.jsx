import useDocumentTitle from "../useDocumentTitle";

export default function ErrorPage({
  statusCode = 404,
  message = "Page not found.",
}) {
  useDocumentTitle(String(statusCode));

  return (
    <article className="content-section py-3 px-4 mb-4">
      <h1>
        <span className="article-title">Oops... {statusCode} Error</span>
      </h1>
      <p className="article-content">{message}</p>
    </article>
  );
}
