import Link from "next/link";
import Image from "next/image";
import { Phone, MessageCircle, Facebook, ArrowLeft, Video, BookOpen, Clock } from "lucide-react";
import Footer from "@/Components/Footer";

const PHONE_DISPLAY = "01034654360";
const WHATSAPP_URL =
  "https://wa.me/201034654360?text=" +
  encodeURIComponent("مرحباً، أحتاج التواصل مع فريق منصة فاهم التعليمية");
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61579540253171";

export const metadata = {
  title: "تواصل معنا — منصة فاهم التعليمية",
  description:
    "تواصل مع فريق منصة فاهم عبر الهاتف أو واتساب على 01034654360 أو صفحتنا الرسمية على فيسبوك.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header Banner */}
          <section className="bg-gray-900 text-white rounded-3xl p-8 sm:p-12 border border-gray-800 shadow-sm text-center space-y-5">
            <div className="relative w-44 h-24 mx-auto bg-white rounded-2xl p-2 shadow-sm">
              <Image
                src="/fahem-logo.png"
                alt="منصة فاهم"
                fill
                className="object-contain p-1"
                priority
              />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black">تواصل معنا</h1>
            <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-medium">
              فريق منصة فاهم جاهز للرد على كل استفساراتك حول الحصص البرايفت، الكورسات المسجلة، وتأكيد الحجوزات في أسرع وقت.
            </p>
          </section>

          {/* Direct Contact Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* WhatsApp */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-3xl border border-gray-200 hover:border-emerald-400 shadow-sm hover:shadow-md transition-all p-7 flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <MessageCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black text-gray-900">واتساب</h2>
                <p className="text-xs font-bold text-gray-500">
                  رد سريع للحجز والاستفسارات
                </p>
              </div>
              <span
                className="text-2xl font-black text-emerald-600 font-mono tracking-wide"
                dir="ltr"
              >
                {PHONE_DISPLAY}
              </span>
              <span className="w-full py-3 rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white font-black text-sm transition-colors flex items-center justify-center gap-2">
                مراسلة عبر واتساب
                <ArrowLeft className="w-4 h-4" />
              </span>
            </a>

            {/* Phone */}
            <a
              href={`tel:${PHONE_DISPLAY}`}
              className="group bg-white rounded-3xl border border-gray-200 hover:border-red-400 shadow-sm hover:shadow-md transition-all p-7 flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Phone className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black text-gray-900">الاتصال الهاتفي</h2>
                <p className="text-xs font-bold text-gray-500">
                  للحجز الفوري والدعم الفني
                </p>
              </div>
              <span
                className="text-2xl font-black text-red-600 font-mono tracking-wide"
                dir="ltr"
              >
                {PHONE_DISPLAY}
              </span>
              <span className="w-full py-3 rounded-xl bg-red-600 group-hover:bg-red-700 text-white font-black text-sm transition-colors flex items-center justify-center gap-2">
                اتصل الآن
                <ArrowLeft className="w-4 h-4" />
              </span>
            </a>

            {/* Facebook */}
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-3xl border border-gray-200 hover:border-blue-400 shadow-sm hover:shadow-md transition-all p-7 flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Facebook className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black text-gray-900">فيسبوك</h2>
                <p className="text-xs font-bold text-gray-500">
                  الصفحة الرسمية لمنصة فاهم
                </p>
              </div>
              <span className="text-sm font-black text-blue-600 py-1">
                تابع أحدث المواعيد والعروض
              </span>
              <span className="w-full py-3 rounded-xl bg-blue-600 group-hover:bg-blue-700 text-white font-black text-sm transition-colors flex items-center justify-center gap-2 mt-auto">
                زيارة صفحة فيسبوك
                <ArrowLeft className="w-4 h-4" />
              </span>
            </a>
          </section>

          {/* Extra Helpful Info */}
          <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-red-600 font-black text-sm">
                <Clock className="w-4 h-4" />
                طرق الدفع والتأكيد
              </div>
              <p className="text-sm text-gray-600 font-medium leading-relaxed">
                للحجز والتأكيد السريع للحصص البرايفت والكورسات يمكنك التواصل هاتفياً أو عبر واتساب على الرقم{" "}
                <strong className="text-gray-900 font-mono" dir="ltr">
                  {PHONE_DISPLAY}
                </strong>
                .
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/private-lessons"
                className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <Video className="w-4 h-4" />
                احجز حصة برايفت
              </Link>
              <Link
                href="/courses"
                className="px-5 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                تصفح الكورسات
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
