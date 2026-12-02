"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDev = process.env.NODE_ENV === "development";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Supabase Auth is not configured in .env.local yet."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#CBE0D5] bg-white p-8 shadow-soft">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="main" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E8F3EE] px-3 py-1 text-xs font-semibold text-[#1E4D3B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ADMIN PMS LITE · STAFF PORTAL</span>
          </div>
          <h1 className="mt-3 font-serif text-2xl font-bold text-[#143327]">
            เข้าสู่ระบบจัดการโรงแรม
          </h1>
          <p className="mt-1 text-xs text-[#4C5F56]">
            รองรับสิทธิ์ Owner, Admin และ Front Desk ผ่าน Supabase Auth
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
              อีเมลพนักงาน (Email)
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@nonoteruchiangmai.com"
              className="w-full rounded-xl border border-[#DCE8E2] px-3.5 py-2.5 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4A43]">
              รหัสผ่าน (Password)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#DCE8E2] px-3.5 py-2.5 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143327] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            <span>เข้าสู่ระบบ (Sign In)</span>
          </button>
        </form>

        {isDev && (
          <div className="mt-6 rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-4 text-center">
            <p className="text-xs font-semibold text-amber-900">
              Development Mode Helper
            </p>
            <p className="mt-1 text-[11px] text-amber-800">
              หากยังไม่ได้เชื่อมต่อ Supabase Auth สามารถเข้าหน้า PMS ด้วย Demo Mode และใช้ Dev Role Switcher ได้ทันที
            </p>
            <Link
              href="/admin"
              className="mt-2.5 inline-flex rounded-full bg-amber-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
            >
              เข้าสู่ Admin (Dev Mode) →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
