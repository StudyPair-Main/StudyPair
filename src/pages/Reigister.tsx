import { useState, type SubmitEvent } from "react";
import {
    User,
    Mail,
    Lock,
    Building2,
    Eye,
    EyeOff,
    ArrowRight,
    ArrowLeft,
} from "lucide-react";

export default function SignUp() {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [department, setDepartment] = useState("");
    const [bio, setBio] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: SubmitEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const payload = {
            full_name: fullName.trim(),
            email: email.trim(),
            password,
            department: department.trim() || null,
            bio: bio.trim() || null,
        };

        try {
            // TODO: Replace with your FastAPI /auth/register endpoint
            // const res = await fetch(`${API_URL}/auth/register`, {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify(payload),
            // });
            console.log("SignUp payload:", payload);
        } catch {
            setError("Could not create your account. Please try again.");
        } finally {
            setLoading(false);
        }
    };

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
            <span className="inline-block rounded-lg border-2 border-ink bg-[var(--color-accent-mint)] px-2.5 py-1 text-xs font-black uppercase tracking-wider mb-3">
              Join the Squad
            </span>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                            Create your account
                        </h1>
                        <p className="text-sm font-medium text-neutral-600 mt-1">
                            Find study partners, share checklists, and climb the board.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-5 rounded-xl border-2 border-ink bg-[var(--color-accent-coral)] px-4 py-2.5 text-xs font-bold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="full_name"
                                className="block text-xs font-extrabold uppercase tracking-wider mb-1.5"
                            >
                                Full Name
                            </label>
                            <div className="relative">
                                <User
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none"
                                />
                                <input
                                    id="full_name"
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Tunde Okafor"
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] pl-10 pr-4 py-2.5 text-sm font-semibold focus:outline-none focus:bg-white transition-colors"
                                />
                            </div>
                        </div>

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
                            <label
                                htmlFor="password"
                                className="block text-xs font-extrabold uppercase tracking-wider mb-1.5"
                            >
                                Password
                            </label>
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
                                    placeholder="Min. 8 characters"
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

                        {/* Department (Optional) */}
                        <div>
                            <label
                                htmlFor="department"
                                className="block text-xs font-extrabold uppercase tracking-wider mb-1.5"
                            >
                                Department{" "}
                                <span className="text-neutral-500 font-bold normal-case">
                  (optional)
                </span>
                            </label>
                            <div className="relative">
                                <Building2
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none"
                                />
                                <input
                                    id="department"
                                    type="text"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    placeholder="e.g. Software Engineering"
                                    className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] pl-10 pr-4 py-2.5 text-sm font-semibold focus:outline-none focus:bg-white transition-colors"
                                />
                            </div>
                        </div>

                        {/* Bio (Optional) */}
                        <div>
                            <label
                                htmlFor="bio"
                                className="block text-xs font-extrabold uppercase tracking-wider mb-1.5"
                            >
                                Short Bio{" "}
                                <span className="text-neutral-500 font-bold normal-case">
                  (optional)
                </span>
                            </label>
                            <textarea
                                id="bio"
                                rows={2}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="What are you studying this semester?"
                                className="w-full rounded-xl border-[2.5px] border-ink bg-[#FBF4DF] px-4 py-2.5 text-sm font-semibold focus:outline-none focus:bg-white transition-colors resize-none"
                            />
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="nb-btn bg-[var(--color-accent-coral)] w-full py-3 mt-2 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                            {loading ? "Creating account..." : "Create Account"}
                            {!loading && <ArrowRight size={16} className="shrink-0" />}
                        </button>
                    </form>

                    {/* Footer Switch */}
                    <p className="mt-6 pt-5 border-t-2 border-ink text-center text-sm font-bold text-neutral-700">
                        Already have an account?{" "}
                        <a
                            href="/login"
                            className="text-ink underline decoration-2 underline-offset-2 hover:bg-[var(--color-accent-yellow)] px-1 rounded"
                        >
                            Log in
                        </a>
                    </p>
                </div>
            </main>
        </div>
    );
}