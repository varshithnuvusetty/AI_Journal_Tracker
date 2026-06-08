type Insight = {
  gist: string;
  overall_sentiment: string;
  themes: string[];
  cached: boolean;
};

type Props = {
  insight: Insight | null;
  onRefresh: () => Promise<void>;
};

const SENTIMENT_COLORS: Record<string, string> = {
  positive: "#10b981",
  negative: "#ef4444",
  neutral: "#64748b",
  mixed: "#f59e0b"
};

export default function InsightPanel({ insight, onRefresh }: Props) {
  const sentiment = insight?.overall_sentiment?.toLowerCase() ?? "neutral";
  const sentimentColor = SENTIMENT_COLORS[sentiment] ?? "#64748b";

  return (
    <section className="rounded-2xl bg-white/90 p-5 shadow-lg ring-1 ring-slate-200/70 backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Weekly Insight</h2>
        <button
          className="rounded-xl bg-slate-800 px-3 py-1 text-sm text-white transition hover:bg-slate-900 active:scale-95"
          onClick={onRefresh}
        >
          Refresh
        </button>
      </div>
      {!insight ? (
        <p className="text-sm text-slate-500">No insight loaded yet.</p>
      ) : (
        <div className="space-y-3 text-sm">
          <p className="leading-relaxed text-slate-700">{insight.gist}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: sentimentColor }}
            >
              {insight.overall_sentiment || "neutral"}
            </span>
            {insight.themes.length > 0 ? (
              insight.themes.map((theme) => (
                <span
                  key={theme}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                >
                  {theme}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">No themes</span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            {insight.cached ? "Cached result" : "Freshly generated"}
          </p>
        </div>
      )}
    </section>
  );
}
