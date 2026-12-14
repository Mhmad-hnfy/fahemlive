"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  Phone,
  Lock,
  Eye,
  EyeOff,
  PlusCircle,
  CheckCircle2,
  Play,
  GraduationCap,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useGlobalStore } from "@/lib/store";
import { STUDENT_CURRICULA } from "@/lib/privateSessionsHelper";

const RegistrationPage = () => {
  const router = useRouter();
  const { registerUser, currentUser, setSelectedCurriculum } = useGlobalStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [registeredName, setRegisteredName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    }
  }, [currentUser, router]);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    curriculum: "egypt_thanawya",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone" || name === "whatsapp") {
      const numericOnly = value.replace(/\D/g, "").slice(0, 15);
      setFormData((prev) => ({ ...prev, [name]: numericOnly }));
      if (error) setError("");
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const phoneRegex = /^[0-9]{8,15}$/;
    if (!formData.phone || !phoneRegex.test(formData.phone)) {
      setError(
        "رقم الهاتف يجب أن يتكون من 8 إلى 15 رقماً (أرقام فقط بدون + أو مسافات)",
      );
      return;
    }
    if (!formData.whatsapp || !phoneRegex.test(formData.whatsapp)) {
      setError(
        "رقم الواتساب يجب أن يتكون من 8 إلى 15 رقماً (أرقام فقط بدون + أو مسافات)",
      );
      return;
    }
    if (!formData.curriculum) {
      setError(
        "يرجى اختيار مسارك الدراسي (إعدادي، ثانوي عام، بكالوريا، دول الخليج، أو جامعي)",
      );
      return;
    }
    if (formData.password.length < 6) {
      setError("كلمة المرور يجب ألا تقل عن 6 أحرف أو أرقام");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    setLoading(true);
    const result = await registerUser({
      name: formData.name,
      phone: formData.phone,
      whatsapp: formData.whatsapp,
      password: formData.password,
      schoolName: formData.curriculum,
    });
    setLoading(false);

    if (result.success) {
      setSelectedCurriculum(formData.curriculum);
      setRegisteredName(formData.name);
      setShowSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setError(result.message);
    }
  };

  const inputClass =
    "w-full py-3 pr-11 pl-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-600 focus:bg-white transition-colors text-sm";

  if (showSuccess) {
    return (
      <div
        className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 py-16"
        dir="rtl"
      >
        <div className="w-full max-w-lg bg-white border border-gray-200 rounded-3xl p-8 md:p-10 shadow-sm text-center">
          <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-200">
            <CheckCircle2 className="text-emerald-600 w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 mb-3">
            أهلاً بك يا {registeredName.split(" ")[0]}!
          </h1>
          <p className="text-gray-600 text-base mb-8 font-medium">
            تم إنشاء حسابك بنجاح في{" "}
            <span className="text-red-600 font-bold">منصة فاهم التعليمية</span>.
            يمكنك الآن الدخول لمتابعة دروسك وحجز حصص البرايفت مع مدرسي منهجك.
          </p>
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-base rounded-xl transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            سجل دخولك الآن
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 py-12"
      dir="rtl"
    >
      <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-3xl p-8 md:p-10 shadow-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-4">
            <div className="relative w-36 h-20 mx-auto">
              <Image
                src="/fahem-logo.png"
                alt="منصة فاهم"
                fill
                className="object-contain"
              />
            </div>
          </Link>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-1.5">
            إنشاء حساب طالب جديد
          </h1>
          <p className="text-gray-500 text-sm font-medium">
            انضم إلى <span className="text-red-600 font-bold">منصة فاهم</span> —
            للمرحلة الإعدادية، الثانوية العامة، البكالوريا، طلاب دول الخليج، والجامعات
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl text-center">
              {error}
            </div>
          )}

          {/* اختيار نوع الطالب / المنهج */}
          <div>
            <label className="text-gray-800 text-xs font-black mb-2 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-red-600" />
              اختر مسارك / منهجك الدراسي *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STUDENT_CURRICULA.map((c) => {
                const selected = formData.curriculum === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, curriculum: c.id }))
                    }
                    className={`p-3.5 rounded-2xl border text-right transition-all ${
                      selected
                        ? "bg-red-600 border-red-600 text-white shadow-sm"
                        : "bg-gray-50 border-gray-200 text-gray-900 hover:border-red-300"
                    }`}
                  >
                    <p className="text-sm font-black">{c.label}</p>
                    <p
                      className={`text-[11px] font-medium mt-0.5 ${
                        selected ? "text-red-100" : "text-gray-500"
                      }`}
                    >
                      {c.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-xs font-bold mb-1.5">
              الاسم الكامل *
            </label>
            <div className="relative">
              <User
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="أدخل اسمك ثلاثي أو رباعي"
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-gray-700 text-xs font-bold mb-1.5 block">
                رقم الهاتف (للدخول) *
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
                  className={inputClass}
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                مسموح بأرقام مصر ودول الخليج
              </p>
            </div>

            <div>
              <label className="text-gray-700 text-xs font-bold mb-1.5 block">
                رقم الواتساب *
              </label>
              <div className="relative">
                <PlusCircle
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  placeholder="مثال: 01012345678 أو 9665XXXXXXXX"
                  maxLength={15}
                  required
                  dir="ltr"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-xs font-bold mb-1.5">
                كلمة المرور *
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
                  className={`${inputClass} pl-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 text-xs font-bold mb-1.5">
                تأكيد كلمة المرور *
              </label>
              <div className="relative">
                <Lock
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  dir="ltr"
                  className={`${inputClass} pl-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-base rounded-xl shadow-sm transition-colors disabled:opacity-50"
          >
            {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب الآن"}
          </button>

          <div className="text-center mt-4 text-gray-500 text-sm">
            <span>لديك حساب بالفعل؟ </span>
            <Link
              href="/login"
              className="text-red-600 hover:text-red-700 font-bold"
            >
              تسجيل الدخول
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistrationPage;
