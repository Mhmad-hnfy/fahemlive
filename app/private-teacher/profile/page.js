"use client";

import React, { useState, useEffect } from "react";
import { UserCog, CheckCircle2, Save } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import ImageUpload from "@/Components/ImageUpload";
import CurriculaSelector from "@/Components/CurriculaSelector";
import { parseCurricula } from "@/lib/privateSessionsHelper";

export default function PrivateTeacherProfilePage() {
  const { currentPrivateTutor, privateTutors = [], updatePrivateTutor } = useGlobalStore();
  const liveTutor =
    privateTutors.find((t) => Number(t.id) === Number(currentPrivateTutor?.id)) ||
    currentPrivateTutor;

  const [imagePreview, setImagePreview] = useState(liveTutor?.image || "");
  const [selectedCurricula, setSelectedCurricula] = useState(() =>
    parseCurricula(liveTutor?.curricula)
  );
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    if (liveTutor?.image) {
      setImagePreview(liveTutor.image);
    }
    const parsed = parseCurricula(liveTutor?.curricula);
    if (parsed.length > 0) setSelectedCurricula(parsed);
  }, [liveTutor?.image, liveTutor?.curricula]);

  if (!liveTutor) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);

    const highlightsList = String(form.get("highlights") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const subjectsList = String(form.get("extraSubjects") || "")
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    await updatePrivateTutor(liveTutor.id, {
      title: String(form.get("title") || "").trim(),
      subjects: subjectsList,
      curricula: selectedCurricula,
      sessionPrice: Number(form.get("sessionPrice") || 0),
      sessionDuration: Number(form.get("sessionDuration") || 60),
      meetingPlatform: String(form.get("meetingPlatform") || "Zoom"),
      defaultMeetingLink: String(form.get("defaultMeetingLink") || "").trim(),
      whatsapp: String(form.get("whatsapp") || "").trim(),
      bio: String(form.get("bio") || "").trim(),
      highlights: highlightsList,
      image: imagePreview || liveTutor.image || "",
    });

    setToastMsg("تم حفظ تحديثات ملفك الشخصي بنجاح!");
    setTimeout(() => setToastMsg(""), 3500);
  };

  return (
    <div className="space-y-6 pb-12 max-w-3xl" dir="rtl">
      {toastMsg && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-white/10">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="font-bold text-sm">{toastMsg}</span>
        </div>
      )}

      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 flex items-center gap-3">
          <UserCog className="w-8 h-8 text-red-600" />
          ملفي الشخصي وأسعار الحصص
        </h1>
        <p className="text-slate-500 mt-1 text-sm font-medium">
          حدّث بياناتك التي تظهر للطلاب في صفحة الحصص البرايفت.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
      >
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">الصورة الشخصية</label>
          <ImageUpload value={imagePreview} onChange={setImagePreview} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم</label>
            <input
              type="text"
              value={liveTutor.name || ""}
              disabled
              className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">المادة الأساسية</label>
            <input
              type="text"
              value={liveTutor.subject || ""}
              disabled
              className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              اللقب / المؤهل العلمي
            </label>
            <input
              type="text"
              name="title"
              defaultValue={liveTutor.title || ""}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              فروع / مواد إضافية (افصل بفاصلة ،)
            </label>
            <input
              type="text"
              name="extraSubjects"
              defaultValue={
                Array.isArray(liveTutor.subjects) ? liveTutor.subjects.join("، ") : ""
              }
              className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              سعر الحصة (ج.م)
            </label>
            <input
              type="number"
              name="sessionPrice"
              min="0"
              defaultValue={liveTutor.sessionPrice ?? 200}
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
              defaultValue={liveTutor.sessionDuration || 60}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm font-bold focus:border-[#DC2626] outline-none"
            >
              <option value={45}>45 دقيقة</option>
              <option value={60}>60 دقيقة</option>
              <option value={90}>90 دقيقة</option>
              <option value={120}>120 دقيقة</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              منصة اللايف المفضلة
            </label>
            <select
              name="meetingPlatform"
              defaultValue={liveTutor.meetingPlatform || "Zoom"}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm font-bold focus:border-[#DC2626] outline-none"
            >
              <option value="Zoom">Zoom</option>
              <option value="Google Meet">Google Meet</option>
              <option value="Zoom / Google Meet">Zoom أو Google Meet</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              رقم الواتساب للتنسيق
            </label>
            <input
              type="tel"
              name="whatsapp"
              defaultValue={liveTutor.whatsapp || ""}
              dir="ltr"
              className="w-full border border-slate-200 rounded-xl p-3 text-sm font-mono focus:border-[#DC2626] outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              رابط الميتنج الافتراضي الثابت (اختياري)
            </label>
            <input
              type="url"
              name="defaultMeetingLink"
              defaultValue={liveTutor.defaultMeetingLink || ""}
              dir="ltr"
              placeholder="https://zoom.us/j/..."
              className="w-full border border-slate-200 rounded-xl p-3 text-sm font-mono focus:border-[#DC2626] outline-none"
            />
          </div>
        </div>

        <div>
          <CurriculaSelector
            selected={selectedCurricula}
            onChange={setSelectedCurricula}
            label="المناهج / الفئات التي تدرّسها"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">نبذة عنك</label>
          <textarea
            name="bio"
            rows={4}
            defaultValue={liveTutor.bio || ""}
            className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            مميزات الحصة (كل ميزة في سطر)
          </label>
          <textarea
            name="highlights"
            rows={3}
            defaultValue={
              Array.isArray(liveTutor.highlights) ? liveTutor.highlights.join("\n") : ""
            }
            className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
          />
        </div>

        <button
          type="submit"
          className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-colors"
        >
          <Save className="w-4 h-4" />
          حفظ التعديلات
        </button>
      </form>
    </div>
  );
}
