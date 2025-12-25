"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { navLinks } from "@/lib/nav-links.tsx";
import { ChevronDown, LogOut, Mountain } from "lucide-react";
import { cn } from "@/lib/utils";
import React from "react";
import { useAuth } from "@/firebase";
import { signOut } from "firebase/auth";

export function MainSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();

  const [openItems, setOpenItems] = React.useState<string[]>(
    navLinks
      .filter((link) => link.subLinks && pathname.startsWith(link.href))
      .map((link) => link.href)
  );

  const handleOpenChange = (href: string, isOpen: boolean) => {
    setOpenItems((prev) =>
      isOpen ? [...prev, href] : prev.filter((item) => item !== href)
    );
  };
  
  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 p-2">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-lg text-sidebar-foreground"
          >
            <Mountain className="h-6 w-6 text-sidebar-foreground" />
            <span>عالم المطابخ و الألمنيوم</span>
          </Link>
        </div>
      </SidebarHeader>
      <SidebarContent className="flex-1">
        <ScrollArea className="h-full">
          <SidebarMenu className="p-2">
            {navLinks.map((link) =>
              link.subLinks ? (
                <Collapsible
                  key={link.href}
                  open={openItems.includes(link.href)}
                  onOpenChange={(isOpen) =>
                    handleOpenChange(link.href, isOpen)
                  }
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        isActive={pathname.startsWith(link.href)}
                        tooltip={{ children: link.label }}
                        variant={
                          pathname.startsWith(link.href) ? "secondary" : "ghost"
                        }
                        className="justify-between"
                      >
                        <div className="flex items-center gap-2">
                          {link.icon}
                          <span>{link.label}</span>
                        </div>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform",
                            openItems.includes(link.href) && "rotate-180"
                          )}
                        />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                  </SidebarMenuItem>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {link.subLinks.map((subLink) => (
                        <SidebarMenuSubItem key={subLink.href}>
                          <SidebarMenuSubButton
                            href={subLink.href}
                            isActive={pathname === subLink.href}
                          >
                            {subLink.icon}
                            <span>{subLink.label}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                <SidebarMenuItem key={link.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === link.href}
                    tooltip={{ children: link.label }}
                    variant={pathname === link.href ? "secondary" : "ghost"}
                  >
                    <Link href={link.href}>
                      {link.icon}
                      <span>{link.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            )}
          </SidebarMenu>
        </ScrollArea>
      </SidebarContent>
       <SidebarFooter className="border-t border-sidebar-border mt-auto">
        <SidebarMenu className="p-2">
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip={{ children: "تسجيل الخروج" }}
              variant="ghost"
            >
              <LogOut />
              <span>تسجيل الخروج</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
