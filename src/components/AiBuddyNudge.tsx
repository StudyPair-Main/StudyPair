import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { X } from "lucide-react";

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

    const dismiss = () => {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
        setVisible(false);
    };

    if (!visible) return null;

    return (
        <div className="fixed bottom-5 right-5 z-50 w-72 rounded-xl border border-teal-500/30 bg-[#0A1628] p-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-teal-300 font-semibold text-sm">
                    <img src="/buddy.jpg" alt="AI Buddy" className="w-12 h-12 rounded-full gap-2.5 object-cover border border-teal-500/40 shrink" />
                    <span>Need a quick study boost?</span>
                </div>
                <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Dismiss"
                    className="text-slate-400 hover:text-white"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-300">
                Switch to AI Buddy to break down tough topics or quiz yourself.
            </p>
            <div className="mt-3 flex gap-2">
                <button
                    type="button"
                    onClick={() => {
                        dismiss();
                        navigate("/ai-buddy");
                    }}
                    className="flex-1 rounded-lg bg-[#004347] px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
                >
                    Try AI Buddy
                </button>
                <button
                    type="button"
                    onClick={dismiss}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                    Later
                </button>
            </div>
        </div>
    );
}
