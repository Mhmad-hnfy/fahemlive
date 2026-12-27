"use client";

import React, { useMemo, useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Video,
  Calendar,
  Clock,
  Search,
  Award,
  CheckCircle2,
  ArrowLeft,
  BookOpen,
  Star,
  Users,
  GraduationCap,
  RotateCcw,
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
import StudentPrivateBookingsList from "@/Components/StudentPrivateBookingsList";

function PrivateLessonsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "bookings" ? "bookings" : "tutors";
  const subjectFromUrl = searchParams.get("subject") || "";
  const curriculumFromUrl = searchParams.get("curriculum") || "";
  const gradeFromUrl = searchParams.get("grade") || "";

  const {
    privateTutors = [],
    privateTutorSlots = [],
    selectedCurriculum,
    setSelectedCurriculum,
  } = useGlobalStore();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeCurriculum, setActiveCurriculum] = useState(
    curriculumFromUrl || (selectedCurriculum && selectedCurriculum !== "all" ? selectedCurriculum : "all")
  );
  const [selectedGrade, setSelectedGrade] = useState(gradeFromUrl || "all");
  const [selectedSubject, setSelectedSubject] = useState(subjectFromUrl || "all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    if (curriculumFromUrl) {
      setActiveCurriculum(curriculumFromUrl);
      setSelectedCurriculum(curriculumFromUrl);
    } else if (selectedCurriculum && selectedCurriculum !== "all") {
      setActiveCurriculum(selectedCurriculum);
    }
  }, [curriculumFromUrl, selectedCurriculum]);

  useEffect(() => {
    if (subjectFromUrl) setSelectedSubject(subjectFromUrl);
  }, [subjectFromUrl]);

  useEffect(() => {
    if (gradeFromUrl) setSelectedGrade(gradeFromUrl);
  }, [gradeFromUrl]);

  const activeTutors = useMemo(
    () => privateTutors.filter((t) => (t.status || "نشط") === "نشط"),
    [privateTutors]
  );

  const availableGrades = useMemo(
    () => getGradesForCurriculum(activeCurriculum),
    [activeCurriculum]
  );

  const curriculumTutors = useMemo(() => {
    return activeTutors.filter(
      (t) =>
        tutorMatchesCurriculum(t, activeCurriculum) &&
        tutorMatchesGrade(t, selectedGrade)
    );
  }, [activeTutors, activeCurriculum, selectedGrade]);

  const subjectCards = useMemo(() => {
    const map = new Map();
    curriculumTutors.forEach((t) => {
      const list = [t.subject, ...(Array.isArray(t.subjects) ? t.subjects : [])].filter(Boolean);
      const unique = new Set(list.map((s) => String(s).trim()));
      unique.forEach((sub) => {
        map.set(sub, (map.get(sub) || 0) + 1);
      });
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [curriculumTutors]);

  useEffect(() => {
    if (
      selectedSubject !== "all" &&
      !subjectCards.some((s) => s.name === selectedSubject)
    ) {
      setSelectedSubject("all");
    }
  }, [activeCurriculum, selectedGrade, subjectCards, selectedSubject]);

  const filteredTutors = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const list = curriculumTutors.filter((t) => {
      const tutorSubjects = [
        t.subject,
        ...(Array.isArray(t.subjects) ? t.subjects : []),
      ]
        .filter(Boolean)
        .map((s) => String(s).trim());

      if (selectedSubject !== "all" && !tutorSubjects.includes(selectedSubject)) {
        return false;
      }

      if (!term) return true;
      return (
        (t.name || "").toLowerCase().includes(term) ||
        (t.title || "").toLowerCase().includes(term) ||
        (t.bio || "").toLowerCase().includes(term) ||
        tutorSubjects.some((s) => s.toLowerCase().includes(term))
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.sessionPrice || 0) - Number(b.sessionPrice || 0));
    }
    if (sortBy === "exp-desc") {
      return [...list].sort(
        (a, b) => Number(b.experienceYears || 0) - Number(a.experienceYears || 0)
      );
    }
    return list;
  }, [curriculumTutors, selectedSubject, searchTerm, sortBy]);

  const handleSelectCurriculum = (id) => {
    setActiveCurriculum(id);
    setSelectedCurriculum(id);
    setSelectedGrade("all");
    setSelectedSubject("all");
  };

  const resetFilters = () => {
    setActiveCurriculum("all");
    setSelectedCurriculum("all");
    setSelectedGrade("all");
    setSelectedSubject("all");
    setSearchTerm("");
    setSortBy("default");
  };

  const hasFilter =
    activeCurriculum !== "all" ||
    selectedGrade !== "all" ||
    selectedSubject !== "all" ||
    searchTerm.trim() !== "" ||
    sortBy !== "default";

  return (
    <main className="min-h-screen bg-gray-50 pt-8 pb-24" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Clean Editorial Banner */}
        <section className="rounded-3xl bg-gray-900 text-white p-6 sm:p-10 border border-gray-800 shadow-sm">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-bold">
              <Video className="w-4 h-4 text-red-400" />
              منصة فاهم — حصص برايفت لايف (Zoom / Google Meet)
            </div>
            <h1 className="text-2xl sm:text-4xl font-black leading-tight">
              مدرسو الحصص البرايفت أمامك مباشرةً
            </h1>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed font-medium">
              فلتر حسب المرحلة أو الصف الدراسي أو المادة — أو ابحث باسم المدرس واحجز ميعادك فوراً.
            </p>
          </div>
        </section>

        {/* Top Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm">
            <button
              onClick={() => setActiveTab("tutors")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 ${
                activeTab === "tutors"
                  ? "bg-red-600 text-white"
                  : "text-gray-700 hover:text-red-600"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              جميع المدرسين ({activeTutors.length})
            </button>
            <button
              onClick={() => setActiveTab("bookings")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 ${
                activeTab === "bookings"
                  ? "bg-red-600 text-white"
                  : "text-gray-700 hover:text-red-600"
              }`}
            >
              <Calendar className="w-4 h-4" />
              حجوزاتي ومواعيدي
            </button>
          </div>

          <Link
            href="/private-teacher/login"
            className="text-xs font-bold text-gray-700 hover:text-red-600 transition-colors"
          >
            دخول بوابة مدرس البرايفت &larr;
          </Link>
        </div>

        {activeTab === "bookings" ? (
          <StudentPrivateBookingsList />
        ) : (
          <div className="space-y-6">
            {/* Compact Instant Filter Bar */}
            <section className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
              {/* Stage Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectCurriculum("all")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-colors ${
                      activeCurriculum === "all"
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:border-red-300"
                    }`}
                  >
                    كل المناهج ({activeTutors.length})
                  </button>
                  {STUDENT_CURRICULA.map((c) => {
                    const isSelected = activeCurriculum === c.id;
                    const count = activeTutors.filter((t) =>
                      tutorMatchesCurriculum(t, c.id)
                    ).length;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleSelectCurriculum(c.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-colors flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-red-600 border-red-600 text-white"
                            : "bg-gray-50 border-gray-200 text-gray-800 hover:border-red-300"
                        }`}
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{c.shortLabel}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            isSelected ? "bg-white/20 text-white" : "bg-white text-gray-600"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {hasFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    مسح الفلاتر
                  </button>
                )}
              </div>

              {/* Grade, Subject, Search, Sort */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-2 border-t border-gray-100">
                <div className="lg:col-span-3">
                  <label className="block text-[11px] font-black text-gray-500 mb-1">
                    الصف الدراسي
                  </label>
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value)}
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

                <div className="lg:col-span-3">
                  <label className="block text-[11px] font-black text-gray-500 mb-1">
                    المادة الدراسية
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-gray-900 focus:border-red-600 focus:bg-white outline-none"
                  >
                    <option value="all">كل المواد</option>
                    {subjectCards.map((sub) => (
                      <option key={sub.name} value={sub.name}>
                        {sub.name} ({sub.count})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-4">
                  <label className="block text-[11px] font-black text-gray-500 mb-1">
                    ابحث باسم المدرس أو المادة
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="اكتب اسم المدرس أو المادة..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-10 pl-4 text-sm font-medium text-gray-900 focus:border-red-600 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-black text-gray-500 mb-1">
                    الترتيب
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-800 focus:border-red-600 outline-none"
                  >
                    <option value="default">الافتراضي</option>
                    <option value="price-asc">الأقل سعراً</option>
                    <option value="exp-desc">الأكثر خبرة</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Instant Results */}
            {filteredTutors.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm space-y-3">
                <Users className="w-11 h-11 text-gray-300 mx-auto" />
                <h3 className="text-lg font-black text-gray-900">
                  لا يوجد مدرسون مطابقون لاختيارك حالياً
                </h3>
                <p className="text-sm text-gray-500">
                  جرّب تغيير الصف أو المادة أو عرض جميع المناهج.
                </p>
                {hasFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl"
                  >
                    عرض جميع المدرسين
                  </button>
                )}
              </div>
            ) : (
              <section className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 px-1">
                  <h2 className="text-lg sm:text-xl font-black text-gray-900">
                    {selectedSubject !== "all"
                      ? `مدرسو مادة ${selectedSubject}`
                      : "المدرسون المتاحون"}{" "}
                    {activeCurriculum !== "all" && `— ${getCurriculumLabel(activeCurriculum, true)}`}
                    {selectedGrade !== "all" && ` — ${getGradeLabel(selectedGrade)}`}
                    <span className="text-sm font-bold text-red-600 mr-2">
                      ({filteredTutors.length})
                    </span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTutors.map((tutor) => {
                    const activeSlots = privateTutorSlots.filter(
                      (s) => Number(s.tutorId) === Number(tutor.id) && s.isActive !== false
                    );
                    const uniqueDays = Array.from(
                      new Set(activeSlots.map((s) => getDayName(s.dayOfWeek)).filter(Boolean))
                    );
                    const tutorCurricula = parseCurricula(tutor.curricula);
                    const tutorGrades = parseGrades(tutor.grades);

                    return (
                      <div
                        key={tutor.id}
                        className="group bg-white rounded-3xl border border-gray-200 shadow-sm hover:border-red-400 hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          {/* Big Clear Teacher Cover Image */}
                          <div className="relative aspect-[16/10] w-full bg-gray-950 overflow-hidden border-b border-gray-100">
                            {tutor.image ? (
                              <img
                                src={tutor.image}
                                alt={tutor.name}
                                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
                                <div className="w-24 h-24 rounded-3xl bg-red-600 text-white flex items-center justify-center font-black text-5xl shadow-lg">
                                  {tutor.name?.charAt(0)}
                                </div>
                              </div>
                            )}

                            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

                            <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900/90 text-white border border-white/15 text-xs font-black shadow-md backdrop-blur-sm">
                              <Video className="w-3.5 h-3.5 text-red-400" />
                              برايفت · {tutor.meetingPlatform || "Zoom"}
                            </span>
                          </div>

                          <div className="p-5 space-y-3.5">
                            <div>
                              <h3 className="text-xl font-black text-gray-900 truncate group-hover:text-red-600 transition-colors">
                                {tutor.name}
                              </h3>
                              <p className="text-sm font-black text-red-600 truncate mt-0.5">
                                {tutor.subject}
                              </p>
                            </div>

                            {(tutorCurricula.length > 0 || tutorGrades.length > 0) && (
                              <div className="flex flex-wrap gap-1.5">
                                {tutorCurricula.map((cid) => (
                                  <span
                                    key={cid}
                                    className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-bold"
                                  >
                                    {getCurriculumLabel(cid, true)}
                                  </span>
                                ))}
                                {tutorGrades.map((gid) => (
                                  <span
                                    key={gid}
                                    className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold"
                                  >
                                    {getGradeLabel(gid)}
                                  </span>
                                ))}
                              </div>
                            )}

                            {tutor.title && (
                              <p className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
                                <Award className="w-4 h-4 text-red-600 shrink-0" />
                                {tutor.title}
                              </p>
                            )}

                            {tutor.bio && (
                              <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                                {tutor.bio}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-2 text-xs font-bold text-gray-700">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                                <Clock className="w-3.5 h-3.5 text-red-600" />
                                {tutor.sessionDuration || 60} دقيقة
                              </span>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                                <Star className="w-3.5 h-3.5 text-red-600 fill-current" />
                                خبرة {tutor.experienceYears || 1}+ سنوات
                              </span>
                            </div>

                            {uniqueDays.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-bold text-gray-400 ml-0.5">
                                  المواعيد:
                                </span>
                                {uniqueDays.map((day) => (
                                  <span
                                    key={day}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                                  >
                                    {day}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs font-bold text-gray-400 block">
                                يتم تحديث المواعيد قريباً
                              </span>
                            )}

                            {Array.isArray(tutor.highlights) && tutor.highlights.length > 0 && (
                              <ul className="space-y-1">
                                {tutor.highlights.slice(0, 2).map((hl, idx) => (
                                  <li
                                    key={idx}
                                    className="text-xs text-gray-600 font-medium flex items-center gap-1.5"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    <span className="truncate">{hl}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>

                        {/* Prominent Price & CTA Footer */}
                        <div className="px-5 pb-5 space-y-3">
                          <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                            <span className="text-xs font-black text-gray-700">
                              سعر الحصة الواحدة
                            </span>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-2xl font-black text-red-600 leading-none">
                                {Number(tutor.sessionPrice || 0).toLocaleString("ar-EG")}
                              </span>
                              <span className="text-xs font-black text-red-700">
                                ج.م
                              </span>
                            </div>
                          </div>

                          <Link
                            href={`/private-lessons/${tutor.id}`}
                            className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                          >
                            عرض التفاصيل وحجز ميعاد
                            <ArrowLeft className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function PrivateLessonsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <PrivateLessonsContent />
    </Suspense>
  );
}
