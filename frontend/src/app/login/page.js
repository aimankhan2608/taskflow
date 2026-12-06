
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Mail, User, Zap } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "register" : "login";

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isRegister
              ? { name, email, password }
              : { email, password }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        throw new Error(data.message || "Authentication failed");
      }

      // Save the real JWT returned by the backend.
      localStorage.setItem("token", data.token);

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      router.push("/messages");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080b14] text-white flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">

        <div className="text-center mb-9">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/20">
            <Zap size={27} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            TaskFlow<span className="text-indigo-400">.</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage work. Connect your team. Get things done.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#101522] p-7 shadow-2xl sm:p-9">

          <div className="mb-7">
            <h2 className="text-2xl font-semibold">
              {isRegister ? "Create your account" : "Welcome back"}
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              {isRegister
                ? "Get started with your TaskFlow workspace."
                : "Sign in to continue to your workspace."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {isRegister && (
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Full name
                </label>

                <div className="flex items-center rounded-xl border border-white/10 bg-[#090e19] px-4 focus-within:border-indigo-500">
                  <User size={18} className="text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    className="w-full bg-transparent px-3 py-3.5 text-sm outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-white/10 bg-[#090e19] px-4 focus-within:border-indigo-500">
                <Mail size={18} className="text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-white/10 bg-[#090e19] px-4 focus-within:border-indigo-500">
                <LockKeyhole size={18} className="text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  minLength={6}
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Account"
                : "Sign In"}

              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="mt-7 border-t border-white/10 pt-6 text-center text-sm text-slate-400">
            {isRegister ? "Already have an account?" : "New to TaskFlow?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="ml-2 font-semibold text-indigo-400 hover:text-indigo-300"
            >
              {isRegister ? "Sign in" : "Create account"}
            </button>
          </div>
        </div>

        <p className="mt-7 text-center text-xs text-slate-600">
          TaskFlow · Your team's workspace
        </p>
      </div>
    </main>
  );
}
