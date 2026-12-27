"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Video,
  GraduationCap,
  Clock,
  Star,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Users,
  Filter,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  STUDENT_CURRICULA,
  getCurriculumLabel,
  getDayName,
  getGradeLabel,
  getGradesForCurriculum,
  parseCurricula,
  parseGrades,
  tutorMatchesCurriculum,
  tutorMatchesGrade,
} from "@/lib/privateSessionsHelper";

export default function TeachersFinder() {
  const {
    privateTutors = [],
    privateTutorSlots = [],
    teachers = [],
    selectedCurriculum,
    setSelectedCurriculum,
  } = useGlobalStore();

  const [teacherType, setTeacherType] = useState("all"); // all | private | course
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [showAll, setShowAll] = useState(false);

  const activeCurriculum = selectedCurriculum || "all";

  // Unified normalized teacher list
  const unifiedTeachers = useMemo(() => {
    const privateList = privateTutors
      .filter((t) => (t.status || "نشط") === "نشط")
      .map((t) => {
        const subjects = Array.from(
          new Set(
            [t.subject, ...(Array.isArray(t.subjects) ? t.subjects : [])]
              .filter(Boolean)
              .map((s) => String(s).trim())
          )
        );
        const activeSlots = privateTutorSlots.filter(
          (s) => Number(s.tutorId) === Number(t.id) && s.isActive !== false
        );
        const days = Array.from(
          new Set(activeSlots.map((s) => getDayName(s.dayOfWeek)).filter(Boolean))
        );
        return {
          uid: `private-${t.id}`,
          id: t.id,
          kind: "private",
          name: t.name,
          title: t.title,
          primarySubject: t.subject || subjects[0] || "",
          subjects,
          curricula: t.curricula,
          grades: t.grades,
          bio: t.bio,
          image: t.image,
          sessionPrice: Number(t.sessionPrice || 0),
          sessionDuration: Number(t.sessionDuration || 60),
          experienceYears: Number(t.experienceYears || 0),
          meetingPlatform: t.meetingPlatform || "Zoom",
          days,
          href: `/private-lessons/${t.id}`,
        };
      });

    const courseList = teachers
      .filter((t) => (t.status || "نشط") === "نشط")
      .map((t) => {
        const primarySubject = t.subject ? String(t.subject).trim() : "";
        return {
          uid: `course-${t.id}`,
          id: t.id,
          kind: "course",
          name: t.name,
          title: "",
          primarySubject,
          subjects: primarySubject ? [primarySubject] : [],
          curricula: t.curricula,
          grades: t.grades,
          bio: t.bio,
          image: t.image,
          sessionPrice: null,
          sessionDuration: null,
          experienceYears: 0,
          meetingPlatform: null,
          days: [],
          href: `/teachers/${t.id}`,
        };
      });

    return [...privateList, ...courseList];
  }, [privateTutors, privateTutorSlots, teachers]);

  const availableGrades = useMemo(
    () => getGradesForCurriculum(activeCurriculum),
    [activeCurriculum]
  );

  // Pool filtered by type + curriculum + grade (so subjects dropdown stays accurate)
  const poolForSubjects = useMemo(() => {
    return unifiedTeachers.filter((t) => {
      if (teacherType !== "all" && t.kind !== teacherType) return false;
      if (!tutorMatchesCurriculum(t, activeCurriculum)) return false;
      if (!tutorMatchesGrade(t, selectedGrade)) return false;
      return true;
    });
  }, [unifiedTeachers, teacherType, activeCurriculum, selectedGrade]);

  const availableSubjects = useMemo(() => {
    const map = new Map();
    poolForSubjects.forEach((t) => {
      t.subjects.forEach((s) => {
        map.set(s, (map.get(s) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [poolForSubjects]);

  const filteredTeachers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = poolForSubjects.filter((t) => {
      if (selectedSubject !== "all" && !t.subjects.includes(selectedSubject)) {
        return false;
      }
      if (!term) return true;
      return (
        (t.name || "").toLowerCase().includes(term) ||
        (t.title || "").toLowerCase().includes(term) ||
        (t.bio || "").toLowerCase().includes(term) ||
        t.subjects.some((s) => s.toLowerCase().includes(term))
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => {
        const pa = a.sessionPrice === null ? Number.MAX_SAFE_INTEGER : a.sessionPrice;
        const pb = b.sessionPrice === null ? Number.MAX_SAFE_INTEGER : b.sessionPrice;
        return pa - pb;
      });
    }
    if (sortBy === "exp-desc") {
      return [...list].sort((a, b) => b.experienceYears - a.experienceYears);
    }
    return list;
  }, [poolForSubjects, selectedSubject, searchTerm, sortBy]);

  const hasActiveFilter =
    teacherType !== "all" ||
    activeCurriculum !== "all" ||
    selectedGrade !== "all" ||
    selectedSubject !== "all" ||
    searchTerm.trim() !== "" ||
    sortBy !== "default";

  const handleCurriculumChange = (val) => {
    setSelectedCurriculum(val);
    setSelectedGrade("all");
    setSelectedSubject("all");
    setShowAll(false);
  };

  const resetFilters = () => {
    setTeacherType("all");
    setSelectedCurriculum("all");
    setSelectedGrade("all");
    setSelectedSubject("all");
    setSearchTerm("");
    setSortBy("default");
    setShowAll(false);
  };

  const visibleList = showAll ? filteredTeachers : filteredTeachers.slice(0, 9);
  const privateCount = unifiedTeachers.filter((t) => t.kind === "private").length;
  const courseCount = unifiedTeachers.filter((t) => t.kind === "course").length;

  return (
    <section
      id="teachers-finder"
      className="py-14 bg-gray-50 border-b border-gray-200 scroll-mt-24"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-black mb-2">
              <Filter className="w-3.5 h-3.5" />
              ابحث عن مدرسك في ثواني
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900">
              اختر مدرسك مباشرة حسب المرحلة والصف والمادة
            </h2>
            <p className="text-gray-600 text-sm sm:text-base font-medium mt-1.5">
              كل مدرسي منصة فاهم قدامك من بره — فلتر بالمنهج، الصف الدراسي، المادة، أو ابحث بالاسم واحجز فوراً.
            </p>
          </div>

          <Link
            href="/private-lessons"
            className="text-sm font-black text-red-600 hover:text-red-700 flex items-center gap-1.5 shrink-0"
          >
            صفحة الحصص البرايفت الكاملة
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        {/* Fast Filter Panel */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-5 sm:p-6 space-y-4">
          {/* Type Switcher Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setTeacherType("all");
                  setSelectedSubject("all");
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border transition-colors ${
                  teacherType === "all"
                    ? "bg-gray-900 border-gray-900 text-white"
                    : "bg-gray-50 border-gray-200 text-gray-700 hover:border-red-300"
                }`}
              >
                كل المدرسين ({unifiedTeachers.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeacherType("private");
                  setSelectedSubject("all");
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border transition-colors flex items-center gap-1.5 ${
                  teacherType === "private"
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-gray-50 border-gray-200 text-gray-700 hover:border-red-300"
                }`}
              >
                <Video className="w-4 h-4" />
                حصص برايفت لايف ({privateCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeacherType("course");
                  setSelectedSubject("all");
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border transition-colors flex items-center gap-1.5 ${
                  teacherType === "course"
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-gray-50 border-gray-200 text-gray-700 hover:border-red-300"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                كورسات مسجلة ({courseCount})
              </button>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                مسح الفلاتر
              </button>
            )}
          </div>

          {/* 4 Instant Filter Dropdowns + Search */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            {/* Stage / Curriculum */}
            <div className="lg:col-span-3">
              <label className="block text-[11px] font-black text-gray-500 mb-1">
                المرحلة / المنهج
              </label>
              <select
                value={activeCurriculum}
                onChange={(e) => handleCurriculumChange(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-gray-900 focus:border-red-600 focus:bg-white outline-none"
              >
                <option value="all">كل المراحل والمناهج</option>
                {STUDENT_CURRICULA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Grade */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-black text-gray-500 mb-1">
                الصف الدراسي
              </label>
              <select
                value={selectedGrade}
                onChange={(e) => {
                  setSelectedGrade(e.target.value);
                  setSelectedSubject("all");
                }}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-gray-900 focus:border-red-600 focus:bg-white outline-none"
              >
                <option value="all">كل الصفوف</option>
                {availableGrades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-black text-gray-500 mb-1">
                المادة
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-gray-900 focus:border-red-600 focus:bg-white outline-none"
              >
                <option value="all">كل المواد</option>
                {availableSubjects.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name} ({s.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="lg:col-span-3">
              <label className="block text-[11px] font-black text-gray-500 mb-1">
                ابحث بالاسم أو المادة
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="مثال: مستر محمد، رياضيات..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-3 text-sm font-medium text-gray-900 focus:border-red-600 focus:bg-white outline-none"
                />
              </div>
            </div>

            {/* Sort */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-black text-gray-500 mb-1">
                الترتيب
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-900 focus:border-red-600 focus:bg-white outline-none"
              >
                <option value="default">الافتراضي</option>
                <option value="price-asc">الأقل سعراً</option>
                <option value="exp-desc">الأكثر خبرة</option>
              </select>
            </div>
          </div>

          {/* Quick Subject Chips */}
          {availableSubjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-gray-100">
              <span className="text-[11px] font-bold text-gray-400 ml-1">مواد سريعة:</span>
              <button
                type="button"
                onClick={() => setSelectedSubject("all")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  selectedSubject === "all"
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-700"
                }`}
              >
                الكل
              </button>
              {availableSubjects.slice(0, 10).map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setSelectedSubject(s.name)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 ${
                    selectedSubject === s.name
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-700"
                  }`}
                >
                  <BookOpen className="w-3 h-3" />
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-gray-600 px-1">
          <span>
            النتائج المعروضة:{" "}
            <strong className="text-red-600">{filteredTeachers.length}</strong> مدرس
            {activeCurriculum !== "all" && ` · ${getCurriculumLabel(activeCurriculum, true)}`}
            {selectedGrade !== "all" && ` · ${getGradeLabel(selectedGrade)}`}
            {selectedSubject !== "all" && ` · ${selectedSubject}`}
          </span>
        </div>

        {/* Teacher Cards Grid */}
        {unifiedTeachers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-12 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-black text-gray-900">
              جاري إضافة المدرسين على المنصة حالياً
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              يمكنك إضافتهم من لوحة الإدارة ليظهروا هنا فوراً للطلاب.
            </p>
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center space-y-3">
            <Users className="w-11 h-11 text-gray-300 mx-auto" />
            <h3 className="text-lg font-black text-gray-900">
              لا يوجد مدرسون مطابقون لهذا الفلتر حالياً
            </h3>
            <p className="text-sm text-gray-500">
              جرّب تغيير الصف أو المادة أو مسح الفلاتر لعرض كل المدرسين.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors"
            >
              عرض جميع المدرسين
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleList.map((teacher) => {
                const curriculaList = parseCurricula(teacher.curricula);
                const gradesList = parseGrades(teacher.grades);
                const isPrivate = teacher.kind === "private";

                return (
                  <div
                    key={teacher.uid}
                    className="group bg-white rounded-3xl border border-gray-200 shadow-sm hover:border-red-400 hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Big Clear Teacher Cover Image */}
                      <div className="relative aspect-[16/10] w-full bg-gray-950 overflow-hidden border-b border-gray-100">
                        {teacher.image ? (
                          <img
                            src={teacher.image}
                            alt={teacher.name}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
                            <div className="w-24 h-24 rounded-3xl bg-red-600 text-white flex items-center justify-center font-black text-5xl shadow-lg">
                              {teacher.name?.charAt(0)}
                            </div>
                          </div>
                        )}

                        {/* Subtle top gradient for badge contrast */}
                        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

                        {/* Type Badge */}
                        <span
                          className={`absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-xl shadow-md backdrop-blur-sm ${
                            isPrivate
                              ? "bg-gray-900/90 text-white border border-white/15"
                              : "bg-red-600 text-white"
                          }`}
                        >
                          {isPrivate ? (
                            <>
                              <Video className="w-3.5 h-3.5 text-red-400" />
                              برايفت · {teacher.meetingPlatform}
                            </>
                          ) : (
                            <>
                              <GraduationCap className="w-3.5 h-3.5 text-white" />
                              كورسات مسجلة
                            </>
                          )}
                        </span>
                      </div>

                      {/* Body */}
                      <div className="p-5 space-y-3.5">
                        <div>
                          <h3 className="text-xl font-black text-gray-900 truncate group-hover:text-red-600 transition-colors">
                            {teacher.name}
                          </h3>
                          <p className="text-sm font-black text-red-600 truncate mt-0.5">
                            {teacher.primarySubject || "مدرس بالمنصة"}
                          </p>
                        </div>

                        {/* Curricula & Grades Badges */}
                        {(curriculaList.length > 0 || gradesList.length > 0) && (
                          <div className="flex flex-wrap gap-1.5">
                            {curriculaList.map((cid) => (
                              <span
                                key={cid}
                                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-bold"
                              >
                                {getCurriculumLabel(cid, true)}
                              </span>
                            ))}
                            {gradesList.slice(0, 3).map((gid) => (
                              <span
                                key={gid}
                                className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold"
                              >
                                {getGradeLabel(gid)}
                              </span>
                            ))}
                            {gradesList.length > 3 && (
                              <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-bold">
                                +{gradesList.length - 3} صفوف
                              </span>
                            )}
                          </div>
                        )}

                        {teacher.bio && (
                          <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
                            {teacher.bio}
                          </p>
                        )}

                        {/* Quick Private Info */}
                        {isPrivate && (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap gap-2 text-xs font-bold text-gray-700">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                                <Clock className="w-3.5 h-3.5 text-red-600" />
                                {teacher.sessionDuration} دقيقة
                              </span>
                              {teacher.experienceYears > 0 && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                                  <Star className="w-3.5 h-3.5 text-red-600 fill-current" />
                                  خبرة {teacher.experienceYears}+ سنوات
                                </span>
                              )}
                            </div>

                            {teacher.days.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-bold text-gray-400 ml-0.5">
                                  المواعيد:
                                </span>
                                {teacher.days.slice(0, 4).map((day) => (
                                  <span
                                    key={day}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                                  >
                                    {day}
                                  </span>
                                ))}
                                {teacher.days.length > 4 && (
                                  <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                    +{teacher.days.length - 4}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Prominent Price & CTA Footer */}
                    <div className="px-5 pb-5 space-y-3">
                      {isPrivate && (
                        <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                          <span className="text-xs font-black text-gray-700">
                            سعر الحصة الواحدة
                          </span>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-black text-red-600 leading-none">
                              {teacher.sessionPrice.toLocaleString("ar-EG")}
                            </span>
                            <span className="text-xs font-black text-red-700">
                              ج.م
                            </span>
                          </div>
                        </div>
                      )}

                      <Link
                        href={teacher.href}
                        className={`w-full py-3.5 font-black text-sm rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-sm ${
                          isPrivate
                            ? "bg-red-600 hover:bg-red-700 text-white"
                            : "bg-gray-900 hover:bg-gray-800 text-white"
                        }`}
                      >
                        {isPrivate ? "عرض التفاصيل وحجز ميعاد" : "عرض الملف الشخصي والكورسات"}
                        <ArrowLeft className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredTeachers.length > 9 && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="px-7 py-3 rounded-xl bg-white border border-gray-300 hover:border-red-500 text-gray-900 hover:text-red-600 font-black text-sm transition-colors shadow-sm"
                >
                  {showAll
                    ? "عرض عدد أقل"
                    : `عرض كل المدرسين (${filteredTeachers.length})`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
