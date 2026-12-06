function getErrorMessage(error) {
  if (typeof error?.detail === "string") {
    return error.detail;
  }
  if (Array.isArray(error?.detail)) {
    return error.detail.map((item) => item.msg).join(". ");
  }
  return "An error occurred. Please try again.";
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    const error = new Error(
      "Network error. Please check your connection and try again.",
    );
    error.status = 0;
    throw error;
  }

  if (response.ok) {
    if (response.status === 204) {
      return null;
    }
    return response.json();
  }

  let message = "An error occurred. Please try again.";
  try {
    message = getErrorMessage(await response.json());
  } catch {
    message = response.statusText || message;
  }

  const error = new Error(message);
  error.status = response.status;
  throw error;
}

export function getPosts() {
  return request("/api/posts");
}

export function getPost(postId) {
  return request(`/api/posts/${postId}`);
}

export function createPost(post) {
  return request("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(post),
  });
}
