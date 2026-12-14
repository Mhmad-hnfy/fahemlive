export const PLATFORM_WHATSAPP = "201034654360";

export const STUDENT_CURRICULA = [
  {
    id: "prep",
    label: "طالب المرحلة الإعدادية",
    shortLabel: "المرحلة الإعدادية",
    description: "الصف الأول والثاني والثالث الإعدادي",
  },
  {
    id: "egypt_thanawya",
    label: "طالب ثانوي عام (مصر)",
    shortLabel: "ثانوي عام مصر",
    description: "مناهج الثانوية العامة المصرية",
  },
  {
    id: "baccalaureate",
    label: "طالب بكالوريا",
    shortLabel: "البكالوريا",
    description: "نظام البكالوريا المصرية والدولية",
  },
  {
    id: "gulf",
    label: "طالب دول الخليج",
    shortLabel: "دول الخليج",
    description: "السعودية، الإمارات، الكويت، قطر، البحرين، عُمان",
  },
  {
    id: "university",
    label: "طالب جامعي",
    shortLabel: "الجامعات",
    description: "مواد الكليات والجامعات المصرية والعربية",
  },
];

export const VALID_CURRICULA_IDS = new Set(STUDENT_CURRICULA.map((c) => c.id));

export function parseCurricula(val) {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function getCurriculumLabel(id, short = false) {
  const found = STUDENT_CURRICULA.find((c) => c.id === id);
  if (!found) return id || "";
  return short ? found.shortLabel : found.label;
}

export function tutorMatchesCurriculum(tutor, curriculumId) {
  if (!curriculumId || curriculumId === "all") return true;
  const list = parseCurricula(tutor?.curricula);
  return list.includes(curriculumId);
}

export const DAYS_OF_WEEK = [
  { value: 6, label: "السبت" },
  { value: 0, label: "الأحد" },
  { value: 1, label: "الإثنين" },
  { value: 2, label: "الثلاثاء" },
  { value: 3, label: "الأربعاء" },
  { value: 4, label: "الخميس" },
  { value: 5, label: "الجمعة" },
];

export const PAYMENT_METHODS = [
  "فودافون كاش",
  "إنستاباي (InstaPay)",
  "تحويل بنكي",
  "تنسيق عبر واتساب",
];

export const BOOKING_STATUS_META = {
  pending: {
    label: "قيد المراجعة",
    badgeClass: "bg-amber-50 text-amber-700 border border-amber-200",
    dotClass: "bg-amber-500",
  },
  confirmed: {
    label: "مؤكد — رابط الميتنج جاهز",
    shortLabel: "مؤكد",
    badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  completed: {
    label: "مكتمل",
    shortLabel: "مكتمل",
    badgeClass: "bg-blue-50 text-blue-700 border border-blue-200",
    dotClass: "bg-blue-500",
  },
  cancelled: {
    label: "ملغي",
    shortLabel: "ملغي",
    badgeClass: "bg-rose-50 text-rose-700 border border-rose-200",
    dotClass: "bg-rose-500",
  },
};

export function getDayName(dayOfWeek) {
  const found = DAYS_OF_WEEK.find((d) => d.value === Number(dayOfWeek));
  return found ? found.label : "";
}

export function formatTime12(time24) {
  if (!time24 || typeof time24 !== "string") return "";
  const [hStr, mStr = "00"] = time24.split(":");
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? "م" : "ص";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr.padStart(2, "0")} ${period}`;
}

export function formatDateArabic(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function toLocalIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Computes the next `count` calendar dates matching `dayOfWeek` (0=Sun..6=Sat),
 * starting from tomorrow (or today if `includeToday` is true).
 */
export function getUpcomingDatesForDay(dayOfWeek, count = 2, includeToday = true) {
  const target = Number(dayOfWeek);
  const now = new Date();
  const currentDay = now.getDay();
  let diff = (target - currentDay + 7) % 7;
  if (diff === 0 && !includeToday) {
    diff = 7;
  }

  const results = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff + i * 7);
    const iso = toLocalIsoDate(d);
    results.push({
      iso,
      label: d.toLocaleDateString("ar-EG", {
        day: "numeric",
        month: "short",
      }),
      fullLabel: d.toLocaleDateString("ar-EG", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
      isToday: diff === 0 && i === 0,
    });
  }
  return results;
}

export function isSlotDateBooked(bookings, tutorId, slot, bookingDate) {
  if (!Array.isArray(bookings)) return false;
  return bookings.some(
    (b) =>
      Number(b.tutorId) === Number(tutorId) &&
      b.bookingDate === bookingDate &&
      (b.status === "pending" || b.status === "confirmed") &&
      (Number(b.slotId) === Number(slot.id) ||
        (b.startTime === slot.startTime && b.endTime === slot.endTime))
  );
}

export function normalizeWhatsappNumber(phone) {
  if (!phone) return PLATFORM_WHATSAPP;
  const digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("01") && digits.length === 11) {
    return `2${digits}`;
  }
  if (digits.startsWith("20")) return digits;
  return digits || PLATFORM_WHATSAPP;
}
