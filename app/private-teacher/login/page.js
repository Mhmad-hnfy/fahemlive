"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, Phone, ArrowLeft, Video, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useGlobalStore } from "@/lib/store";

export default function PrivateTeacherLoginPage() {
  const router = useRouter();
  const { loginPrivateTutor } = useGlobalStore();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await loginPrivateTutor(identifier, password);
      if (res.success) {
        router.push("/private-teacher/dashboard");
      } else {
        setError(res.message || "بيانات الدخول غير صحيحة");
      }
    } catch {
      setError("حدث خطأ أثناء تسجيل الدخول.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
        <div className="text-center mb-7">
          <div className="relative w-48 h-24 mx-auto mb-4">
            <Image src="/fahem-logo.png" alt="منصة فاهم" fill className="object-contain" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold mb-3">
            <Video className="w-3.5 h-3.5" />
            بوابة مدرسي الحصص البرايفت — منصة فاهم
          </div>
          <h1 className="text-2xl font-black text-gray-900">تسجيل دخول مدرس البرايفت</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            إدارة جدول مواعيدك، حجوزات الطلاب، وروابط الزووم / الميتنج
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              رقم الهاتف أو اسم المستخدم
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                placeholder="010XXXXXXXX"
                dir="ltr"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 pl-4 text-gray-900 text-sm focus:outline-none focus:border-red-600 focus:bg-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                dir="ltr"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 pl-10 text-gray-900 text-sm focus:outline-none focus:border-red-600 focus:bg-white font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? "جاري تسجيل الدخول..." : "دخول إلى بوابة الحصص البرايفت"}
            <ArrowLeft className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/private-lessons"
            className="text-xs font-bold text-gray-500 hover:text-red-600 transition-colors"
          >
            العودة لصفحة الحصص البرايفت &larr;
          </Link>
        </div>
      </div>
    </div>
  );
}
