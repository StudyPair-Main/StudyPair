import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, X } from "lucide-react";


const DISMISS_KEY = "ai_buddy_nudge_dismissed_at";
const COOLDOWN_MS = 1000 * 60 * 60 * 24;

export function AiBuddyNudge() {
    const [visible, setVisible] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) || 0);
        if (Date.now() - lastDismissed < COOLDOWN_MS) return;

        const timer = setTimeout(() => setVisible(true), 15_000);
        return () => clearTimeout(timer);
    }, []);

    const dismiss = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
        setVisible(false);
    };

    if (!visible) return null;

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => {
                dismiss();
                navigate("/ai-buddy");
            }}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    dismiss();
                    navigate("/ai-buddy");
                }
            }}
            className="group fixed bottom-6 right-6 z-50 flex cursor-pointer items-center gap-3 rounded-full border border-teal-400/25
             bg-[#0A1628]/85 py-2 pl-2 pr-3 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300
             hover:border-teal-400/50 hover:bg-[#004347]/80"
        >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#004347] ring-2 ring-teal-400/40">
                <img
                    src="/buddy.jpg"
                    alt="AI Buddy"
                    className="h-full w-full object-cover animate-float"
                />
            </div>

            <div className="pr-1">
                <p className="text-xs font-semibold text-white leading-tight">
                    Stuck on a topic?
                </p>
                <p className="flex items-center gap-1 text-[11px] text-teal-300/90">
                    Ask AI Buddy
                    <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                </p>
            </div>

            <button
                type="button"
                onClick={dismiss}
                aria-label="Dismiss"
                className="ml-1 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
                <X className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}