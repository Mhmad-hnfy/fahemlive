"use client";

import React from "react";
import { Layers, Check } from "lucide-react";
import {
  GRADES_BY_CURRICULUM,
  getCurriculumLabel,
} from "@/lib/privateSessionsHelper";

export default function GradesSelector({
  selectedCurricula = [],
  selectedGrades = [],
  onChange,
  label = "الصفوف الدراسية التي يدرّسها المدرس (اختياري)",
}) {
  const curriculaToShow =
    Array.isArray(selectedCurricula) && selectedCurricula.length > 0
      ? selectedCurricula
      : Object.keys(GRADES_BY_CURRICULUM);

  const toggleGrade = (gradeId) => {
    const current = Array.isArray(selectedGrades) ? selectedGrades : [];
    if (current.includes(gradeId)) {
      onChange(current.filter((id) => id !== gradeId));
    } else {
      onChange([...current, gradeId]);
    }
  };

  const toggleGroup = (grades) => {
    const current = Array.isArray(selectedGrades) ? selectedGrades : [];
    const ids = grades.map((g) => g.id);
    const allSelected = ids.every((id) => current.includes(id));
    if (allSelected) {
      onChange(current.filter((id) => !ids.includes(id)));
    } else {
      onChange(Array.from(new Set([...current, ...ids])));
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-gray-900 font-black text-sm">
          <Layers className="w-4 h-4 text-red-600" />
          {label}
        </div>
        {selectedGrades.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] font-bold text-red-600 hover:text-red-700"
          >
            مسح التحديد (كل الصفوف)
          </button>
        )}
      </div>

      <p className="text-xs text-gray-500 font-medium">
        اتركه فارغاً إذا كان المدرس يدرّس <strong>جميع صفوف المرحلة</strong>، أو حدد الصفوف بدقة لتظهر للطلاب عند الفلترة بالصف.
      </p>

      <div className="space-y-3 pt-1">
        {curriculaToShow.map((cid) => {
          const grades = GRADES_BY_CURRICULUM[cid];
          if (!grades || grades.length === 0) return null;
          const allSelected = grades.every((g) => selectedGrades.includes(g.id));

          return (
            <div key={cid} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-gray-700">
                  {getCurriculumLabel(cid, true)}
                </span>
                <button
                  type="button"
                  onClick={() => toggleGroup(grades)}
                  className="text-[11px] font-bold text-gray-500 hover:text-red-600"
                >
                  {allSelected ? "إلغاء الكل" : "تحديد الكل"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {grades.map((g) => {
                  const active = selectedGrades.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGrade(g.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                        active
                          ? "bg-gray-900 border-gray-900 text-white"
                          : "bg-white border-gray-200 text-gray-700 hover:border-red-300"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                          active
                            ? "bg-red-600 border-red-600 text-white"
                            : "bg-gray-50 border-gray-300"
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span>{g.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
