import { useState, type SubmitEvent } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from "lucide-react";
import {useNavigate} from "react-router";
import {login} from "../lib/authApi.ts"
import {setToken} from "../lib/api.ts";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSubmit = async (e: SubmitEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try{
            const data = await login(email, password);
            setToken(data.access_token)
            navigate("/home");
        }catch{
            setError("Invalid email or password");
        }finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-canvas flex flex-col justify-between">
            {/* Top Bar */}
            <header className="w-full border-b-[3px] border-ink bg-canvas">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
                    <a href="/" className="flex items-center gap-2 shrink-0">
                        <img
                            src="/studypair.png"
                            alt="StudyPair logo"
                            className="w-9 h-9 sm:w-10 sm:h-10 shrink-0"
                        />
                        <span className="text-xl sm:text-2xl font-black tracking-tight">
              StudyPair.
            </span>
                    </a>

                    <a
                        href="/"
                        className="nb-btn bg-surface px-3 py-1.5 text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                        <ArrowLeft size={16} className="shrink-0" />
                        Back Home
                    </a>
                </div>
            </header>

            {/* Main Centered Card */}
            <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
                <div className="w-full max-w-md nb-card bg-surface p-6 sm:p-8 shadow-[6px_6px_0_#141412]">
                    <div className="mb-6">
            <span className="inline-block rounded-lg border-2 border-ink bg-[var(--color-accent-yellow)] px-2.5 py-1 text-xs font-black uppercase tracking-wider mb-3">
              Welcome Back
            </span>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex flex-wrap items-center gap-2">
                            Log in to
                            <span className="inline-block -rotate-2 hover:rotate-0 transition-transform duration-200 border-[2.5px] border-ink bg-[var(--color-accent-yellow)] px-2.5 py-0.5 rounded-lg shadow-[3px_3px_0_#141412]">
    StudyPair.
  </span>
                        </h1>
                        <p className="text-sm font-medium text-neutral-600 mt-1">
                            Pick up your active sessions and study requests.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-5 rounded-xl border-2 border-ink bg-[var(--color-accent-coral)] px-4 py-2.5 text-xs font-bold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-extrabold uppercase tracking-wider mb-1.5"
                            >
                                Email
                            </label>
                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none"
                                />
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@university.edu"
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] pl-10 pr-4 py-2.5 text-sm font-semibold focus:outline-none focus:bg-white transition-colors"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-extrabold uppercase tracking-wider"
                                >
                                    Password
                                </label>
                                <a
                                    href="/forgot-password"
                                    className="text-xs font-bold text-neutral-700 hover:underline"
                                >
                                    Forgot?
                                </a>
                            </div>
                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none"
                                />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] pl-10 pr-11 py-2.5 text-sm font-semibold focus:outline-none focus:bg-white transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-700 hover:text-ink"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="nb-btn bg-[var(--color-accent-yellow)] w-full py-3 mt-2 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                            {loading ? "Logging in..." : "Log in"}
                            {!loading && <ArrowRight size={16} className="shrink-0" />}
                        </button>
                    </form>


                    <p className="mt-6 pt-5 border-t-2 border-ink text-center text-sm font-bold text-neutral-700">
                        New to StudyPair?{" "}
                        <a
                            href="/register"
                            className="text-ink underline decoration-2 underline-offset-2 hover:bg-[var(--color-accent-mint)] px-1 rounded"
                        >
                            Create an account
                        </a>
                    </p>
                </div>
            </main>
        </div>
    );
}