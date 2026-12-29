import { useState, useRef, useEffect, type SubmitEvent } from "react";
import { Send, Sparkles, ArrowLeft, BookOpen, RotateCcw } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const TOPICS = [
  "MTH 201 — Discrete Math",
  "CSC 204 — SQL & Databases",
  "CSC 202 — Data Structures",
  "MTH 202 — Linear Algebra",
  "SEN 201 — Software Requirements",
];

const QUICK_PROMPTS = [
  "Explain this topic like I'm a beginner",
  "Give me 3 practice quiz questions",
  "Summarize the key formulas & rules",
  "Show me a worked example step-by-step",
];

const getTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function AiTutor() {
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hey! I'm your StudyPair AI Tutor. Pick a topic above and ask me anything.",
      timestamp: getTime(),
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: trimmed, timestamp: getTime() },
    ]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: `[${selectedTopic}] Demo reply for: "${trimmed}"`,
          timestamp: getTime(),
        },
      ]);
      setLoading(false);
    }, 500);
  };

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content: `Fresh chat for ${selectedTopic}. What are we tackling?`,
        timestamp: getTime(),
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="w-full border-b-[3px] border-ink bg-canvas sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/home"
              className="nb-btn bg-surface px-3 py-1.5 text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </a>
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border-2 border-ink bg-[var(--color-accent-yellow)] shrink-0">
                <Sparkles size={16} />
              </span>
              <h1 className="text-base sm:text-lg font-black truncate">
                AI Self-Study Tutor
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="nb-btn bg-surface px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0"
          >
            <RotateCcw size={14} />
            New Chat
          </button>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto px-4 py-6 flex-1">
        <section className="nb-card bg-surface shadow-[5px_5px_0_#141412] flex flex-col h-[78vh] min-h-[520px] overflow-hidden">
<div className="border-b-[2.5px] border-ink bg-[#F7F1E1] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
              <BookOpen size={15} />
              Focus Topic
            </span>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-xs font-bold focus:outline-none"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${
                    isUser ? "self-end items-end" : "self-start items-start"
                  }`}
                >
                  <div
                    className={`rounded-2xl border-[2.5px] border-ink px-4 py-3 text-sm font-semibold leading-relaxed shadow-[3px_3px_0_#141412] ${
                      isUser ? "bg-[var(--color-accent-yellow)]" : "bg-[#FBF4DF]"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[11px] font-bold text-neutral-500 mt-1 px-1">
                    {isUser ? "You" : "StudyPair AI"} • {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {loading && (
              <div className="self-start rounded-2xl border-[2.5px] border-ink bg-[var(--color-accent-mint)] px-4 py-2.5 text-xs font-black shadow-[3px_3px_0_#141412]">
                Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(prompt)}
                className="rounded-lg border-2 border-ink bg-[#FBF4DF] hover:bg-[var(--color-accent-mint)] px-2.5 py-1 text-xs font-bold transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t-[2.5px] border-ink bg-canvas p-3 sm:p-4 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask anything about ${selectedTopic}...`}
              className="flex-1 rounded-xl border-[2.5px] border-ink bg-surface px-4 py-2.5 text-sm font-semibold focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="nb-btn bgccent-yellow px-4 py-2.5 text-sm inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              <Send size={16} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}