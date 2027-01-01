import { useState, type SubmitEvent, useMemo} from "react";
import {Search,Plus,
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
import {NavLink} from "react-router";
import {AiBuddyNudge} from "../components/AiBuddyNudge.tsx";
import toast from "react-hot-toast";
import axios from "axios";
import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import {createStudyRoom, fetchMyRooms, fetchOpenRooms, fetchTopics, joinStudyRoom, type StudyRequestOut, type TopicOut, createTopic} from "../lib/roomsApi";
import {useNavigate, Link} from "react-router"
import {useMe} from "../lib/useMe.ts";
import {clearToken, getToken} from "../lib/api.ts";


export default function Home() {
    const [topicInput, setTopicInput] = useState("")
    const [newStartTime, setNewStartTime] = useState("");
    const [newDuration, setNewDuration] = useState(60);
    const [newMaxMembers, setNewMaxMembers] = useState(2);
    const [newNote, setNewNote] = useState("");

    const navigate=useNavigate();
    const queryClient = useQueryClient();
    const {data: me} = useMe();
    const hasToken = Boolean(getToken());

    const [search, setSearch] = useState("");
    const [selectedTopic, setSelectedTopic] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<"all" | "open" | "matched">("open");
    const [showProfileBanner, setShowProfileBanner] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);




    const topicsQuery = useQuery({
        queryKey: ["topics", search.trim()],
        queryFn: () => fetchTopics(search.trim() || undefined),
        enabled: hasToken,
        retry: false,
    });

    const openRoomsQuery = useQuery({
        queryKey: ["rooms", "open"],
        queryFn: fetchOpenRooms,
        retry: false,
    });

    const myRoomsQuery = useQuery({
        queryKey: ["rooms", "mine"],
        queryFn: fetchMyRooms,
        enabled: hasToken,
        retry: false,
    });

    const topics: TopicOut[] = topicsQuery.data ?? [];

    const allRooms = useMemo(() => {
        const backendRooms = [
            ...(openRoomsQuery.data ?? []),
            ...(myRoomsQuery.data ?? []),
        ];
        const byId = new Map<string, StudyRequestOut>();
        for (const room of backendRooms) {
            byId.set(room.id, room);
        }
        return Array.from(byId.values());
    }, [openRoomsQuery.data, myRoomsQuery.data]);



    const query = search.trim().toLowerCase();

    const filteredRequests = allRooms.filter((req) => {
        const creatorName = req.members[0]?.fullname ?? "";
        const memberNames = req.members.map((m) => m.fullname).join(" ");

        const matchesSearch =
            !query ||
            creatorName.toLowerCase().includes(query) ||
            memberNames.toLowerCase().includes(query) ||
            req.topic.name.toLowerCase().includes(query) ||
            req.topic.course.toLowerCase().includes(query) ||
            req.note.toLowerCase().includes(query);

        const matchesTopic = selectedTopic === "all" || req.topic_id === selectedTopic;
        const matchesStatus = statusFilter === "all" || req.status === statusFilter;

        return matchesSearch && matchesTopic && matchesStatus;
    });

    const myPods = myRoomsQuery.data ?? [];

    const joinMutation = useMutation({
        mutationFn: (requestId: string) => joinStudyRoom(requestId),
        onSuccess: (room) => {
            queryClient.invalidateQueries({ queryKey: ["rooms", "open"] });
            queryClient.invalidateQueries({ queryKey: ["rooms", "mine"] });
            toast.success(`Joined ${room.topic.name}`);
        },
        onError: (err) => {
            const msg =
                axios.isAxiosError(err) && typeof err.response?.data?.detail === "string"
                    ? err.response.data.detail
                    : "Couldn't join room right now.";
            toast.error(msg);
        },
    });

    const createMutation = useMutation({
        mutationFn: createStudyRoom,
        onSuccess: (room) => {
            queryClient.invalidateQueries({ queryKey: ["rooms", "open"] });
            queryClient.invalidateQueries({ queryKey: ["rooms", "mine"] });
            setIsModalOpen(false);
            setNewNote("");
            setNewStartTime("");
            setStatusFilter("open");
            toast.success(`Published ${room.topic.name} room`);
        },
        onError: (err) => {
            const msg =
                axios.isAxiosError(err) && typeof err.response?.data?.detail === "string"
                    ? err.response.data.detail
                    : "Couldn't publish room while offline.";
            toast.error(msg);
        },
    });

    const handleLogout = () => {
        clearToken();
        queryClient.clear();
        navigate("/login", { replace: true });
    };

const handleCreateRequest = async (e: SubmitEvent) => {
  e.preventDefault();
  const raw = topicInput.trim();
  if (!raw) {
    toast.error("Please select or enter a topic.");
    return;
  }

  const existing = topics.find(
    (t) =>
      `${t.course} — ${t.name}`.toLowerCase() === raw.toLowerCase() ||
      t.name.toLowerCase() === raw.toLowerCase()
  );

  let topicId = existing?.id;

  if (!topicId) {
    const [coursePart, ...rest] = raw.split(/—|-/);
    const course = rest.length > 0 ? coursePart.trim() : "General";
    const name = rest.length > 0 ? rest.join(" - ").trim() : raw;

    try {
      const created = await createTopic({
        course,
        name,
        description: `${course} - ${name}`,
        category: "General",
      });
      topicId = created.id;
      queryClient.invalidateQueries({ queryKey: ["topics"] });
    } catch {
      toast.error("Could not create that custom topic.");
      return;
    }
  }

  const isoStart = newStartTime
    ? new Date(newStartTime).toISOString()
    : new Date(Date.now() + 15 * 60 * 1000).toISOString();

  createMutation.mutate({
    topic_id: topicId,
    start_time: isoStart,
    duration_minutes: newDuration,
    max_members: newMaxMembers,
  });
};

    return (
        <div className="min-h-screen bg-canvas flex flex-col">
          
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
                        <NavLink
                            to="/ai-buddy"
                            className={({ isActive }) =>
                                `group relative flex items-center gap-2.5 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                                isActive
                                ? "bg-[#004347]/70 text-teal-200 ring-1 ring-teal-400/50 shadow-[0_0_16px_rgba(20,184,166,0.2)]"
                                : "text-black/50  hover:text-black ring-1 ring-transparent hover:ring-teal-500 hover:bg-accent-mint"
                            }`
                            }
                        >
  <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A1628] ring-1 ring-teal-400/40">
    <img
        src="/buddy.jpg"
        alt="AI Buddy"
        className="h-5 w-5 rounded-full object-cover transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
    />

      <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0A1628]" />
  </span>
                            <span className="tracking-tight">AI Buddy</span>
                        </NavLink>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="nb-btn bg-[var(--color-accent-yellow)] px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                            <Plus size={16} className="shrink-0" />
                            Post Request
                        </button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Log out"
                            className="nb-btn bg-surface p-2 text-neutral-800 cursor-pointer"
                        >
                            <LogOut size={16} className="shrink-0" />
                        </button>
                    </div>
                </div>
            </header>


            <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1">

                {showProfileBanner && !(me?.department && me?.bio) && (
                    <div className="mb-6 nb-card bg-[var(--color-accent-mint)] p-4 flex flex-wrap items-center justify-between gap-3 shadow-[4px_4px_0_#141412]">
                        <div className="flex items-center gap-2.5 text-sm font-bold">
                            <Sparkles size={18} className="shrink-0" />
                            <span>
                Add your department & short bio so peers know what you&apos;re
                studying this semester.
              </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Link
                                to="/profile"
                                className="nb-btn bg-surface px-3 py-1.5 text-xs whitespace-nowrap"
                            >
                                Finish Profile
                            </Link>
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


                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

                    <div className="lg:col-span-8 flex flex-col gap-5">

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
                                    {topics.map((t) => (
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
                                    const isFull = req.status !== "open" || req.members.length >= req.max_members;

                                    return (
                                        <article
                                            key={req.id}
                                            className="nb-card bg-surface p-5 shadow-[4px_4px_0_#141412] flex flex-col justify-between gap-4"
                                        >
                                            <div>

                                                <div className="flex items-start justify-between gap-2 mb-3">
                                                    <div className="min-w-0">
                           <span className="inline-block rounded-md border-2 border-ink bg-[#F7F1E1] px-2 py-0.5 text-[11px] font-black uppercase tracking-wide mb-1.5">
  {req.topic.course}
</span>
                                                        <h2 className="text-base font-black leading-snug">
                                                            {req.topic.name}
                                                        </h2>
                                                        <p className="text-xs font-bold text-neutral-600">
                                                            {req.members[0]?.fullname ?? "Host"} • {req.members[0]?.department ?? "Student"}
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


                                                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-neutral-700">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={14} className="shrink-0" />
                              {req.start_time} • {req.duration_minutes}m
                          </span>
                                                    <span className="inline-flex items-center gap-1">
                            <Users size={14} className="shrink-0" />
                                                        {req.members.length}/{req.max_members}
                          </span>
                                                </div>
                                            </div>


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
                                                    disabled={isFull || joinMutation.isPending}
                                                    onClick={() => joinMutation.mutate(req.id)}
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


                    <aside className="lg:col-span-4 flex flex-col gap-5">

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
                                                    {pod.topic.name}
                                                </p>
                                                <p className="text-xs font-bold text-neutral-600 truncate">
                                                    {pod.start_time} • {pod.members.length}/
                                                    {pod.max_members}
                                                </p>
                                            </div>
                                            <ArrowUpRight size={16} className="shrink-0" />
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>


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
                               <div>
  <label className="block text-xs font-black uppercase mb-1">
    Topic (pick or type your own)
  </label>
  <input
    type="text"
    list="study-topics-list"
    value={topicInput}
    onChange={(e) => setTopicInput(e.target.value)}
    placeholder="e.g. CSC 201 — Data Structures"
    className="nb-input w-full"
    required
  />
  <datalist id="study-topics-list">
    {topics.map((t) => (
      <option key={t.id} value={`${t.course} — ${t.name}`} />
    ))}
  </datalist>
</div>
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
            <AiBuddyNudge/>
        </div>
    );
}