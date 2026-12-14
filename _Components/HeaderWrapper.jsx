"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";

export default function HeaderWrapper() {
  const pathname = usePathname();

  // Do not render the main website Header on admin or private-teacher portal routes
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/private-teacher")) {
    return null;
  }

  return <Header />;
}
