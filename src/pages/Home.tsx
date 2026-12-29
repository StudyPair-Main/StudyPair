import { useState, type SubmitEvent } from "react";
import {
    Search,
    Plus,
    Clock,
    Users,
    BookOpen,
    ThumbsUp,
    MessageSquare,
    X,
    Trophy,
    ArrowUpRight,
    LogOut,
    Sparkles,
} from "lucide-react";

type RequestStatus = "open" | "matched";

interface Topic {
    id: string;
    course: string;
    name: string;
}

interface StudyRequest {
    id: string;
    user_name: string;
    department: string;
    topic_id: string;
    course: string;
    topic_name: string;
    note: string;
    start_time: string;
    duration_minutes: number;
    max_members: number;
    current_members: number;
    status: RequestStatus;
}

// Mock data matching your simplified tables (swap with FastAPI /topics & /study-requests)
const MOCK_TOPICS: Topic[] = [
    { id: "t1", course: "MTH 201", name: "Discrete Math" },
    { id: "t2", course: "CSC 204", name: "SQL & Databases" },
    { id: "t3", course: "CSC 202", name: "Data Structures" },
    { id: "t4", course: "MTH 202", name: "Linear Algebra" },
    { id: "t5", course: "SEN 201", name: "Software Requirements" },
];

const INITIAL_REQUESTS: StudyRequest[] = [
    {
        id: "r1",
        user_name: "Tunde O.",
        department: "Software Eng",
        topic_id: "t1",
        course: "MTH 201",
        topic_name: "Discrete Math",
        note: "Reviewing graph theory & recurrence relations for tomorrow's quiz.",
        start_time: "Today, 4:00 PM",
        duration_minutes: 45,
        max_members: 2,
        current_members: 1,
        status: "open",
    },
    {
        id: "r2",
        user_name: "Adaeze K.",
        department: "Computer Sci",
        topic_id: "t2",
        course: "CSC 204",
        topic_name: "SQL & Databases",
        note: "Practicing joins, subqueries, and foreign key constraints. Let's crush it!",
        start_time: "Today, 5:30 PM",
        duration_minutes: 60,
        max_members: 3,
        current_members: 1,
        status: "open",
    },
    {
        id: "r3",
        user_name: "Chidi M.",
        department: "Info Tech",
        topic_id: "t3",
        course: "CSC 202",
        topic_name: "Data Structures",
        note: "Walking through linked lists, stacks, and binary tree traversals.",
        start_time: "Tomorrow, 10:00 AM",
        duration_minutes: 90,
        max_members: 4,
        current_members: 2,
        status: "open",
    },
    {
        id: "r4",
        user_name: "Zainab B.",
        department: "Software Eng",
        topic_id: "t4",
        course: "MTH 202",
        topic_name: "Linear Algebra",
        note: "Solving eigenvalues and matrix transformation practice sets.",
        start_time: "Today, 7:00 PM",
        duration_minutes: 60,
        max_members: 2,
        current_members: 2,
        status: "matched",
    },
];

export default function Home() {
    const [requests, setRequests] = useState<StudyRequest[]>(INITIAL_REQUESTS);
    const [search, setSearch] = useState("");
    const [selectedTopic, setSelectedTopic] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<"all" | RequestStatus>("open");
    const [showProfileBanner, setShowProfileBanner] = useState(true);

    // Post Request modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTopicId, setNewTopicId] = useState(MOCK_TOPICS[0].id);
    const [newStartTime, setNewStartTime] = useState("");
    const [newDuration, setNewDuration] = useState(60);
    const [newMaxMembers, setNewMaxMembers] = useState(2);
    const [newNote, setNewNote] = useState("");

    // Track pods the current user joined/created
    const [myPods, setMyPods] = useState<StudyRequest[]>([INITIAL_REQUESTS[3]]);

    const filteredRequests = requests.filter((req) => {
        const matchesSearch =
            req.user_name.toLowerCase().includes(search.toLowerCase()) ||
            req.topic_name.toLowerCase().includes(search.toLowerCase()) ||
            req.course.toLowerCase().includes(search.toLowerCase()) ||
            req.note.toLowerCase().includes(search.toLowerCase());

        const matchesTopic = selectedTopic === "all" || req.topic_id === selectedTopic;
        const matchesStatus = statusFilter === "all" || req.status === statusFilter;

        return matchesSearch && matchesTopic && matchesStatus;
    });

    const handleAcceptPair = (req: StudyRequest) => {
        const updatedCount = Math.min(req.current_members + 1, req.max_members);
        const updatedStatus: RequestStatus =
            updatedCount >= req.max_members ? "matched" : "open";

        const updatedReq: StudyRequest = {
            ...req,
            current_members: updatedCount,
            status: updatedStatus,
        };

        setRequests((prev) => prev.map((r) => (r.id === req.id ? updatedReq : r)));
        setMyPods((prev) =>
            prev.some((p) => p.id === req.id) ? prev : [updatedReq, ...prev]
        );
    };

    const handleCreateRequest = (e: SubmitEvent) => {
        e.preventDefault();
        const topic = MOCK_TOPICS.find((t) => t.id === newTopicId) || MOCK_TOPICS[0];

        const created: StudyRequest = {
            id: `r-${Date.now()}`,
            user_name: "You",
            department: "Software Eng",
            topic_id: topic.id,
            course: topic.course,
            topic_name: topic.name,
            note: newNote.trim() || `Studying ${topic.name} together.`,
            start_time: newStartTime
                ? new Date(newStartTime).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                })
                : "Today, Soon",
            duration_minutes: newDuration,
            max_members: newMaxMembers,
            current_members: 1,
            status: "open",
        };

        setRequests((prev) => [created, ...prev]);
        setMyPods((prev) => [created, ...prev]);
        setNewNote("");
        setNewStartTime("");
        setNewDuration(60);
        setNewMaxMembers(2);
        setIsModalOpen(false);
        setStatusFilter("open");
    };

    return (
        <div className="min-h-screen bg-canvas flex flex-col">
            {/* Top Bar */}
            <header className="w-full border-b-[3px] border-ink bg-canvas sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
                    <a href="/" className="flex items-center gap-2 shrink-0">
                        <img
                            src="/studypair.png"
                            alt="StudyPair logo"
                            className="w-9 h-9 shrink-0"
                        />
                        <span className="text-xl font-black tracking-tight">StudyPair.</span>
                    </a>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="nb-btn bg-[var(--color-accent-yellow)] px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                            <Plus size={16} className="shrink-0" />
                            Post Request
                        </button>
                        <a
                            href="/"
                            aria-label="Log out"
                            className="nb-btn bg-surface p-2 text-neutral-800"
                        >
                            <LogOut size={16} className="shrink-0" />
                        </a>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1">
                {/* Optional Profile-Completion Nudge (replaces separate /onboarding) */}
                {showProfileBanner && (
                    <div className="mb-6 nb-card bg-[var(--color-accent-mint)] p-4 flex flex-wrap items-center justify-between gap-3 shadow-[4px_4px_0_#141412]">
                        <div className="flex items-center gap-2.5 text-sm font-bold">
                            <Sparkles size={18} className="shrink-0" />
                            <span>
                Add your department & short bio so peers know what you&apos;re
                studying this semester.
              </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <a
                                href="/profile"
                                className="nb-btn bg-surface px-3 py-1.5 text-xs whitespace-nowrap"
                            >
                                Finish Profile
                            </a>
                            <button
                                type="button"
                                onClick={() => setShowProfileBanner(false)}
                                aria-label="Dismiss banner"
                                className="p-1 hover:opacity-70"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Heading */}
                <div className="mb-6">
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex flex-wrap items-center gap-2">
                        Open Study
                        <span className="inline-block -rotate-1 border-[2.5px] border-ink bg-[var(--color-accent-yellow)] px-2.5 py-0.5 rounded-lg shadow-[3px_3px_0_#141412]">
              Rooms.
            </span>
                    </h1>
                    <p className="text-sm font-medium text-neutral-600 mt-1.5">
                        Match by topic and time, pair up, and jump straight into your pod.
                    </p>
                </div>

                {/* Layout Grid: Feed (Left) + Side Strip (Right) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                    {/* Left Column: Filters + Request Cards */}
                    <div className="lg:col-span-8 flex flex-col gap-5">
                        {/* Search & Filters */}
                        <div className="nb-card bg-surface p-4 shadow-[4px_4px_0_#141412] flex flex-col gap-3">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <Search
                                        size={18}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none"
                                    />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search course, topic, or peer..."
                                        className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] pl-10 pr-4 py-2 text-sm font-semibold focus:outline-none focus:bg-white"
                                    />
                                </div>

                                <select
                                    value={selectedTopic}
                                    onChange={(e) => setSelectedTopic(e.target.value)}
                                    className="rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-3 py-2 text-sm font-bold focus:outline-none focus:bg-white sm:w-52"
                                >
                                    <option value="all">All Topics</option>
                                    {MOCK_TOPICS.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.course} — {t.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {(["open", "matched", "all"] as const).map((status) => (
                                    <button
                                        key={status}
                                        type="button"
                                        onClick={() => setStatusFilter(status)}
                                        className={`nb-btn px-3 py-1 text-xs font-extrabold capitalize ${
                                            statusFilter === status
                                                ? "bg-[var(--color-accent-yellow)]"
                                                : "bg-[#FBF4DF]"
                                        }`}
                                    >
                                        {status === "all" ? "All Requests" : status}
                                    </button>
                                ))}
                                <span className="ml-auto text-xs font-bold text-neutral-600">
                  {filteredRequests.length} room
                                    {filteredRequests.length === 1 ? "" : "s"}
                </span>
                            </div>
                        </div>

                        {/* Cards Grid */}
                        {filteredRequests.length === 0 ? (
                            <div className="nb-card bg-surface p-10 text-center shadow-[4px_4px_0_#141412]">
                                <BookOpen size={32} className="mx-auto mb-3 text-neutral-500" />
                                <p className="font-black text-lg">No matching rooms right now</p>
                                <p className="text-sm font-medium text-neutral-600 mt-1 mb-5">
                                    Try another filter or post a study request for others to join.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(true)}
                                    className="nb-btn bg-[var(--color-accent-yellow)] px-4 py-2 text-sm inline-flex items-center gap-1.5"
                                >
                                    <Plus size={16} />
                                    Post a Study Request
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {filteredRequests.map((req) => {
                                    const isJoined = myPods.some((p) => p.id === req.id);
                                    const isFull = req.status === "matched";

                                    return (
                                        <article
                                            key={req.id}
                                            className="nb-card bg-surface p-5 shadow-[4px_4px_0_#141412] flex flex-col justify-between gap-4"
                                        >
                                            <div>
                                                {/* Header row */}
                                                <div className="flex items-start justify-between gap-2 mb-3">
                                                    <div className="min-w-0">
                            <span className="inline-block rounded-md border-2 border-ink bg-[#F7F1E1] px-2 py-0.5 text-[11px] font-black uppercase tracking-wide mb-1.5">
                              {req.course}
                            </span>
                                                        <h2 className="text-base font-black leading-snug">
                                                            {req.topic_name}
                                                        </h2>
                                                        <p className="text-xs font-bold text-neutral-600">
                                                            {req.user_name} • {req.department}
                                                        </p>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 rounded-lg border-2 border-ink px-2 py-0.5 text-[11px] font-black uppercase ${
                                                            isFull
                                                                ? "bg-[var(--color-accent-coral)]"
                                                                : "bg-[var(--color-accent-mint)]"
                                                        }`}
                                                    >
                            {req.status}
                          </span>
                                                </div>

                                                <p className="text-sm font-medium text-neutral-800 leading-relaxed mb-4">
                                                    {req.note}
                                                </p>

                                                {/* Meta pills */}
                                                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-neutral-700">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={14} className="shrink-0" />
                              {req.start_time} • {req.duration_minutes}m
                          </span>
                                                    <span className="inline-flex items-center gap-1">
                            <Users size={14} className="shrink-0" />
                                                        {req.current_members}/{req.max_members}
                          </span>
                                                </div>
                                            </div>

                                            {/* Action button */}
                                            {isJoined ? (
                                                <a
                                                    href={`/sessions/${req.id}`}
                                                    className="nb-btn bg-[var(--color-accent-mint)] w-full py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
                                                >
                                                    <MessageSquare size={15} className="shrink-0" />
                                                    Open Room
                                                </a>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={isFull}
                                                    onClick={() => handleAcceptPair(req)}
                                                    className="nb-btn bg-[var(--color-accent-yellow)] w-full py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
                                                >
                                                    <ThumbsUp size={15} className="shrink-0" />
                                                    {isFull ? "Room Full" : "Accept & Pair"}
                                                </button>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Active Pods + Mini Leaderboard */}
                    <aside className="lg:col-span-4 flex flex-col gap-5">
                        {/* My Active Pods */}
                        <div className="nb-card bg-surface p-5 shadow-[4px_4px_0_#141412]">
                            <h2 className="text-sm font-black uppercase tracking-wider mb-3">
                                My Active Pods ({myPods.length})
                            </h2>

                            {myPods.length === 0 ? (
                                <p className="text-xs font-medium text-neutral-600">
                                    Accept an open request or post your own to start a study room.
                                </p>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {myPods.map((pod) => (
                                        <a
                                            key={pod.id}
                                            href={`/sessions/${pod.id}`}
                                            className="rounded-xl border-2 border-ink bg-[#FBF4DF] p-3 hover:bg-[var(--color-accent-yellow)]/40 transition-colors flex items-center justify-between gap-2"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-black truncate">
                                                    {pod.topic_name}
                                                </p>
                                                <p className="text-xs font-bold text-neutral-600 truncate">
                                                    {pod.start_time} • {pod.current_members}/
                                                    {pod.max_members}
                                                </p>
                                            </div>
                                            <ArrowUpRight size={16} className="shrink-0" />
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Mini Leaderboard Peek */}
                        <div className="nb-card bg-[var(--color-accent-yellow)] p-5 shadow-[4px_4px_0_#141412]">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-sm font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                                    <Trophy size={16} className="shrink-0" />
                                    Weekly Leaders
                                </h2>
                                <a
                                    href="/#leaderboard"
                                    className="text-xs font-black underline decoration-2 underline-offset-2"
                                >
                                    Full Board
                                </a>
                            </div>
                            <ol className="flex flex-col gap-2 text-xs font-extrabold">
                                <li className="flex items-center justify-between bg-surface border-2 border-ink rounded-lg px-3 py-2">
                                    <span>1. Tunde O.</span>
                                    <span>1,420 pts</span>
                                </li>
                                <li className="flex items-center justify-between bg-surface border-2 border-ink rounded-lg px-3 py-2">
                                    <span>2. Adaeze K.</span>
                                    <span>1,280 pts</span>
                                </li>
                                <li className="flex items-center justify-between bg-surface border-2 border-ink rounded-lg px-3 py-2">
                                    <span>3. Chidi M.</span>
                                    <span>1,150 pts</span>
                                </li>
                            </ol>
                        </div>
                    </aside>
                </div>
            </main>

            {/* Post Request Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="w-full max-w-md nb-card bg-surface p-6 shadow-[6px_6px_0_#141412]">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-black tracking-tight">
                                Post a Study Request
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                aria-label="Close modal"
                                className="nb-btn bg-[#FBF4DF] p-1.5"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateRequest} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                                    Topic
                                </label>
                                <select
                                    value={newTopicId}
                                    onChange={(e) => setNewTopicId(e.target.value)}
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-3 py-2.5 text-sm font-bold"
                                >
                                    {MOCK_TOPICS.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.course} — {t.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                                        Duration (min)
                                    </label>
                                    <input
                                        type="number"
                                        min={15}
                                        max={240}
                                        step={15}
                                        value={newDuration}
                                        onChange={(e) => setNewDuration(Number(e.target.value))}
                                        className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-3 py-2 text-sm font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                                        Max Members
                                    </label>
                                    <select
                                        value={newMaxMembers}
                                        onChange={(e) => setNewMaxMembers(Number(e.target.value))}
                                        className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-3 py-2 text-sm font-bold"
                                    >
                                        <option value={2}>2 (1-on-1 Pair)</option>
                                        <option value={3}>3 (Small Pod)</option>
                                        <option value={4}>4 (Study Group)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                                    Start Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={newStartTime}
                                    onChange={(e) => setNewStartTime(e.target.value)}
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-3 py-2 text-sm font-bold"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">
                                    What are you covering?
                                </label>
                                <textarea
                                    rows={2}
                                    required
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    placeholder="e.g. Practicing SQL joins and subqueries for Friday's lab."
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-3 py-2 text-sm font-semibold resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="nb-btn bg-[var(--color-accent-yellow)] w-full py-3 text-sm mt-1"
                            >
                                Publish Room
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}