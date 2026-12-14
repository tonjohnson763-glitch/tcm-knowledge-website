"use client";

// Anonymous browser account id for the credits skeleton. Stored in
// localStorage; will be replaced by a real login account id later.
export function getAccountId(): string {
  try {
    let id = localStorage.getItem("herbmind-account-id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("herbmind-account-id", id);
    }
    return id;
  } catch {
    return "anonymous-browser";
  }
}
