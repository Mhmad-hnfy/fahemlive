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

export const GRADES_BY_CURRICULUM = {
  prep: [
    { id: "prep_1", label: "الأول الإعدادي" },
    { id: "prep_2", label: "الثاني الإعدادي" },
    { id: "prep_3", label: "الثالث الإعدادي" },
  ],
  egypt_thanawya: [
    { id: "sec_1", label: "الأول الثانوي" },
    { id: "sec_2", label: "الثاني الثانوي" },
    { id: "sec_3", label: "الثالث الثانوي" },
  ],
  baccalaureate: [
    { id: "bac_1", label: "الأول البكالوريا" },
    { id: "bac_2", label: "الثاني البكالوريا" },
    { id: "bac_3", label: "الثالث البكالوريا" },
  ],
  gulf: [
    { id: "gulf_7", label: "الصف السابع" },
    { id: "gulf_8", label: "الصف الثامن" },
    { id: "gulf_9", label: "الصف التاسع" },
    { id: "gulf_10", label: "الصف العاشر" },
    { id: "gulf_11", label: "الصف الحادي عشر" },
    { id: "gulf_12", label: "الصف الثاني عشر" },
  ],
  university: [
    { id: "uni_1", label: "الفرقة الأولى" },
    { id: "uni_2", label: "الفرقة الثانية" },
    { id: "uni_3", label: "الفرقة الثالثة" },
    { id: "uni_4", label: "الفرقة الرابعة" },
    { id: "uni_5", label: "دراسات عليا / أخرى" },
  ],
};

export const ALL_GRADES = Object.entries(GRADES_BY_CURRICULUM).flatMap(
  ([curriculumId, items]) => items.map((g) => ({ ...g, curriculumId }))
);

export function parseGrades(val) {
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

export function getGradesForCurriculum(curriculumId) {
  if (!curriculumId || curriculumId === "all") return ALL_GRADES;
  return GRADES_BY_CURRICULUM[curriculumId] || [];
}

export function getGradeLabel(gradeId) {
  const found = ALL_GRADES.find((g) => g.id === gradeId);
  return found ? found.label : gradeId || "";
}

export function tutorMatchesGrade(tutor, gradeId) {
  if (!gradeId || gradeId === "all") return true;
  const list = parseGrades(tutor?.grades);
  if (list.length === 0) return true;
  return list.includes(gradeId);
}

export const TIMEZONE_OPTIONS = [
  { id: "Africa/Cairo", label: "توقيت مصر (القاهرة)", shortLabel: "مصر" },
  { id: "Asia/Riyadh", label: "توقيت السعودية / الكويت / قطر / البحرين", shortLabel: "السعودية/الكويت" },
  { id: "Asia/Dubai", label: "توقيت الإمارات / عُمان", shortLabel: "الإمارات/عُمان" },
];

export function getTimezoneShortLabel(tz) {
  const found = TIMEZONE_OPTIONS.find((t) => t.id === tz);
  return found ? found.shortLabel : "مصر";
}

function getNowPartsInTimezone(timeZone = "Africa/Cairo") {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      weekday: "short",
    });
    const parts = formatter.formatToParts(new Date());
    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const hour = Number(map.hour) === 24 ? 0 : Number(map.hour);
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day),
      hour,
      minute: Number(map.minute),
      dayOfWeek: dayMap[map.weekday] ?? new Date().getDay(),
    };
  } catch {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      dayOfWeek: now.getDay(),
    };
  }
}

export function getTodayIsoInTimezone(timeZone = "Africa/Cairo") {
  const p = getNowPartsInTimezone(timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function parseJsonObject(val) {
  if (val && typeof val === "object" && !Array.isArray(val)) return val;
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

export function parseJsonArray(val) {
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

/**
 * Computes next occurrence and minutes left for a weekly recurring session
 * relative to its configured timezone.
 */
export function getRecurringSessionTiming(session) {
  const tz = session?.timezone || "Africa/Cairo";
  const nowParts = getNowPartsInTimezone(tz);
  const targetDay = Number(session?.dayOfWeek ?? 0);
  const [hStr = "0", mStr = "0"] = String(session?.startTime || "00:00").split(":");
  const startMinutes = (parseInt(hStr, 10) || 0) * 60 + (parseInt(mStr, 10) || 0);
  const nowMinutes = nowParts.hour * 60 + nowParts.minute;
  const duration = Number(session?.sessionDuration || 60);

  let daysDiff = (targetDay - nowParts.dayOfWeek + 7) % 7;
  const isOngoingToday =
    daysDiff === 0 && nowMinutes >= startMinutes && nowMinutes <= startMinutes + duration;

  if (daysDiff === 0 && nowMinutes > startMinutes + duration) {
    daysDiff = 7;
  }

  const nextDateObj = new Date(Date.UTC(nowParts.year, nowParts.month - 1, nowParts.day + daysDiff));
  const nextDateIso = `${nextDateObj.getUTCFullYear()}-${String(
    nextDateObj.getUTCMonth() + 1
  ).padStart(2, "0")}-${String(nextDateObj.getUTCDate()).padStart(2, "0")}`;

  const todayIso = `${nowParts.year}-${String(nowParts.month).padStart(2, "0")}-${String(
    nowParts.day
  ).padStart(2, "0")}`;

  const minutesUntilStart = daysDiff * 1440 + (startMinutes - nowMinutes);
  const skippedDates = parseJsonArray(session?.skippedDates);
  const isSkippedNext = skippedDates.includes(nextDateIso);

  const remindedLog = parseJsonObject(session?.remindedLog);
  const logForNext = remindedLog[nextDateIso] || {};

  return {
    todayIso,
    nextDateIso,
    daysDiff,
    isToday: nextDateIso === todayIso,
    isOngoing: isOngoingToday && !isSkippedNext,
    isDueSoon:
      !isSkippedNext &&
      session?.status !== "paused" &&
      minutesUntilStart >= -10 &&
      minutesUntilStart <= 75,
    isUpcomingToday:
      !isSkippedNext &&
      session?.status !== "paused" &&
      nextDateIso === todayIso &&
      minutesUntilStart >= -duration,
    minutesUntilStart,
    isSkippedNext,
    remindedStudent: Boolean(logForNext.student),
    remindedTutor: Boolean(logForNext.tutor),
    remindedParent: Boolean(logForNext.parent),
    tzShort: getTimezoneShortLabel(tz),
  };
}

export function formatMinutesCountdown(minutes) {
  if (minutes <= 0 && minutes >= -15) return "تبدأ الآن";
  if (minutes < -15) return "بدأت بالفعل";
  if (minutes < 60) return `بعد ${minutes} دقيقة`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hrs < 24) {
    return rem > 0 ? `بعد ${hrs} س و ${rem} د` : `بعد ${hrs} ساعة`;
  }
  const days = Math.floor(hrs / 24);
  if (days === 1) return "غداً";
  if (days === 2) return "بعد يومين";
  return `بعد ${days} أيام`;
}

export function buildRecurringReminderMessage(session, tutor, recipient = "student", dateIso = "") {
  const dayName = getDayName(session?.dayOfWeek);
  const timeText = formatTime12(session?.startTime);
  const tzLabel = getTimezoneShortLabel(session?.timezone);
  const tutorName = tutor?.name || session?.tutorName || "المدرس";
  const studentName = session?.studentName || "الطالب";
  const subject = session?.subject || "الحصة";
  const platform = session?.meetingPlatform || tutor?.meetingPlatform || "Zoom";
  const link = session?.meetingLink || tutor?.defaultMeetingLink || "";
  const dateLine = dateIso ? ` (${formatDateArabic(dateIso)})` : "";
  const linkBlock = link ? `\n🔗 رابط الحصة (${platform}): ${link}` : `\n💻 المنصة: ${platform}`;

  if (recipient === "tutor") {
    return `تذكير بحصة لايف — منصة فاهم 📚\nمرحباً أ/ ${tutorName}\nموعد حصتك مع الطالب: ${studentName}\n📖 المادة: ${subject}\n🗓 الموعد: يوم ${dayName}${dateLine}\n⏰ الساعة: ${timeText} (بتوقيت ${tzLabel})${linkBlock}\nبالتوفيق!`;
  }

  if (recipient === "parent") {
    return `تذكير بحصة لايف — منصة فاهم 📚\nولي أمر الطالب/ة: ${studentName}\nنذكّركم بموعد حصة ${subject} مع أ/ ${tutorName}\n🗓 الموعد: يوم ${dayName}${dateLine}\n⏰ الساعة: ${timeText} (بتوقيت ${tzLabel})${linkBlock}`;
  }

  return `تذكير بحصتك اللايف — منصة فاهم 📚\nأهلاً ${studentName}!\nباقي وقت قليل على حصتك في مادة ${subject} مع أ/ ${tutorName}\n🗓 الموعد: يوم ${dayName}${dateLine}\n⏰ الساعة: ${timeText} (بتوقيت ${tzLabel})${linkBlock}\nجهّز أدواتك بالتوفيق!`;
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
