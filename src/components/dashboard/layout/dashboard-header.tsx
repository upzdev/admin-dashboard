// src/components/dashboard/layout/dashboard-header.tsx
"use client";

import { useState } from "react";
import { usePathname, useParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useTheme } from "next-themes";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Bell,
  Sun,
  Moon,
  Languages,
  User,
  LogOut,
  Settings,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

// Helper to generate breadcrumbs
function generateBreadcrumbs(pathname: string, locale: string) {
  const paths = pathname.split("/").filter(Boolean);
  const pathsWithoutLocale = paths.filter((p) => p !== locale);

  const breadcrumbs = pathsWithoutLocale.map((path, index) => {
    const href = `/${locale}/${pathsWithoutLocale.slice(0, index + 1).join("/")}`;
    const label =
      path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, " ");
    return { label, href, isLast: index === pathsWithoutLocale.length - 1 };
  });
  return breadcrumbs;
}

export function DashboardHeader() {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "en";
  const isRTL = locale === "ar";
  const user = useAuthStore((state) => state.user);
  const { mutate: logout } = useLogout();
  const { theme, setTheme } = useTheme();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const breadcrumbs = generateBreadcrumbs(pathname, locale);

  // Mock notifications - replace with real data
  const notifications = [
    { id: 1, title: "New order received", time: "5 min ago", read: false },
    { id: 2, title: "Customer registration", time: "1 hour ago", read: false },
    { id: 3, title: "Payment processed", time: "2 hours ago", read: true },
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLanguageChange = () => {
    const newLocale = locale === "en" ? "ar" : "en";
    const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPathname);
  };

  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight;

  return (
    <header
      className={cn(
        "bg-background sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b dark:bg-[#282e32]",
        isRTL && "flex-row-reverse",
      )}
    >
      <div
        className={cn(
          "flex w-full items-center gap-2 px-4",
          isRTL && "flex-row-reverse",
        )}
      >
        {/* Left side (right in RTL) */}
        <div
          className={cn(
            "flex flex-1 items-center gap-2",
            isRTL && "flex-row-reverse",
          )}
        >
          <SidebarTrigger className={cn("-ml-1", isRTL && "-mr-1 ml-0")} />
          <Separator
            orientation="vertical"
            className={cn("mr-2 h-4", isRTL && "mr-0 ml-2")}
          />

          {/* Breadcrumbs */}
          <Breadcrumb className="hidden md:flex" dir={isRTL ? "rtl" : "ltr"}>
            <BreadcrumbList className={cn(isRTL && "flex-row-reverse")}>
              {breadcrumbs.map((breadcrumb, index) => (
                <BreadcrumbItem
                  key={breadcrumb.href}
                  className={cn(isRTL && "flex-row-reverse")}
                >
                  {breadcrumb.isLast ? (
                    <BreadcrumbPage>{breadcrumb.label}</BreadcrumbPage>
                  ) : (
                    <>
                      <BreadcrumbLink href={breadcrumb.href}>
                        {breadcrumb.label}
                      </BreadcrumbLink>
                      {index < breadcrumbs.length - 1 && (
                        <BreadcrumbSeparator>
                          <ChevronIcon className="h-4 w-4" />
                        </BreadcrumbSeparator>
                      )}
                    </>
                  )}
                </BreadcrumbItem>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Right side actions (left in RTL) */}
        <div
          className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}
        >
          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Sun className="h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* Language toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLanguageChange}
            title={
              locale === "en" ? "التبديل إلى العربية" : "Switch to English"
            }
          >
            <span className="text-xs font-bold">
              {locale === "en" ? "AR" : "EN"}
            </span>
            <span className="sr-only">Switch language</span>
          </Button>

          {/* Notifications */}
          <Popover open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span
                    className={cn(
                      "bg-destructive text-destructive-foreground absolute -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-medium",
                      isRTL ? "-left-1" : "-right-1",
                    )}
                  >
                    {unreadCount}
                  </span>
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80"
              align={isRTL ? "start" : "end"}
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div
                className={cn(
                  "mb-4 flex items-center justify-between",
                  isRTL && "flex-row-reverse",
                )}
              >
                <h4 className="font-semibold">
                  {isRTL ? "الإشعارات" : "Notifications"}
                </h4>
                <Button variant="ghost" size="sm">
                  {isRTL ? "قراءة الكل" : "Mark all read"}
                </Button>
              </div>
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "cursor-pointer rounded-lg p-3 transition-colors",
                      notification.read ? "bg-muted/50" : "bg-muted",
                      "hover:bg-muted",
                    )}
                  >
                    <p className="text-sm font-medium">{notification.title}</p>
                    <p
                      className={cn(
                        "text-muted-foreground text-xs",
                        isRTL && "text-right",
                      )}
                    >
                      {notification.time}
                    </p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <Button
                variant="ghost"
                className="w-full justify-center"
                size="sm"
              >
                {isRTL ? "عرض جميع الإشعارات" : "View all notifications"}
              </Button>
            </PopoverContent>
          </Popover>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={cn("relative h-9 px-2", isRTL && "flex-row-reverse")}
              >
                <Avatar className={cn("h-8 w-8", isRTL ? "ml-2" : "mr-2")}>
                  <AvatarImage src={""} alt={user?.name} />
                  <AvatarFallback>
                    {user?.name?.charAt(0).toUpperCase() ||
                      user?.email?.charAt(0).toUpperCase() ||
                      "U"}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={cn(
                    "flex flex-col items-start text-sm",
                    isRTL && "items-end",
                  )}
                >
                  <span className="font-medium">{user?.name || "User"}</span>
                  <span className="text-muted-foreground hidden text-xs md:block">
                    {user?.email}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align={isRTL ? "start" : "end"}
              className="w-56"
              // dir={isRTL ? "rtl" : "ltr"}
            >
              <DropdownMenuLabel>
                {isRTL ? "حسابي" : "My Account"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push(`/${locale}/dashboard/profile`)}
                className={isRTL ? "flex-row-reverse" : ""}
              >
                <User className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                {isRTL ? "الملف الشخصي" : "Profile"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/${locale}/dashboard/settings`)}
                className={isRTL ? "flex-row-reverse" : ""}
              >
                <Settings className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                {isRTL ? "الإعدادات" : "Settings"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => logout()}
                className={cn("text-destructive", isRTL && "flex-row-reverse")}
              >
                <LogOut className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                {isRTL ? "تسجيل الخروج" : "Log out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
