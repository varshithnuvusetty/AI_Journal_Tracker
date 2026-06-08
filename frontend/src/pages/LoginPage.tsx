import { FormEvent, useState } from "react";

type Props = {
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister: (username: string, password: string) => Promise<void>;
};

export default function LoginPage({ onLogin, onRegister }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (mode === "login") {
      await onLogin(username, password);
    } else {
      await onRegister(username, password);
      await onLogin(username, password);
    }
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">FastAPI Journal</h1>
      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl bg-white p-4 shadow">
        <div className="flex gap-2">
          <button
            type="button"
            className={`rounded px-3 py-1 ${mode === "login" ? "bg-blue-600 text-white" : "bg-slate-200"}`}
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={`rounded px-3 py-1 ${mode === "register" ? "bg-blue-600 text-white" : "bg-slate-200"}`}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>
        <input
          aria-label="Username"
          className="w-full rounded border p-2"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          aria-label="Password"
          type="password"
          className="w-full rounded border p-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="w-full rounded bg-blue-600 py-2 text-white" type="submit">
          {mode === "login" ? "Login" : "Register"}
        </button>
      </form>
    </main>
  );
}
