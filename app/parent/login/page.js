"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGlobalStore } from "@/lib/store";
import { Phone, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function ParentLogin() {
  const router = useRouter();
  const { loginParent, currentParent } = useGlobalStore();
  const [parentPhone, setParentPhone] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentParent) {
      router.push("/parent/dashboard");
    }
  }, [currentParent, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(parentPhone)) {
      setError("يجب أن يتكون رقم هاتف ولي الأمر من 11 رقماً ويبدأ بـ 01");
      return;
    }
    if (!phoneRegex.test(studentPhone)) {
      setError("يجب أن يتكون رقم هاتف الطالب من 11 رقماً ويبدأ بـ 01");
      return;
    }

    setLoading(true);
    const res = await loginParent(parentPhone, studentPhone);
    if (res.success) {
      router.push("/parent/dashboard");
    } else {
      setError(res.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-8">
        <div className="text-center mb-7">
          <Link href="/" className="inline-block mb-4">
            <div className="relative w-32 h-16 mx-auto">
              <Image src="/fahem-logo.png" alt="منصة فاهم" fill className="object-contain" />
            </div>
          </Link>
          <h1 className="text-2xl font-black text-gray-900 mb-1">لوحة ولي الأمر</h1>
          <p className="text-gray-500 text-sm font-medium">
            تابع مستوى ابنك الدراسي في <span className="text-red-600 font-bold">منصة فاهم</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-gray-700 mb-1.5 block">
              رقم هاتف ولي الأمر
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                required
                dir="ltr"
                placeholder="01xxxxxxxxx"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 pl-4 text-sm font-bold text-gray-900 focus:outline-none focus:border-red-600 focus:bg-white"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 mb-1.5 block">رقم هاتف الطالب</label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                required
                dir="ltr"
                placeholder="01xxxxxxxxx"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 pl-4 text-sm font-bold text-gray-900 focus:outline-none focus:border-red-600 focus:bg-white"
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl py-3.5 font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{loading ? "جاري التحقق..." : "دخول للوحة المتابعة"}</span>
            {!loading && <ArrowRight className="w-4 h-4 scale-x-[-1]" />}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link
            href="/login"
            className="text-gray-500 hover:text-red-600 font-bold text-xs transition-colors"
          >
            دخول كطالب بدلاً من ذلك
          </Link>
        </div>
      </div>
    </div>
  );
}
