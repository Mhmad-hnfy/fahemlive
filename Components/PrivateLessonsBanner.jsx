"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Video, Calendar, ArrowLeft, BookOpen, Clock, GraduationCap } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  STUDENT_CURRICULA,
  getCurriculumLabel,
  tutorMatchesCurriculum,
} from "@/lib/privateSessionsHelper";

export default function PrivateLessonsBanner() {
  const { privateTutors = [], selectedCurriculum, setSelectedCurriculum } = useGlobalStore();

  const activeTutors = useMemo(
    () => privateTutors.filter((t) => (t.status || "نشط") === "نشط"),
    [privateTutors]
  );

  const visibleTutors = useMemo(
    () => activeTutors.filter((t) => tutorMatchesCurriculum(t, selectedCurriculum)),
    [activeTutors, selectedCurriculum]
  );

  const subjectStats = useMemo(() => {
    const map = new Map();
    visibleTutors.forEach((t) => {
      const list = [t.subject, ...(Array.isArray(t.subjects) ? t.subjects : [])].filter(Boolean);
      const uniqueForTutor = new Set(list.map((s) => String(s).trim()));
      uniqueForTutor.forEach((sub) => {
        map.set(sub, (map.get(sub) || 0) + 1);
      });
    });
    return Array.from(map.entries()).map(([subject, count]) => ({ subject, count }));
  }, [visibleTutors]);

  return (
    <section className="py-16 bg-white border-t border-gray-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gray-900 text-white p-7 sm:p-11 border border-gray-800 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-bold">
                <Video className="w-4 h-4 text-red-400" />
                حصص برايفت لايف — Zoom / Google Meet
              </div>

              <h2 className="text-2xl sm:text-4xl font-black leading-snug">
                اختر منهجك والمادة ليظهر لك مدرسوها واحجز حصتك أونلاين
              </h2>

              <p className="text-gray-300 text-sm sm:text-base leading-relaxed font-medium">
                حدد هل أنت طالب إعدادي، ثانوي عام مصر، بكالوريا، دول الخليج، أو طالب جامعي — ثم اختر
                المادة ليظهر لك المدرسون المتخصصون في منهجك فقط.
              </p>

              {/* Curriculum Picker */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-400">1. أنت طالب إيه؟</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCurriculum("all")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      !selectedCurriculum || selectedCurriculum === "all"
                        ? "bg-red-600 border-red-600 text-white"
                        : "bg-gray-800 border-gray-700 text-gray-300 hover:border-red-500"
                    }`}
                  >
                    الكل
                  </button>
                  {STUDENT_CURRICULA.map((c) => {
                    const active = selectedCurriculum === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCurriculum(c.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                          active
                            ? "bg-red-600 border-red-600 text-white"
                            : "bg-gray-800 border-gray-700 text-gray-300 hover:border-red-500"
                        }`}
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        {c.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {subjectStats.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-gray-400">
                    2. المواد المتاحة
                    {selectedCurriculum && selectedCurriculum !== "all"
                      ? ` (${getCurriculumLabel(selectedCurriculum, true)})`
                      : ""}
                    :
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {subjectStats.slice(0, 8).map((item) => (
                      <Link
                        key={item.subject}
                        href={`/private-lessons?curriculum=${encodeURIComponent(
                          selectedCurriculum || "all"
                        )}&subject=${encodeURIComponent(item.subject)}`}
                        className="px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-red-600 border border-gray-700 hover:border-red-600 text-xs font-bold text-white transition-colors flex items-center gap-2"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-red-400" />
                        <span>{item.subject}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-gray-200">
                          {item.count} مدرس
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-800/80 border border-gray-700 rounded-2xl p-5 space-y-3 text-xs sm:text-sm font-bold text-gray-200">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-red-400 shrink-0" />
                  <span>طالب الخليج يرى مدرسي مناهج الخليج، والطالب المصري يرى مدرسي منهجه</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-red-400 shrink-0" />
                  <span>مواعيد أسبوعية محددة تقدر تحجز منها فوراً</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-red-400 shrink-0" />
                  <span>
                    {visibleTutors.length > 0
                      ? `${visibleTutors.length} مدرس متاح لمنهجك الآن`
                      : "حصص فردية مباشرة عبر Zoom و Google Meet"}
                  </span>
                </div>
              </div>

              <Link
                href={`/private-lessons${
                  selectedCurriculum && selectedCurriculum !== "all"
                    ? `?curriculum=${encodeURIComponent(selectedCurriculum)}`
                    : ""
                }`}
                className="w-full py-4 px-6 bg-red-600 hover:bg-red-700 text-white font-black text-base rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                تصفح مدرسي منهجك واحجز الآن
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
