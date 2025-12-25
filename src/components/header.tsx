"use client";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/nav-links.tsx";
import { Bell } from "lucide-react";
import { useSidebar } from "./ui/sidebar";

export function Header() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();

  const getPageTitle = () => {
    const allLinks = navLinks.flatMap(link => link.subLinks ? [link, ...link.subLinks] : [link]);
    const link = allLinks.find((l) => l.href === pathname);
    
    if (link) return link.label;

    const parentLink = navLinks.find(l => l.subLinks && pathname.startsWith(l.href));
    if (parentLink) {
        const subLink = parentLink.subLinks?.find(sl => pathname.startsWith(sl.href));
        if(subLink) return subLink.label;
    }

    return "لوحة التحكم";
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      {isMobile && <SidebarTrigger />}
      <h1 className="text-lg font-semibold md:text-2xl">{getPageTitle()}</h1>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="icon" className="rounded-full">
          <Bell className="h-5 w-5" />
          <span className="sr-only">تبديل الإشعارات</span>
        </Button>
      </div>
    </header>
  );
}
