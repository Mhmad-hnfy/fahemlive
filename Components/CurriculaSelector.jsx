"use client";

import React from "react";
import { STUDENT_CURRICULA } from "@/lib/privateSessionsHelper";

export default function CurriculaSelector({ selected = [], onChange, label = "المناهج / الفئات التي يدرّسها المدرس *" }) {
  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter((x) => x !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="space-y-2" dir="rtl">
      <label className="block text-xs font-bold text-gray-800">{label}</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {STUDENT_CURRICULA.map((c) => {
          const checked = selected.includes(c.id);
          return (
            <label
              key={c.id}
              className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                checked
                  ? "bg-red-50 border-red-400 text-gray-900"
                  : "bg-gray-50 border-gray-200 text-gray-700 hover:border-red-300"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(c.id)}
                className="mt-0.5 w-4 h-4 accent-red-600 rounded"
              />
              <div>
                <span className="block text-xs font-black">{c.label}</span>
                <span className="block text-[11px] text-gray-500">{c.description}</span>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
