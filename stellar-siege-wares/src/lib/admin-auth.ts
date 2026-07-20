const KEY = "stellaware_admin_session_v1";
const USER = "stella";
const PASS = "stella212";

export function adminLogin(username: string, password: string): boolean {
  if (username === USER && password === PASS) {
    sessionStorage.setItem(KEY, "1");
    return true;
  }
  return false;
}

export function adminLogout() {
  sessionStorage.removeItem(KEY);
}

export function isAdmin(): boolean {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
