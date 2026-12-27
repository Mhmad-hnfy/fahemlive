"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Facebook, Phone, MessageCircle } from "lucide-react";

const Footer = () => {
  const linkSections = [
    {
      title: "روابط المنصة",
      links: [
        { name: "الرئيسية", href: "/" },
        { name: "المسارات التعليمية", href: "/courses" },
        { name: "حصص برايفت (لايف)", href: "/private-lessons" },
        { name: "المدرسون", href: "/Team" },
        { name: "تواصل معنا", href: "/contact" },
      ],
    },
    {
      title: "بوابات الدخول",
      links: [
        { name: "دخول الطلاب", href: "/login" },
        // { name: "متابعة ولي الأمر", href: "/parent/login" },
        { name: "بوابة مدرس الكورسات", href: "/teacher/login" },
        { name: "بوابة مدرس البرايفت", href: "/private-teacher/login" },
      ],
    },
  ];

  const socialLinks = [
    {
      icon: <Facebook size={17} />,
      href: "https://www.facebook.com/profile.php?id=61579540253171",
      label: "فيسبوك",
    },
    {
      icon: <MessageCircle size={17} />,
      href: "https://wa.me/201034654360",
      label: "واتساب",
    },
    {
      icon: <Phone size={17} />,
      href: "tel:01034654360",
      label: "اتصال هاتفي",
    },
  ];

  return (
    <footer
      className="bg-gray-950 text-gray-300 pt-14 pb-8 border-t-4 border-red-600"
      id="contact"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-gray-800">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-28 h-16 rounded-xl overflow-hidden bg-white p-1.5 shrink-0">
                <Image
                  src="/fahem-logo.png"
                  alt="منصة فاهم"
                  fill
                  className="object-contain"
                />
              </div>
              <div>
                <span className="text-lg font-black text-white block">
                  منصة فاهم
                </span>
                <span className="text-xs font-bold text-red-400">
                  طريقك للتفوق والنجاح
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-400 leading-relaxed font-medium">
              منصة فاهم التعليمية لطلاب المرحلة الإعدادية، الثانوية العامة، البكالوريا، طلاب دول
              الخليج، وطلاب الجامعات. شروحات مبسطة وحصص برايفت مباشرة عبر Zoom و
              Google Meet.
            </p>

            <div className="flex gap-2.5 pt-1">
              {socialLinks.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  aria-label={s.label}
                  title={s.label}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="w-9 h-9 rounded-lg bg-gray-900 border border-gray-800 hover:bg-red-600 hover:border-red-600 text-gray-300 hover:text-white flex items-center justify-center transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Sections */}
          {linkSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-black text-sm mb-4 pb-2 border-b border-gray-800 w-fit">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm font-medium text-gray-400 hover:text-red-400 transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-white font-black text-sm pb-2 border-b border-gray-800 w-fit">
              التواصل والدعم
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href="tel:01034654360"
                className="flex items-center gap-3 hover:text-red-400 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-600/30 text-red-400 flex items-center justify-center shrink-0">
                  <Phone size={14} />
                </div>
                <span>الحجز والكاش: 01034654360</span>
              </a>
              <a
                href="https://wa.me/201034654360"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-red-400 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-600/30 text-red-400 flex items-center justify-center shrink-0">
                  <MessageCircle size={14} />
                </div>
                <span>الدعم الفني (واتساب): 01034654360</span>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61579540253171"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-red-400 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-600/30 text-red-400 flex items-center justify-center shrink-0">
                  <Facebook size={14} />
                </div>
                <span>صفحة منصة فاهم على فيسبوك</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-500 font-medium">
          <p>
            جميع الحقوق محفوظة © {new Date().getFullYear()}{" "}
            <span className="text-red-400 font-bold">منصة فاهم التعليمية</span>
          </p>
          <p>إعدادي · ثانوي عام · بكالوريا · دول الخليج · جامعات</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
