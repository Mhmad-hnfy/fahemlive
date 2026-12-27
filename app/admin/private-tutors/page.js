"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  Video,
  Key,
  Copy,
  CheckCircle2,
  Phone,
  ExternalLink,
  Presentation,
  Award,
  X,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import ImageUpload from "@/Components/ImageUpload";
import PrivateSlotsManager from "@/Components/PrivateSlotsManager";
import CurriculaSelector from "@/Components/CurriculaSelector";
import GradesSelector from "@/Components/GradesSelector";
import { getCurriculumLabel, parseCurricula, parseGrades } from "@/lib/privateSessionsHelper";

export default function AdminPrivateTutorsPage() {
  const {
    privateTutors = [],
    privateTutorSlots = [],
    privateBookings = [],
    addPrivateTutor,
    updatePrivateTutor,
    deletePrivateTutor,
  } = useGlobalStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingTutor, setEditingTutor] = useState(null);
  const [scheduleTutor, setScheduleTutor] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedCurricula, setSelectedCurricula] = useState(["egypt_thanawya"]);
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const openAddModal = () => {
    setEditingTutor(null);
    setImagePreview("");
    setSelectedCurricula(["egypt_thanawya"]);
    setSelectedGrades([]);
    setShowFormModal(true);
  };

  const openEditModal = (tutor) => {
    setEditingTutor(tutor);
    setImagePreview(tutor.image || "");
    const existing = parseCurricula(tutor.curricula);
    setSelectedCurricula(existing.length > 0 ? existing : ["egypt_thanawya"]);
    setSelectedGrades(parseGrades(tutor.grades));
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingTutor(null);
    setImagePreview("");
  };

  const handleSaveTutor = async (e) => {
    e.preventDefault();
    if (selectedCurricula.length === 0) {
      alert("يرجى اختيار منهج واحد على الأقل يدرّسه المدرس.");
      return;
    }
    const form = new FormData(e.target);

    const extraSubjectsRaw = String(form.get("extraSubjects") || "");
    const subjectsList = extraSubjectsRaw
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const highlightsRaw = String(form.get("highlights") || "");
    const highlightsList = highlightsRaw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: String(form.get("name") || "").trim(),
      title: String(form.get("title") || "").trim(),
      subject: String(form.get("subject") || "").trim(),
      subjects: subjectsList,
      curricula: selectedCurricula,
      grades: selectedGrades,
      bio: String(form.get("bio") || "").trim(),
      experienceYears: Number(form.get("experienceYears") || 0),
      sessionPrice: Number(form.get("sessionPrice") || 0),
      sessionDuration: Number(form.get("sessionDuration") || 60),
      meetingPlatform: String(form.get("meetingPlatform") || "Zoom"),
      defaultMeetingLink: String(form.get("defaultMeetingLink") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      whatsapp: String(form.get("whatsapp") || "").trim(),
      email: String(form.get("email") || "").trim(),
      password: String(form.get("password") || "").trim() || editingTutor?.password || "123456",
      highlights: highlightsList,
      status: String(form.get("status") || "نشط"),
      image: imagePreview || editingTutor?.image || "",
    };

    if (editingTutor) {
      await updatePrivateTutor(editingTutor.id, payload);
      showToast("تم تحديث بيانات مدرس البرايفت بنجاح.");
    } else {
      await addPrivateTutor(payload);
      showToast("تمت إضافة مدرس البرايفت بنجاح! يمكنك الآن تحديد مواعيده المتاحة.");
    }
    closeFormModal();
  };

  const copyLoginInfo = (tutor) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const text = `مرحباً ${tutor.name}،
رابط بوابة مدرس البرايفت: ${origin}/private-teacher/login
رقم الهاتف / اسم الدخول: ${tutor.phone || tutor.email}
كلمة المرور: ${tutor.password || "123456"}`;
    navigator.clipboard.writeText(text);
    showToast("تم نسخ بيانات دخول مدرس البرايفت!");
  };

  const filteredTutors = privateTutors.filter((t) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      (t.name || "").toLowerCase().includes(term) ||
      (t.subject || "").toLowerCase().includes(term) ||
      (t.phone || "").includes(term)
    );
  });

  return (
    <div className="space-y-6 pb-12" dir="rtl">
      {toastMsg && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-white/10">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="font-bold text-sm">{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
            <Presentation className="w-8 h-8 text-red-600" />
            مدرسي الحصص البرايفت (لايف / Zoom)
          </h1>
          <p className="text-slate-500 mt-1.5 font-medium text-sm">
            قسم مستقل لإدارة مدرسي الحصص الفردية المباشرة، أسعار الحصص، المواعيد المتاحة، وحسابات بوابتهم الخاصة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/private-lessons"
            target="_blank"
            className="px-4 py-2.5 bg-white border border-slate-200 hover:border-[#DC2626] text-slate-700 font-bold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-all"
          >
            <ExternalLink className="w-4 h-4 text-[#DC2626]" />
            صفحة الحجز للطلاب
          </Link>
          <Link
            href="/private-teacher/login"
            target="_blank"
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl flex items-center gap-2 transition-all"
          >
            <ExternalLink className="w-4 h-4 text-[#111827]" />
            بوابة مدرس البرايفت
          </Link>
          <button
            onClick={openAddModal}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            إضافة مدرس برايفت
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث باسم المدرس، المادة، الهاتف..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pr-10 pl-3 text-sm focus:border-[#DC2626] outline-none"
          />
        </div>
        <div className="text-xs font-black text-slate-500">
          إجمالي المدرسين: <span className="text-[#111827]">{privateTutors.length}</span>
        </div>
      </div>

      {/* Tutors Grid */}
      {filteredTutors.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-14 text-center">
          <Presentation className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-black text-slate-700">لا يوجد مدرسين برايفت حتى الآن</h3>
          <p className="text-sm text-slate-400 mt-1 mb-5">
            اضغط على "إضافة مدرس برايفت" لإضافة أول مدرس وتحديد سعر الحصة ومواعيده المتاحة.
          </p>
          <button
            onClick={openAddModal}
            className="px-6 py-3 bg-[#DC2626] text-white font-black text-sm rounded-xl shadow-md"
          >
            إضافة أول مدرس الآن
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTutors.map((tutor) => {
            const slotsCount = privateTutorSlots.filter(
              (s) => Number(s.tutorId) === Number(tutor.id) && s.isActive !== false
            ).length;
            const bookingsCount = privateBookings.filter(
              (b) => Number(b.tutorId) === Number(tutor.id)
            ).length;

            return (
              <div
                key={tutor.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div className="p-5 space-y-4">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {tutor.image ? (
                        <img
                          src={tutor.image}
                          alt={tutor.name}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#DC2626]/40 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[#111827] text-white flex items-center justify-center font-black text-2xl shrink-0">
                          {tutor.name?.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-black text-slate-900 truncate">{tutor.name}</h3>
                        </div>
                        <p className="text-xs font-bold text-[#DC2626] truncate">{tutor.subject}</p>
                        {tutor.title && (
                          <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                            {tutor.title}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditModal(tutor)}
                        className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
                        title="تعديل"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`هل تريد حذف "${tutor.name}" وجميع مواعيده؟`)) {
                            deletePrivateTutor(tutor.id);
                          }
                        }}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    <span
                      className={`px-2.5 py-1 rounded-lg ${
                        tutor.status === "نشط"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tutor.status || "نشط"}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#DC2626]/15 text-[#B91C1C]">
                      {Number(tutor.sessionPrice || 0).toLocaleString("ar-EG")} ج.م / الحصة
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#111827]" />
                      {tutor.sessionDuration || 60} دقيقة
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" />
                      {tutor.meetingPlatform || "Zoom"}
                    </span>
                  </div>

                  {parseCurricula(tutor.curricula).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {parseCurricula(tutor.curricula).map((cid) => (
                        <span
                          key={cid}
                          className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 text-[11px] font-bold border border-gray-200"
                        >
                          {getCurriculumLabel(cid, true)}
                        </span>
                      ))}
                    </div>
                  )}

                  {tutor.bio && (
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{tutor.bio}</p>
                  )}

                  {/* Stats & Credentials */}
                  <div className="bg-slate-50 rounded-2xl p-3 space-y-2 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#DC2626]" />
                        المواعيد المتاحة: <strong className="text-slate-900">{slotsCount}</strong>
                      </span>
                      <span>
                        الحجوزات: <strong className="text-[#111827]">{bookingsCount}</strong>
                      </span>
                    </div>
                    {tutor.phone && (
                      <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-200/70">
                        <span className="flex items-center gap-1" dir="ltr">
                          <Phone className="w-3 h-3" /> {tutor.phone}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <Key className="w-3 h-3 text-amber-500" /> {tutor.password || "123456"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 pt-0 flex gap-2">
                  <button
                    onClick={() => setScheduleTutor(tutor)}
                    className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-4 h-4" />
                    إدارة المواعيد المتاحة
                  </button>
                  <button
                    onClick={() => copyLoginInfo(tutor)}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1"
                    title="نسخ بيانات الدخول"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Tutor Modal */}
      {showFormModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
                <Award className="w-7 h-7 text-[#DC2626]" />
                {editingTutor ? "تعديل بيانات مدرس البرايفت" : "إضافة مدرس برايفت جديد"}
              </h2>
              <button
                onClick={closeFormModal}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTutor} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">صورة المدرس</label>
                <ImageUpload value={imagePreview} onChange={setImagePreview} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    اسم المدرس *
                  </label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={editingTutor?.name || ""}
                    placeholder="مثال: م. عمر عبد الله"
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    اللقب / المؤهل العلمي
                  </label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={editingTutor?.title || ""}
                    placeholder="مثال: مدرس أول رياضيات — ثانوي عام وبكالوريا ودول الخليج"
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-red-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    المادة الأساسية *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    defaultValue={editingTutor?.subject || ""}
                    placeholder="مثال: الرياضيات، الفيزياء، الكيمياء..."
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    مواد أو فروع إضافية (افصل بفاصلة ،)
                  </label>
                  <input
                    type="text"
                    name="extraSubjects"
                    defaultValue={
                      Array.isArray(editingTutor?.subjects) ? editingTutor.subjects.join("، ") : ""
                    }
                    placeholder="مثال: جبر وهندسة فراغية، تفاضل وتكامل"
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    سعر الحصة البرايفت (ج.م) *
                  </label>
                  <input
                    type="number"
                    name="sessionPrice"
                    min="0"
                    defaultValue={editingTutor?.sessionPrice ?? 200}
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm font-bold focus:border-[#DC2626] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    مدة الحصة (بالدقائق)
                  </label>
                  <select
                    name="sessionDuration"
                    defaultValue={editingTutor?.sessionDuration || 60}
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm font-bold focus:border-[#DC2626] outline-none"
                  >
                    <option value={45}>45 دقيقة</option>
                    <option value={60}>60 دقيقة (ساعة)</option>
                    <option value={90}>90 دقيقة (ساعة ونصف)</option>
                    <option value={120}>120 دقيقة (ساعتان)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    منصة اللايف ميتنج
                  </label>
                  <select
                    name="meetingPlatform"
                    defaultValue={editingTutor?.meetingPlatform || "Zoom"}
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm font-bold focus:border-[#DC2626] outline-none"
                  >
                    <option value="Zoom">Zoom</option>
                    <option value="Google Meet">Google Meet</option>
                    <option value="Zoom / Google Meet">Zoom أو Google Meet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    سنوات الخبرة
                  </label>
                  <input
                    type="number"
                    name="experienceYears"
                    min="0"
                    defaultValue={editingTutor?.experienceYears ?? 3}
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رابط الميتنج الافتراضي الثابت (اختياري — لتسهيل التأكيد السريع)
                  </label>
                  <input
                    type="url"
                    name="defaultMeetingLink"
                    defaultValue={editingTutor?.defaultMeetingLink || ""}
                    placeholder="https://zoom.us/j/..."
                    dir="ltr"
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm font-mono focus:border-[#DC2626] outline-none"
                  />
                </div>
              </div>

              <div>
                <CurriculaSelector
                  selected={selectedCurricula}
                  onChange={setSelectedCurricula}
                />
              </div>

              <div>
                <GradesSelector
                  selectedCurricula={selectedCurricula}
                  selectedGrades={selectedGrades}
                  onChange={setSelectedGrades}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  نبذة تفصيلية عن المدرس وطريقة الشرح *
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  defaultValue={editingTutor?.bio || ""}
                  placeholder="اكتب نبذة شاملة عن خبرات المدرس وأسلوب الشرح والمتابعة..."
                  required
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  مميزات الحصة مع المدرس (كل ميزة في سطر)
                </label>
                <textarea
                  name="highlights"
                  rows={3}
                  defaultValue={
                    Array.isArray(editingTutor?.highlights)
                      ? editingTutor.highlights.join("\n")
                      : "شرح مبسط من الصفر حتى الإتقان\nملزمة PDF بعد كل حصة\nحل امتحانات السنوات السابقة"
                  }
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                />
              </div>

              {/* Login & Contact Credentials */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center gap-2 text-sm font-black text-gray-900">
                  <Key className="w-4 h-4 text-red-600" />
                  بيانات التواصل ودخول بوابة مدرس البرايفت (/private-teacher)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      رقم الهاتف (اسم الدخول) *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      defaultValue={editingTutor?.phone || ""}
                      placeholder="010XXXXXXXX"
                      dir="ltr"
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm font-mono focus:border-[#DC2626] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      كلمة المرور *
                    </label>
                    <input
                      type="text"
                      name="password"
                      defaultValue={editingTutor?.password || "123456"}
                      dir="ltr"
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm font-mono focus:border-[#DC2626] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      رقم الواتساب للتنسيق (اختياري)
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      defaultValue={editingTutor?.whatsapp || ""}
                      placeholder="010XXXXXXXX"
                      dir="ltr"
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm font-mono focus:border-[#DC2626] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">الحالة</label>
                    <select
                      name="status"
                      defaultValue={editingTutor?.status || "نشط"}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm font-bold focus:border-[#DC2626] outline-none"
                    >
                      <option value="نشط">نشط (يظهر للطلاب)</option>
                      <option value="معلق">معلق (مخفي مؤقتاً)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-6 py-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm"
                >
                  {editingTutor ? "حفظ التعديلات" : "إضافة المدرس"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {scheduleTutor && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-[#DC2626]" />
                  المواعيد المتاحة — {scheduleTutor.name}
                </h2>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  مادة {scheduleTutor.subject} • مدة الحصة {scheduleTutor.sessionDuration || 60} دقيقة
                </p>
              </div>
              <button
                onClick={() => setScheduleTutor(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <PrivateSlotsManager tutor={scheduleTutor} />
          </div>
        </div>
      )}
    </div>
  );
}
