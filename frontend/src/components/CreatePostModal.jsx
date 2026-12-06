import { useEffect, useId, useRef, useState } from "react";
import { createPost } from "../api";

const EMPTY_FORM = { author: "", title: "", content: "" };

export default function CreatePostModal({ onClose, onCreated }) {
  const titleId = useId();
  const authorRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    authorRef.current?.focus();
    document.body.classList.add("modal-open");

    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const post = await createPost(form);
      onCreated(post);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={submitting ? undefined : onClose}
      >
        <div
          className="modal-dialog"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id={titleId}>
                New Post
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
                disabled={submitting}
              />
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error ? (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                ) : null}
                <div className="mb-3">
                  <label className="form-label" htmlFor="post-author">
                    Author
                  </label>
                  <input
                    ref={authorRef}
                    className="form-control"
                    id="post-author"
                    name="author"
                    value={form.author}
                    onChange={updateField}
                    minLength={1}
                    maxLength={50}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="post-title">
                    Title
                  </label>
                  <input
                    className="form-control"
                    id="post-title"
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    minLength={1}
                    maxLength={100}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="post-content">
                    Content
                  </label>
                  <textarea
                    className="form-control"
                    id="post-content"
                    name="content"
                    rows={5}
                    value={form.content}
                    onChange={updateField}
                    minLength={1}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={onClose}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Posting..." : "Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
