import { FormEvent, useState } from "react";

type Props = {
  onSubmit: (title: string, content: string) => Promise<void>;
};

export default function EntryForm({ onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSubmit(title, content);
    setTitle("");
    setContent("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl bg-white/90 p-5 shadow-lg ring-1 ring-slate-200/70 backdrop-blur"
    >
      <h2 className="text-lg font-semibold text-slate-800">New Entry</h2>
      <input
        className="w-full rounded-lg border border-slate-200 p-2 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        required
      />
      <textarea
        className="w-full rounded-lg border border-slate-200 p-2 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What happened today?"
        rows={4}
        required
      />
      <button
        className="rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2 font-medium text-white shadow-md transition hover:shadow-lg active:scale-95"
        type="submit"
      >
        Save
      </button>
    </form>
  );
}
