"use client";
import React, { useMemo } from "react";
import { useGlobalStore } from "@/lib/store";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import {
  STUDENT_CURRICULA,
  getCurriculumLabel,
  parseCurricula,
  tutorMatchesCurriculum,
} from "@/lib/privateSessionsHelper";

export default function Team() {
  const { teachers, selectedCurriculum, setSelectedCurriculum } =
    useGlobalStore();
  const activeTeachers = teachers.filter((t) => t.status === "نشط");

  const filteredTeachers = useMemo(() => {
    if (!selectedCurriculum || selectedCurriculum === "all")
      return activeTeachers;
    return activeTeachers.filter((t) =>
      tutorMatchesCurriculum(t, selectedCurriculum),
    );
  }, [activeTeachers, selectedCurriculum]);

  if (activeTeachers.length === 0) {
    return (
      <section className="py-16 bg-gray-50 border-t border-gray-200" dir="rtl">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="bg-white rounded-3xl border border-gray-200 p-10 shadow-sm space-y-4">
            <GraduationCap className="w-12 h-12 text-red-500 mx-auto" />
            <h2 className="text-2xl font-black text-gray-900">
              فريق المعلمين في منصة فاهم
            </h2>
            <p className="text-sm text-gray-500 font-medium">
              لا يوجد مدرسو كورسات مسجلة مضافون حالياً. يمكنك تصفح مدرسي الحصص البرايفت المتاحين الآن.
            </p>
            <Link
              href="/private-lessons"
              className="inline-block px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-colors"
            >
              تصفح مدرسي الحصص البرايفت
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50 border-t border-gray-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">
            فريق المعلمين في منصة فاهم
          </h2>
          <p className="text-gray-600 text-base max-w-2xl mx-auto font-medium">
            اختر مسارك الدراسي ليظهر لك المعلمون المتخصصون في منهجك.
          </p>
          <div className="w-16 h-1 bg-red-600 mx-auto mt-4 rounded-full" />
        </div>

        {/* Curriculum Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          <button
            type="button"
            onClick={() => setSelectedCurriculum("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              !selectedCurriculum || selectedCurriculum === "all"
                ? "bg-red-600 border-red-600 text-white"
                : "bg-white border-gray-200 text-gray-700 hover:border-red-300"
            }`}
          >
            جميع المدرسين ({activeTeachers.length})
          </button>
          {STUDENT_CURRICULA.map((c) => {
            const active = selectedCurriculum === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCurriculum(c.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-white border-gray-200 text-gray-700 hover:border-red-300"
                }`}
              >
                {c.shortLabel}
              </button>
            );
          })}
        </div>

        {filteredTeachers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center max-w-xl mx-auto">
            <p className="text-gray-700 font-bold text-sm mb-3">
              لا يوجد مدرسو كورسات مسجلة مصنفون حالياً لمسار{" "}
              <span className="text-red-600">
                {getCurriculumLabel(selectedCurriculum, true)}
              </span>
              .
            </p>
            <Link
              href={`/private-lessons?curriculum=${encodeURIComponent(selectedCurriculum)}`}
              className="inline-block px-5 py-2.5 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-colors"
            >
              تصفح مدرسي الحصص البرايفت لهذا المسار
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((member, index) => {
              const memberCurricula = parseCurricula(member.curricula);
              return (
                <div
                  key={member.id || index}
                  className="group bg-white text-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm border border-gray-200 hover:border-red-300 hover:shadow-md transition-all"
                >
                  <div className="relative h-56 overflow-hidden bg-red-50">
                    {member.image ? (
                      <img
                        src={member.image}
                        alt={member.name}
                        className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-red-50">
                        <GraduationCap className="w-14 h-14 text-red-300" />
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col gap-2 bg-white flex-1 justify-between border-t border-gray-100">
                    <div>
                      <h3 className="text-lg font-black text-gray-900 group-hover:text-red-600 transition-colors line-clamp-1">
                        {member.name}
                      </h3>
                      {member.subject && (
                        <p className="text-xs font-bold text-red-600 mt-0.5">
                          {member.subject}
                        </p>
                      )}
                      {memberCurricula.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {memberCurricula.map((cid) => (
                            <span
                              key={cid}
                              className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[10px] font-bold"
                            >
                              {getCurriculumLabel(cid, true)}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-xs sm:text-sm text-gray-500 font-medium mt-2 line-clamp-2">
                        {member.bio || "مدرس متميز في منصة فاهم التعليمية"}
                      </p>
                    </div>

                    <div className="pt-3 mt-2 border-t border-gray-100">
                      <Link
                        href={`/teachers/${member.id}`}
                        className="text-xs sm:text-sm font-bold text-red-600 hover:text-red-700 transition-colors"
                      >
                        عرض الملف الشخصي والكورسات &larr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
