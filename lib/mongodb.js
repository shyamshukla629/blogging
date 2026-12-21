import { MongoClient } from "mongodb";

let usersPromise;

export function getUsersCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!usersPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    usersPromise = client
      .connect()
      .then(async (connectedClient) => {
        const database = connectedClient.db(process.env.MONGODB_DB || "blogging");
        const users = database.collection("users");
        await users.createIndex({ email: 1 }, { unique: true });
        return users;
      })
      .catch((error) => {
        usersPromise = undefined;
        throw error;
      });
  }

  return usersPromise;
}
