import { Link, Mail, ArrowUpRight } from "lucide-react";

export default function Footer() {
    return (
        <footer className="w-full border-t-[3px] border-ink bg-canvas">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                {/* Brand */}
                <div className="flex items-center gap-2 shrink-0">
                    <img
                        src="/studypair.png"
                        alt="StudyPair logo"
                        className="w-8 h-8 shrink-0"
                    />
                    <span className="text-lg font-black tracking-tight">StudyPair.</span>
                    <span className="text-xs font-bold text-neutral-600 ml-2 hidden sm:inline">
            © {new Date().getFullYear()}
          </span>
                </div>

                {/* Links */}
                <nav className="flex flex-wrap items-center justify-center gap-5 text-sm font-bold">
                    <a href="#how-it-works" className="hover:underline">
                        How It Works
                    </a>
                    <a href="#leaderboard" className="hover:underline">
                        Leaderboard
                    </a>
                    <a href="/feed" className="hover:underline inline-flex items-center gap-1">
                        Browse Requests
                        <ArrowUpRight size={14} className="shrink-0" />
                    </a>
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                    <a
                        href="mailto:hello@studypair.app"
                        aria-label="Email StudyPair"
                        className="nb-btn bg-surface p-2"
                    >
                        <Mail size={16} className="shrink-0" />
                    </a>
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="StudyPair GitHub"
                        className="nb-btn bg-[var(--color-accent-yellow)] p-2"
                    >
                        <Link size={16} className="shrink-0" />
                    </a>
                </div>
            </div>
        </footer>
    );
}