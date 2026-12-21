export function getPostsFromResponse(data) {
  if (!Array.isArray(data)) {
    throw new TypeError("Posts API response must be an array");
  }

  return data;
}
