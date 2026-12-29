import { useState, useRef, useEffect, type SubmitEvent } from "react";
import {
  ArrowLeft,
  Send,
  Users,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Trophy,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";

interface Message {
  id: string;
  sender: string;
  isMe: boolean;
  text: string;
  time: string;
}

interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

const MEMBERS = [
  { id: "m1", name: "You", dept: "Software Eng", online: true },
  { id: "m2", name: "Tunde O.", dept: "Software Eng", online: true },
];

const getTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function SessionRoom() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "Tunde O.",
      isMe: false,
      text: "Hey! Ready to tackle graph theory and recurrence relations?",
      time: "4:01 PM",
    },
    {
      id: "2",
      sender: "You",
      isMe: true,
      text: "Yes! Let's knock out 3 practice problems first.",
      time: "4:02 PM",
    },
  ]);
  const [input, setInput] = useState("");
  const [completed, setCompleted] = useState(false);


  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: "c1", text: "Review BFS vs DFS notes", done: true },
    { id: "c2", text: "Solve 3 recurrence relation problems", done: false },
    { id: "c3", text: "Quiz each other for 10 minutes", done: false },
  ]);
  const [newTask, setNewTask] = useState("");

  // Simple 45-min countdown timer
  const DEFAULT_SECONDS = 45 * 60;
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS);
  const [running, setRunning] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [running, secondsLeft]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const handleSend = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, sender: "You", isMe: true, text: trimmed, time: getTime() },
    ]);
    setInput("");
  };

  const handleAddTask = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;
    setChecklist((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, text: trimmed, done: false },
    ]);
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b-[3px] border-ink bg-canvas sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/home"
              className="nb-btn bg-surface px-3 py-1.5 text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </a>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded-md border-2 border-ink bg-[var(--color-accent-yellow)] px-2 py-0.5 text-[10px] font-black uppercase">
                  MTH 201
                </span>
                <h1 className="text-sm sm:text-lg font-black truncate">
                  Discrete Math Pod
                </h1>
              </div>
            </div>
          </div>

<button
            type="button"
            disabled={completed}
            onClick={() => setCompleted(true)}
            className={`nb-btn px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 ${
              completed ? "bg-[var(--color-accent-mint)]" : "bg-[var(--color-accent-yellow)]"
            }`}
          >
            <Trophy size={16} className="shrink-0" />
            {completed ? "Completed (+50 pts)" : "Mark Complete"}
          </button>
        </div>
      </header>

      {/* Main Split Layout */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Chat */}
        <section className="lg:col-span-8 nb-card bg-surface shadow-[5px_5px_0_#141412] flex flex-col h-[76vh] min-h-[520px] overflow-hidden">
          <div className="border-b-[2.5px] border-ink bg-[#F7F1E1] px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider">
              Pod Chat
            </span>
            <span className="text-xs font-bold text-neutral-600 inline-flex items-center gap-1.5">
              <Users size={14} />
              {MEMBERS.length}/2 online
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[82%] ${
                  msg.isMe ? "self-end items-end" : "self-start items-start"
                }`}
              >
                <div
                  className={`rounded-2xl border-[2.5px] border-ink px-4 py-2.5 text-sm font-semibold leading-relaxed shadow-[3px_3px_0_#141412] ${
                    msg.isMe ? "bg-[var(--color-accent-yellow)]" : "bg-[#FBF4DF]"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[11px] font-bold text-neutral-500 mt-1 px-1">
                  {msg.sender} • {msg.time}
                </span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="border-t-[2.5px] border-ink bg-canvas p-3 sm:p-4 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message your study partner..."
              className="flex-1 rounded-xl border-[2.5px] border-ink bg-surface px-4 py-2.5 text-sm font-semibold focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="nb-btn bg-[var(--color-accent-yellow)] px-4 py-2.5 text-sm inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              <Send size={16} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>

        {/* Right: Timer, Members, Shared Checklist */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          {/* Session Timer */}
          <div className="nb-card bg-[var(--color-accent-yellow)] p-5 shadow-[4px_4px_0_#141412]">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                <Clock size={15} />
                Focus Timer
              </h2>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(DEFAULT_SECONDS);
                  }}
                aria-label="Reset timer"
                className="p-1 hover:opacity-70"
              >
                <RotateCcw size={15} />
              </button>
            </div>
            <p className="text-4xl font-black tracking-tight tabular-nums mb-4">
              {mins}:{secs}
            </p>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="nb-btn bg-surface w-full py-2 text-xs font-black inline-flex items-center justify-center gap-1.5"
            >
              {running ? <Pause size={15} /> : <Play size={15} />}
              {running ? "Pause" : "Start Timer"}
            </button>
          </div>

          {/* Pod Members */}
          <div className="nb-card bg-surface p-5 shadow-[4px_4px_0_#141412]">
            <h2 className="text-xs font-black uppercase tracking-wider mb-3">
              In This Room
            </h2>
            <ul className="flex flex-col gap-2">
              {MEMBERS.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border-2 border-ink bg-[#FBF4DF] px-3 py-2 text-xs font-bold"
                >
                  <div>
                    <p className="font-black">{m.name}</p>
                    <p className="text-neutral-600">{m.dept}</p>
                  </div>
                  <span className="inline-block w-2.5 h-2.5 rounded-full border border-ink bg-[var(--color-accent-mint)]" />
                </li>
              ))}
            </ul>
          </div>

          {/* Shared Checklist */}
          <div className="nb-card bg-[var(--color-accent-mint)] p-5 shadow-[4px_4px_0_#141412]">
            <h2 className="text-xs font-black uppercase tracking-wider mb-1">
              Shared Checklist
            </h2>
            <p className="text-xs font-bold text-neutral-800 mb-3">
              {checklist.filter((c) => c.done).length}/{checklist.length} done
            </p>

            <ul className="flex flex-col gap-2 mb-3">
              {checklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleTask(item.id)}
                    className="w-full text-left flex items-center gap-2.5 rounded-xl border-2 border-ink bg-surface px-3 py-2 text-xs font-bold hover:bg-[#FBF4DF] transition-colors"
                  >
                    {item.done ? (
                      <CheckCircle2 size={16} className="shrink-0" />
                    ) : (
                      <Circle size={16} className="shrink-0" />
                    )}
                    <span className={item.done ? "line-through text-neutral-500" : ""}>
                      {item.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add shared goal..."
                className="flex-1 min-w-0 rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-xs font-semibold focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Add goal"
                className="nb-btn bg-[var(--color-accent-yellow)] p-2 shrink-0"
              >
                <Plus size={14} />
              </button>
            </form>
          </div>
        </aside>
      </main>
    </div>
  );
}