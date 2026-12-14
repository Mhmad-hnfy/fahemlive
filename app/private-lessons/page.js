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
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  STUDENT_CURRICULA,
  getCurriculumLabel,
  getDayName,
  parseCurricula,
  tutorMatchesCurriculum,
} from "@/lib/privateSessionsHelper";
import StudentPrivateBookingsList from "@/Components/StudentPrivateBookingsList";

function PrivateLessonsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "bookings" ? "bookings" : "tutors";
  const subjectFromUrl = searchParams.get("subject") || "";
  const curriculumFromUrl = searchParams.get("curriculum") || "";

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
  const [selectedSubject, setSelectedSubject] = useState(subjectFromUrl);
  const [showAllTutors, setShowAllTutors] = useState(false);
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
    if (subjectFromUrl) {
      setSelectedSubject(subjectFromUrl);
      setShowAllTutors(false);
    }
  }, [subjectFromUrl]);

  const activeTutors = useMemo(
    () => privateTutors.filter((t) => (t.status || "نشط") === "نشط"),
    [privateTutors]
  );

  // Tutors filtered by student's chosen curriculum first
  const curriculumTutors = useMemo(() => {
    return activeTutors.filter((t) => tutorMatchesCurriculum(t, activeCurriculum));
  }, [activeTutors, activeCurriculum]);

  // Subject cards built ONLY from tutors who teach the selected curriculum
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

  // Reset selectedSubject if it has no tutors under newly chosen curriculum
  useEffect(() => {
    if (selectedSubject && !subjectCards.some((s) => s.name === selectedSubject)) {
      setSelectedSubject("");
    }
  }, [activeCurriculum, subjectCards, selectedSubject]);

  const filteredTutors = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    // If user picked a specific curriculum (e.g. gulf or egypt_thanawya) and hasn't picked a subject yet,
    // wait for subject selection unless they clicked "show all" or searched
    if (!selectedSubject && !showAllTutors && !term) {
      return [];
    }

    const list = curriculumTutors.filter((t) => {
      const tutorSubjects = [
        t.subject,
        ...(Array.isArray(t.subjects) ? t.subjects : []),
      ]
        .filter(Boolean)
        .map((s) => String(s).trim());

      if (selectedSubject && !tutorSubjects.includes(selectedSubject)) {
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
  }, [curriculumTutors, selectedSubject, showAllTutors, searchTerm, sortBy]);

  const handleSelectCurriculum = (id) => {
    setActiveCurriculum(id);
    setSelectedCurriculum(id);
    setShowAllTutors(false);
  };

  const handleSelectSubject = (subName) => {
    setSelectedSubject(subName);
    setShowAllTutors(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-8 pb-24" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Clean Editorial Banner */}
        <section className="rounded-3xl bg-gray-900 text-white p-7 sm:p-11 border border-gray-800 shadow-sm">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-bold">
              <Video className="w-4 h-4 text-red-400" />
              منصة فاهم — حصص برايفت لايف (Zoom / Google Meet)
            </div>
            <h1 className="text-2xl sm:text-4xl font-black leading-tight">
              اختر منهجك والمادة ليظهر لك مدرسوها المتخصصون
            </h1>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed font-medium">
              سواء كنت طالب في المرحلة الإعدادية، ثانوي عام في مصر، نظام البكالوريا، طالب في دول الخليج، أو طالب جامعي —
              حدد مسارك أولاً ثم اختر المادة لتظهر لك نخبة المدرسين المتخصصين في منهجك.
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
              اختيار المنهج والمادة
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
          <div className="space-y-8">
            {/* Step 1: Student Curriculum / Track Selector */}
            <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-red-600 text-white text-xs font-black flex items-center justify-center">
                      1
                    </span>
                    أنت طالب إيه؟ (اختر منهجك الدراسي)
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                    المدرسين والمواد اللي هتظهر لك بعد الاختيار هتكون مخصصة لمنهجك فقط.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectCurriculum("all")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    activeCurriculum === "all"
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:border-red-300"
                  }`}
                >
                  عرض جميع المناهج ({activeTutors.length})
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {STUDENT_CURRICULA.map((c) => {
                  const isSelected = activeCurriculum === c.id;
                  const countForCurriculum = activeTutors.filter((t) =>
                    tutorMatchesCurriculum(t, c.id)
                  ).length;

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCurriculum(c.id)}
                      className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 ${
                        isSelected
                          ? "bg-red-600 border-red-600 text-white shadow-sm"
                          : "bg-gray-50 border-gray-200 text-gray-900 hover:border-red-300 hover:bg-red-50/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <GraduationCap
                          className={`w-5 h-5 ${isSelected ? "text-white" : "text-red-600"}`}
                        />
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-white text-gray-600 border border-gray-200"
                          }`}
                        >
                          {countForCurriculum} مدرس
                        </span>
                      </div>
                      <div>
                        <span className="text-sm font-black block">{c.label}</span>
                        <span
                          className={`text-[11px] font-medium block mt-0.5 ${
                            isSelected ? "text-red-100" : "text-gray-500"
                          }`}
                        >
                          {c.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Subject Picker */}
            <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-red-600 text-white text-xs font-black flex items-center justify-center">
                      2
                    </span>
                    اختر المادة التي تريد فيها حصة برايفت
                    {activeCurriculum !== "all" && (
                      <span className="text-sm font-bold text-red-600">
                        ({getCurriculumLabel(activeCurriculum, true)})
                      </span>
                    )}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                    بمجرد اختيار المادة سيظهر لك كل المدرسين المتاحين لهذه المادة ضمن منهجك.
                  </p>
                </div>

                {curriculumTutors.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubject("");
                      setShowAllTutors(true);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      !selectedSubject && showAllTutors
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:border-red-300"
                    }`}
                  >
                    عرض كل مدرسي{" "}
                    {activeCurriculum === "all"
                      ? "المنصة"
                      : getCurriculumLabel(activeCurriculum, true)}{" "}
                    ({curriculumTutors.length})
                  </button>
                )}
              </div>

              {subjectCards.length === 0 ? (
                <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-8 text-center text-sm font-bold text-gray-500">
                  لا توجد مواد مضافة لهذا المسار حالياً. جرّب اختيار مسار آخر أو عرض جميع المناهج.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {subjectCards.map((sub) => {
                    const isSelected = selectedSubject === sub.name;
                    return (
                      <button
                        key={sub.name}
                        type="button"
                        onClick={() => handleSelectSubject(sub.name)}
                        className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 ${
                          isSelected
                            ? "bg-gray-900 border-gray-900 text-white shadow-sm"
                            : "bg-gray-50 border-gray-200 text-gray-900 hover:border-red-300 hover:bg-red-50/40"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <BookOpen
                            className={`w-5 h-5 ${isSelected ? "text-red-400" : "text-red-600"}`}
                          />
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              isSelected
                                ? "bg-white/15 text-white"
                                : "bg-white text-gray-600 border border-gray-200"
                            }`}
                          >
                            {sub.count} مدرس
                          </span>
                        </div>
                        <span className="text-sm font-black block">{sub.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Search & Sort Bar */}
              <div className="pt-3 border-t border-gray-100 flex flex-col md:flex-row gap-3 justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="أو ابحث باسم المدرس أو المادة..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-10 pl-4 text-sm font-medium text-gray-900 focus:border-red-600 focus:bg-white outline-none"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-800 focus:border-red-600 outline-none"
                >
                  <option value="default">الترتيب الافتراضي</option>
                  <option value="price-asc">الأقل سعراً للحصة</option>
                  <option value="exp-desc">الأكثر خبرة</option>
                </select>
              </div>
            </section>

            {/* Step 3: Teachers for the Selected Curriculum & Subject */}
            {!selectedSubject && !showAllTutors && !searchTerm.trim() ? (
              <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center shadow-sm space-y-3">
                <Users className="w-11 h-11 text-red-600/50 mx-auto" />
                <h3 className="text-lg font-black text-gray-900">
                  اختر المادة من الخطوة (2) لعرض المدرسين المتخصصين
                </h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  سيظهر لك هنا المدرسون الذين يدرّسون منهجك والمادة التي اخترتها مع الأسعار والمواعيد
                  المتاحة للحجز.
                </p>
              </div>
            ) : filteredTutors.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm">
                <BookOpen className="w-11 h-11 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-black text-gray-900">
                  لا يوجد مدرسون مطابقون لاختيارك حالياً
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  جرّب اختيار مادة أخرى أو تغيير المسار الدراسي.
                </p>
              </div>
            ) : (
              <section className="space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-gray-900 text-white text-xs font-black flex items-center justify-center">
                      3
                    </span>
                    {selectedSubject
                      ? `مدرسو مادة ${selectedSubject}`
                      : "المدرسون المتاحون"}{" "}
                    {activeCurriculum !== "all" && `— ${getCurriculumLabel(activeCurriculum, true)}`}
                    <span className="text-sm font-bold text-red-600">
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

                    return (
                      <div
                        key={tutor.id}
                        className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-red-300 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="bg-gray-900 px-5 py-4 flex items-center justify-between text-white">
                            <span className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold flex items-center gap-1.5">
                              <Video className="w-3.5 h-3.5 text-red-400" />
                              {tutor.meetingPlatform || "Zoom"}
                            </span>
                            <span className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-black">
                              {Number(tutor.sessionPrice || 0).toLocaleString("ar-EG")} ج.م / الحصة
                            </span>
                          </div>

                          <div className="p-5 space-y-4">
                            <div className="flex items-center gap-3.5">
                              {tutor.image ? (
                                <img
                                  src={tutor.image}
                                  alt={tutor.name}
                                  className="w-16 h-16 rounded-2xl object-cover border border-gray-200 shrink-0"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-2xl bg-red-600 text-white flex items-center justify-center font-black text-2xl shrink-0">
                                  {tutor.name?.charAt(0)}
                                </div>
                              )}
                              <div className="min-w-0">
                                <h3 className="text-lg font-black text-gray-900 truncate group-hover:text-red-600 transition-colors">
                                  {tutor.name}
                                </h3>
                                <p className="text-xs font-bold text-red-600 truncate">
                                  {tutor.subject}
                                </p>
                              </div>
                            </div>

                            {tutorCurricula.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {tutorCurricula.map((cid) => (
                                  <span
                                    key={cid}
                                    className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-[11px] font-bold"
                                  >
                                    {getCurriculumLabel(cid, true)}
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
                              <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                                {tutor.bio}
                              </p>
                            )}

                            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                              <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5 flex items-center gap-2 text-gray-800">
                                <Clock className="w-4 h-4 text-red-600" />
                                <span>{tutor.sessionDuration || 60} دقيقة</span>
                              </div>
                              <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5 flex items-center gap-2 text-gray-800">
                                <Star className="w-4 h-4 text-red-600 fill-current" />
                                <span>خبرة {tutor.experienceYears || 1}+ سنوات</span>
                              </div>
                            </div>

                            <div>
                              <p className="text-[11px] font-bold text-gray-400 mb-1.5">
                                المواعيد المتاحة أسبوعياً:
                              </p>
                              {uniqueDays.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {uniqueDays.map((day) => (
                                    <span
                                      key={day}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold"
                                    >
                                      {day}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-xs font-bold text-gray-400">
                                  يتم تحديث المواعيد قريباً
                                </span>
                              )}
                            </div>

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

                        <div className="px-5 pb-5">
                          <Link
                            href={`/private-lessons/${tutor.id}`}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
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
