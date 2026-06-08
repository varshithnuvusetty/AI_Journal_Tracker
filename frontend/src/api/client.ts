const TOKEN_KEY = "journal_token";

export type Entry = {
  id: number;
  title: string;
  content: string;
  mood?: string | null;
  created_at: string;
  updated_at: string;
};

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");

  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(path, { ...options, headers });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }
  if (response.status === 204) return null as T;
  return (await response.json()) as T;
}

export async function register(username: string, password: string) {
  return request("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
}

export async function login(username: string, password: string) {
  const body = new URLSearchParams({ username, password });
  return request<{ access_token: string; token_type: string }>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
}

export async function listEntries() {
  return request<Entry[]>("/entries/");
}

export async function createEntry(title: string, content: string) {
  return request<Entry>("/entries/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content })
  });
}

export async function updateEntry(id: number, title: string, content: string) {
  return request<Entry>(`/entries/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content })
  });
}

export async function deleteEntry(id: number) {
  return request<void>(`/entries/${id}`, { method: "DELETE" });
}

export async function currentInsight() {
  return request<{
    gist: string;
    overall_sentiment: string;
    themes: string[];
    cached: boolean;
  }>("/insights/weekly/current");
}
