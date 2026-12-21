export function readStoredUser(storage = window.localStorage) {
  const serializedUser = storage.getItem("user");
  if (!serializedUser) {
    return null;
  }

  let user;
  try {
    user = JSON.parse(serializedUser);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    storage.removeItem("user");
    storage.removeItem("token");
    return null;
  }

  if (
    !user ||
    typeof user !== "object" ||
    Array.isArray(user) ||
    typeof user._id !== "string" ||
    typeof user.name !== "string"
  ) {
    storage.removeItem("user");
    storage.removeItem("token");
    return null;
  }

  return user;
}
