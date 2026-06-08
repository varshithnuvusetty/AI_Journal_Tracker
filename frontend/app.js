(() => {
  const API_BASE = ""; // same origin (frontend is served by FastAPI)
  const TOKEN_KEY = "journal_token";
  const USER_KEY = "journal_username";

  const $ = (sel) => document.querySelector(sel);

  const authView = $("#auth-view");
  const appView = $("#app-view");
  const userArea = $("#user-area");
  const usernameLabel = $("#username-label");

  const loginForm = $("#login-form");
  const registerForm = $("#register-form");
  const authError = $("#auth-error");

  const entryForm = $("#entry-form");
  const entryError = $("#entry-error");
  const entriesList = $("#entries-list");
  const emptyMsg = $("#empty-msg");

  const editModal = $("#edit-modal");
  const editForm = $("#edit-form");
  const editError = $("#edit-error");

  const insightCurrentBtn = $("#insight-current-btn");
  const insightLastBtn = $("#insight-last-btn");
  const insightResult = $("#insight-result");
  const insightError = $("#insight-error");

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setSession(token, username) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, username);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async function api(path, { method = "GET", body, form, auth = true } = {}) {
    const headers = {};
    let payload;

    if (form) {
      payload = new URLSearchParams(form).toString();
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    } else if (body !== undefined) {
      payload = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }

    if (auth) {
      const token = getToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(API_BASE + path, { method, headers, body: payload });

    if (res.status === 401 && auth) {
      clearSession();
      showAuth();
      throw new Error("Session expired. Please log in again.");
    }

    if (res.status === 204) return null;

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
      const detail = data && data.detail ? data.detail : `Request failed (${res.status})`;
      throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
    }

    return data;
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  function moodSlug(mood) {
    return String(mood || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  // Toggle a spinner state on async buttons without losing their label.
  function setBusy(btn, busy, busyLabel) {
    if (!btn) return;
    if (busy) {
      if (btn.dataset.label === undefined) btn.dataset.label = btn.textContent;
      btn.textContent = busyLabel || "Working...";
      btn.disabled = true;
      btn.classList.add("is-loading");
    } else {
      if (btn.dataset.label !== undefined) {
        btn.textContent = btn.dataset.label;
        delete btn.dataset.label;
      }
      btn.disabled = false;
      btn.classList.remove("is-loading");
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function showAuth() {
    authView.classList.remove("hidden");
    appView.classList.add("hidden");
    userArea.classList.add("hidden");
    authError.textContent = "";
    if (insightResult) {
      insightResult.classList.add("hidden");
      insightResult.innerHTML = "";
    }
    if (insightError) insightError.textContent = "";
  }

  function showApp() {
    authView.classList.add("hidden");
    appView.classList.remove("hidden");
    userArea.classList.remove("hidden");
    usernameLabel.textContent = localStorage.getItem(USER_KEY) || "";
    loadEntries();
  }

  // Tab switching
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const which = tab.dataset.tab;
      loginForm.classList.toggle("hidden", which !== "login");
      registerForm.classList.toggle("hidden", which !== "register");
      authError.textContent = "";
    });
  });

  // Login
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    authError.textContent = "";
    const fd = new FormData(loginForm);
    const username = fd.get("username");
    const password = fd.get("password");
    try {
      const data = await api("/auth/login", {
        method: "POST",
        form: { username, password },
        auth: false,
      });
      setSession(data.access_token, username);
      loginForm.reset();
      showApp();
    } catch (err) {
      authError.textContent = err.message;
    }
  });

  // Register
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    authError.textContent = "";
    const fd = new FormData(registerForm);
    const username = fd.get("username");
    const password = fd.get("password");
    try {
      await api("/auth/register", {
        method: "POST",
        body: { username, password },
        auth: false,
      });
      // Auto-login after register
      const data = await api("/auth/login", {
        method: "POST",
        form: { username, password },
        auth: false,
      });
      setSession(data.access_token, username);
      registerForm.reset();
      showApp();
    } catch (err) {
      authError.textContent = err.message;
    }
  });

  // Logout
  $("#logout-btn").addEventListener("click", () => {
    clearSession();
    showAuth();
  });

  // Create entry. Mood is intentionally NOT sent - the server classifies it
  // from the entry content using the LLM, so the client can't override it.
  entryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    entryError.textContent = "";
    const fd = new FormData(entryForm);
    const body = {
      title: fd.get("title"),
      content: fd.get("content"),
    };

    const submitBtn = entryForm.querySelector('button[type="submit"]');
    setBusy(submitBtn, true, "Saving...");
    try {
      await api("/entries/", { method: "POST", body });
      entryForm.reset();
      loadEntries();
    } catch (err) {
      entryError.textContent = err.message;
    } finally {
      setBusy(submitBtn, false);
    }
  });

  // Refresh
  $("#refresh-btn").addEventListener("click", loadEntries);

  // Load entries
  async function loadEntries() {
    entriesList.innerHTML = "";
    try {
      const entries = await api("/entries/?limit=200");
      if (!entries || entries.length === 0) {
        emptyMsg.classList.remove("hidden");
        return;
      }
      emptyMsg.classList.add("hidden");
      for (const entry of entries) {
        entriesList.appendChild(renderEntry(entry));
      }
    } catch (err) {
      entryError.textContent = err.message;
    }
  }

  function renderEntry(entry) {
    const li = document.createElement("li");
    li.className = "entry";
    const slug = moodSlug(entry.mood);
    const moodPill = entry.mood
      ? `<span class="entry-mood mood-${slug}">${escapeHtml(entry.mood)}</span>`
      : "";
    li.innerHTML = `
      <div class="entry-header">
        <h3 class="entry-title">${escapeHtml(entry.title)}</h3>
        <span class="entry-meta">${formatDate(entry.created_at)}</span>
      </div>
      ${moodPill}
      <p class="entry-content">${escapeHtml(entry.content)}</p>
      <div class="entry-actions">
        <button class="btn btn-link" data-action="edit">Edit</button>
        <button class="btn btn-danger" data-action="delete">Delete</button>
      </div>
    `;

    li.querySelector('[data-action="edit"]').addEventListener("click", () => openEdit(entry));
    li.querySelector('[data-action="delete"]').addEventListener("click", () => deleteEntry(entry.id));
    return li;
  }

  // Edit
  function openEdit(entry) {
    editError.textContent = "";
    editForm.elements["id"].value = entry.id;
    editForm.elements["title"].value = entry.title;
    editForm.elements["content"].value = entry.content;
    editForm.elements["mood"].value = entry.mood || "";
    editModal.classList.remove("hidden");
  }

  function closeEdit() {
    editModal.classList.add("hidden");
  }

  $("#cancel-edit").addEventListener("click", closeEdit);
  editModal.addEventListener("click", (e) => {
    if (e.target === editModal) closeEdit();
  });

  editForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    editError.textContent = "";
    const id = editForm.elements["id"].value;
    const body = {
      title: editForm.elements["title"].value,
      content: editForm.elements["content"].value,
      mood: editForm.elements["mood"].value || null,
    };
    try {
      await api(`/entries/${id}`, { method: "PATCH", body });
      closeEdit();
      loadEntries();
    } catch (err) {
      editError.textContent = err.message;
    }
  });

  // Delete
  async function deleteEntry(id) {
    if (!confirm("Delete this entry?")) return;
    try {
      await api(`/entries/${id}`, { method: "DELETE" });
      loadEntries();
    } catch (err) {
      entryError.textContent = err.message;
    }
  }

  // Weekly insights
  const SENTIMENT_LABELS = {
    very_negative: "Very negative",
    negative: "Negative",
    neutral: "Neutral",
    positive: "Positive",
    very_positive: "Very positive",
  };

  function renderInsight(insight) {
    const sentimentKey = insight.overall_sentiment || "neutral";
    const sentimentLabel = SENTIMENT_LABELS[sentimentKey] || sentimentKey;
    const score = Number(insight.sentiment_score || 0);
    const scorePct = Math.round(((score + 1) / 2) * 100);
    const themes = Array.isArray(insight.themes) ? insight.themes : [];
    const cachedNote = insight.is_current_week
      ? "Live \u2022 just now"
      : insight.cached
      ? `Cached${insight.generated_at ? " \u2022 " + formatDate(insight.generated_at) : ""}`
      : "Freshly generated";

    insightResult.innerHTML = `
      <div class="insight-header">
        <h3>${insight.is_current_week ? "This week" : "Last week"}</h3>
        <span class="entry-meta">${insight.week_start} \u2013 ${insight.week_end}</span>
      </div>
      <div class="insight-meta">
        <span class="sentiment sentiment-${escapeHtml(sentimentKey)}">${escapeHtml(sentimentLabel)}</span>
        <span class="muted">${insight.entry_count} ${insight.entry_count === 1 ? "entry" : "entries"}</span>
        <span class="muted">${escapeHtml(cachedNote)}</span>
      </div>
      <div class="sentiment-bar" title="Sentiment score: ${score.toFixed(2)}">
        <div class="sentiment-bar-fill" style="left: ${scorePct}%"></div>
      </div>
      <p class="insight-gist">${escapeHtml(insight.gist)}</p>
      ${
        themes.length
          ? `<div class="themes">${themes
              .map((t) => `<span class="theme">${escapeHtml(t)}</span>`)
              .join("")}</div>`
          : ""
      }
    `;
    insightResult.classList.remove("hidden");
  }

  async function loadInsight(which) {
    insightError.textContent = "";
    const path = which === "current" ? "/insights/weekly/current" : "/insights/weekly/last";
    const btn = which === "current" ? insightCurrentBtn : insightLastBtn;
    setBusy(btn, true, "Thinking...");
    try {
      const insight = await api(path);
      renderInsight(insight);
    } catch (err) {
      insightResult.classList.add("hidden");
      insightError.textContent = err.message;
    } finally {
      setBusy(btn, false);
    }
  }

  insightCurrentBtn.addEventListener("click", () => loadInsight("current"));
  insightLastBtn.addEventListener("click", () => loadInsight("last"));

  // Init
  if (getToken()) {
    showApp();
  } else {
    showAuth();
  }
})();
