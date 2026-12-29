import { Trophy, Flame, ArrowRight } from "lucide-react";

type LeaderboardFilter = "all" | "week" | "courses";

interface LeaderboardEntry {
    id: string;
    full_name: string;
    department: string;
    sessions_count: number;
    points: number;
}

// Mock data matching public UserOut fields (swap with FastAPI /leaderboard fetch)
const MOCK_LEADERBOARD: LeaderboardEntry[] = [
    { id: "1", full_name: "Tunde O.", department: "Software Eng", sessions_count: 14, points: 1420 },
    { id: "2", full_name: "Adaeze K.", department: "Computer Sci", sessions_count: 12, points: 1280 },
    { id: "3", full_name: "Chidi M.", department: "Info Tech", sessions_count: 11, points: 1150 },
    { id: "4", full_name: "Zainab B.", department: "Software Eng", sessions_count: 9, points: 980 },
    { id: "5", full_name: "Emeka R.", department: "Cybersecurity", sessions_count: 8, points: 860 },
    { id: "6", full_name: "Seyi A.", department: "Data Science", sessions_count: 7, points: 790 },
];

export default function Leaderboard({
                                        entries = MOCK_LEADERBOARD,
                                        activeFilter = "week",
                                        onFilterChange,
                                    }: {
    entries?: LeaderboardEntry[];
    activeFilter?: LeaderboardFilter;
    onFilterChange?: (filter: LeaderboardFilter) => void;
}) {
    const podium = entries.slice(0, 3);
    const rest = entries.slice(3, 6);

    // Order visually as 2nd | 1st | 3rd on desktop
    const podiumOrder = [
        { entry: podium[1], rank: 2, bg: "bg-[var(--color-accent-mint)]", offset: "md:mt-6" },
        { entry: podium[0], rank: 1, bg: "bg-[var(--color-accent-yellow)]", offset: "md:mt-0" },
        { entry: podium[2], rank: 3, bg: "bg-[var(--color-accent-coral)]", offset: "md:mt-8" },
    ].filter((item) => Boolean(item.entry));

    const filters: { id: LeaderboardFilter; label: string }[] = [
        { id: "all", label: "All Time" },
        { id: "week", label: "This Week" },
        { id: "courses", label: "By Course" },
    ];

    return (
        <section id="leaderboard" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
            {/* Header + Filter Pills */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider mb-2">
                        Leaderboard
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                        Top Study Pairs This Week
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {filters.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => onFilterChange?.(f.id)}
                            className={`nb-btn px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                                activeFilter === f.id ? "bg-[var(--color-accent-yellow)]" : "bg-surface"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Top 3 Podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-start mb-6">
                {podiumOrder.map(({ entry, rank, bg, offset }) => (
                    <div
                        key={entry.id}
                        className={`nb-card p-5 ${bg} ${offset} shadow-[4px_4px_0_#141412] flex flex-col justify-between gap-4`}
                    >
                        <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-surface px-2.5 py-1 text-xs font-black">
                {rank === 1 && <Trophy size={14} className="shrink-0" />}
                  #{rank}
              </span>
                            <span className="text-xs font-extrabold uppercase tracking-wide">
                {entry.sessions_count} sessions
              </span>
                        </div>

                        <div>
                            <h3 className="text-lg font-black leading-tight">{entry.full_name}</h3>
                            <p className="text-xs font-bold text-neutral-800 mt-0.5">
                                {entry.department}
                            </p>
                        </div>

                        <div className="flex items-center justify-between border-t-2 border-ink pt-3">
                            <span className="text-xs font-bold uppercase">Points</span>
                            <span className="text-xl font-black">{entry.points.toLocaleString()}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Compact Board (Ranks 4–6) */}
            {rest.length > 0 && (
                <div className="nb-card bg-surface overflow-hidden shadow-[4px_4px_0_#141412]">
                    <div className="divide-y-2 divide-ink">
                        {rest.map((entry, idx) => (
                            <div
                                key={entry.id}
                                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 shrink-0 rounded-lg border-2 border-ink bg-[#F7F1E1] flex items-center justify-center text-xs font-black">
                    {idx + 4}
                  </span>
                                    <div className="min-w-0">
                                        <p className="font-extrabold text-sm truncate">{entry.full_name}</p>
                                        <p className="text-xs font-medium text-neutral-600 truncate">
                                            {entry.department}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 sm:gap-6 shrink-0 ml-auto">
                  <span className="text-xs font-bold text-neutral-600 inline-flex items-center gap-1">
                    <Flame size={14} className="shrink-0" />
                      {entry.sessions_count} sessions
                  </span>
                                    <span className="text-sm font-black w-16 text-right">
                    {entry.points.toLocaleString()} pts
                  </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* CTA */}
            <div className="mt-6 flex justify-center sm:justify-end">
                <a
                    href="/feed"
                    className="nb-btn bg-surface px-5 py-2.5 text-sm inline-flex items-center gap-2 whitespace-nowrap"
                >
                    Start a Session to Climb
                    <ArrowRight size={16} className="shrink-0" />
                </a>
            </div>
        </section>
    );
}