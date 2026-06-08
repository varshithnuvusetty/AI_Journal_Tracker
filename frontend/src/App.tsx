import { useEffect, useState } from "react";

import {
  clearToken,
  createEntry,
  currentInsight,
  deleteEntry,
  getToken,
  listEntries,
  login,
  register,
  setToken,
  type Entry
} from "./api/client";
import JournalPage from "./pages/JournalPage";
import LoginPage from "./pages/LoginPage";

type Insight = {
  gist: string;
  overall_sentiment: string;
  themes: string[];
  cached: boolean;
};

export default function App() {
  const [token, setTokenState] = useState<string | null>(getToken());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [insight, setInsight] = useState<Insight | null>(null);

  async function refreshEntries() {
    const data = await listEntries();
    setEntries(data);
  }

  async function refreshInsight() {
    const data = await currentInsight();
    setInsight(data);
  }

  useEffect(() => {
    if (!token) return;
    void refreshEntries();
  }, [token]);

  if (!token) {
    return (
      <LoginPage
        onRegister={async (username, password) => {
          await register(username, password);
        }}
        onLogin={async (username, password) => {
          const tokenResp = await login(username, password);
          setToken(tokenResp.access_token);
          setTokenState(tokenResp.access_token);
        }}
      />
    );
  }

  return (
    <JournalPage
      entries={entries}
      insight={insight}
      onCreateEntry={async (title, content) => {
        await createEntry(title, content);
        await refreshEntries();
      }}
      onDeleteEntry={async (id) => {
        await deleteEntry(id);
        await refreshEntries();
      }}
      onRefreshInsight={refreshInsight}
      onLogout={() => {
        clearToken();
        setTokenState(null);
        setEntries([]);
        setInsight(null);
      }}
    />
  );
}
