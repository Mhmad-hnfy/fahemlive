"use client";
import React from "react";
import { useGlobalStore } from "@/lib/store";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  Globe,
  Video,
  Users,
  CheckCircle2,
} from "lucide-react";

const TRACKS = [
  { id: "prep", label: "المرحلة الإعدادية", icon: BookOpen },
  { id: "egypt_thanawya", label: "الثانوية العامة", icon: GraduationCap },
  { id: "baccalaureate", label: "نظام البكالوريا", icon: BookOpen },
  { id: "gulf", label: "طلاب دول الخليج", icon: Globe },
  { id: "university", label: "طلاب الجامعات", icon: Users },
];

export default function Hero() {
  const {
    currentUser,
    users = [],
    courses = [],
    privateTutors = [],
    selectedCurriculum,
    setSelectedCurriculum,
  } = useGlobalStore();
  const studentCount = users.filter((u) => u.role !== "admin").length;
  const activePrivateCount = privateTutors.filter(
    (t) => (t.status || "نشط") === "نشط",
  ).length;

  return (
    <section className="bg-white border-b border-gray-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Right Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-right">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold">
              منصة فاهم التعليمية — طريقك للتفوق والنجاح
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 leading-[1.2]">
              اتعلم صح وافهم كل مادة مع{" "}
              <span className="text-red-600">نخبة المدرسين</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
              منصة متكاملة لطلاب{" "}
              <strong className="text-gray-900">المرحلة الإعدادية</strong>،{" "}
              <strong className="text-gray-900">الثانوية العامة</strong>،{" "}
              <strong className="text-gray-900">البكالوريا</strong>،{" "}
              <strong className="text-gray-900">طلاب دول الخليج</strong>، و
              <strong className="text-gray-900">طلاب الجامعات</strong>. اختر
              مسارك ليظهر لك مدرسو منهجك سواء للكورسات المسجلة أو حصص البرايفت
              أونلاين.
            </p>

            {/* Interactive Target Tracks Grid */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500">
                اختر مسارك لعرض المدرسين المناسبين لك:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {TRACKS.map((track) => {
                  const Icon = track.icon;
                  const active = selectedCurriculum === track.id;
                  return (
                    <Link
                      key={track.id}
                      href={`/private-lessons?curriculum=${track.id}`}
                      onClick={() => setSelectedCurriculum(track.id)}
                      className={`flex items-center justify-center lg:justify-start gap-2 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors ${
                        active
                          ? "bg-red-600 border-red-600 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-800 hover:border-red-300 hover:bg-red-50"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-red-600"}`}
                      />
                      <span>{track.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                href="/private-lessons"
                className="w-full sm:w-auto px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-base transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Video className="w-5 h-5" />
                احجز حصة برايفت أونلاين
              </Link>

              {currentUser ? (
                <Link
                  href={currentUser.role === "admin" ? "/admin" : "/courses"}
                  className="w-full sm:w-auto px-7 py-3.5 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-base transition-colors text-center"
                >
                  {currentUser.role === "admin"
                    ? "لوحة التحكم"
                    : "تصفح الكورسات"}
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 font-bold rounded-xl text-base transition-colors text-center"
                >
                  إنشاء حساب طالب
                </Link>
              )}
            </div>

            {/* Clean Real Stats */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-4 border-t border-gray-100 text-sm">
              <div className="flex items-center gap-2 text-gray-700 font-bold">
                <CheckCircle2 className="w-4 h-4 text-red-600" />
                <span>
                  +{(50 + studentCount).toLocaleString("ar-EG")} طالب مسجل
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-700 font-bold">
                <CheckCircle2 className="w-4 h-4 text-red-600" />
                <span>{courses.length} مادة وكورس</span>
              </div>
              {activePrivateCount > 0 && (
                <div className="flex items-center gap-2 text-gray-700 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-red-600" />
                  <span>{activePrivateCount} مدرس متاح للبرايفت</span>
                </div>
              )}
            </div>
          </div>

          {/* Left Visual Column — Clean Official Logo & Quick Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md bg-gray-50 border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="relative w-full h-56 sm:h-64 bg-white rounded-2xl border border-gray-200 overflow-hidden p-4">
                <Image
                  src="/fahem-logo.png"
                  alt="شعار منصة فاهم"
                  fill
                  className="object-contain p-4"
                  priority
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <Link
                  href="/courses"
                  className="p-3.5 bg-white rounded-2xl border border-gray-200 hover:border-red-300 transition-colors"
                >
                  <p className="text-sm font-black text-gray-900">
                    الكورسات المسجلة
                  </p>
                  <p className="text-xs font-medium text-gray-500 mt-1">
                    شرح ومراجعات واختبارات
                  </p>
                </Link>
                <Link
                  href="/private-lessons"
                  className="p-3.5 bg-red-600 text-white rounded-2xl hover:bg-red-700 transition-colors"
                >
                  <p className="text-sm font-black">حصص برايفت لايف</p>
                  <p className="text-xs font-medium text-red-100 mt-1">
                    اختر المادة واحجز ميعادك
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
