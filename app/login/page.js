"use client";

import React, { useState, useEffect } from "react";
import { Phone, Lock, Eye, EyeOff, LogIn, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useGlobalStore } from "@/lib/store";

const LoginPage = () => {
  const router = useRouter();
  const { loginUser, currentUser } = useGlobalStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    phone: "",
    password: "",
  });

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    }
  }, [currentUser, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      setFormData((prev) => ({
        ...prev,
        [name]: value.replace(/\D/g, "").slice(0, 15),
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const phoneRegex = /^[0-9]{8,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError("يجب أن يتكون رقم الهاتف من 8 إلى 15 رقماً (أرقام فقط)");
      return;
    }

    const result = await loginUser(formData.phone, formData.password);
    if (result.success) {
      if (result.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div
      className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 py-12"
      dir="rtl"
    >
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-4">
            <div className="relative w-52 h-28 mx-auto">
              <Image
                src="/fahem-logo.png"
                alt="منصة فاهم"
                fill
                className="object-contain"
              />
            </div>
          </Link>
          <h1 className="text-2xl font-black text-gray-900 mb-1">
            تسجيل الدخول
          </h1>
          <p className="text-gray-500 text-sm font-medium">
            أهلاً بك في{" "}
            <span className="text-red-600 font-bold">منصة فاهم التعليمية</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-center font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl py-3 px-4 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-gray-700 text-xs font-bold mb-1.5">
              رقم هاتف الطالب
            </label>
            <div className="relative">
              <Phone
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="tel"
                inputMode="numeric"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="مثال: 01012345678 أو 9665XXXXXXXX"
                maxLength={15}
                required
                dir="ltr"
                className="w-full py-3 pr-11 pl-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-600 focus:bg-white transition-colors font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-xs font-bold mb-1.5">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                dir="ltr"
                className="w-full py-3 pr-11 pl-11 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-600 focus:bg-white transition-colors text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-base rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>دخول</span>
            <LogIn size={19} />
          </button>

          <div className="text-center mt-6 p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
            <span className="text-gray-500 text-xs block">
              ليس لديك حساب بعد؟
            </span>
            <Link
              href="/register"
              className="flex items-center justify-center gap-2 text-gray-900 font-bold hover:text-red-600 transition-colors text-sm"
            >
              <UserPlus size={17} className="text-red-600" />
              <span>إنشاء حساب طالب جديد</span>
            </Link>
            <div className="h-px bg-gray-200" />
            <Link
              href="/parent/login"
              className="flex items-center justify-center gap-2 text-gray-600 font-semibold hover:text-red-600 transition-colors text-xs"
            >
              <Users size={15} className="text-red-600" />
              <span>دخول ولي الأمر لمتابعة مستوى الطالب</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
