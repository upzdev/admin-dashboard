"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Sun, Moon, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/config";
import Image from "next/image";
import Link from "next/link";

interface BrandHeaderProps {
  locale: Locale;
}

export default function AuthHeader({ locale }: BrandHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const isRTL = locale === "ar";
  const isDark = mounted && theme === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeToggle = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLanguageChange = (newLocale: string) => {
    const segments = pathname.split("/");
    segments[1] = newLocale;
    router.push(segments.join("/"));
  };

  return (
    <div
      className={cn(
        "mb-8 flex w-full items-center justify-between",
        isRTL && "flex-row-reverse",
      )}
    >
      {/* Brand Logo */}
      <div className="relative flex items-center">
        <Link href={`/${locale}`} className="flex items-center">
          {!mounted ? (
            <div className="h-10 w-20 animate-pulse rounded bg-gray-200" />
          ) : (
            <Image
              src={isDark ? "/images/logo_dark.webp" : "/images/logo.webp"}
              alt="UPZ Logo"
              width={80}
              height={40}
              priority
              className="h-10 w-auto object-contain"
            />
          )}
        </Link>
      </div>

      {/* Controls */}
      <div
        className={cn("flex items-center gap-3", isRTL && "flex-row-reverse")}
      >
        {/* Language Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Languages className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRTL ? "start" : "end"}>
            <DropdownMenuItem onClick={() => handleLanguageChange("en")}>
              English
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleLanguageChange("ar")}>
              العربية
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <div
          className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}
        >
          {!mounted ? (
            <div className="flex items-center gap-2">
              <div className="bg-muted h-4 w-4 animate-pulse rounded" />
              <Switch disabled className="scale-75" />
              <div className="bg-muted h-4 w-4 animate-pulse rounded" />
            </div>
          ) : (
            <>
              <Sun className="text-muted-foreground h-4 w-4" />
              <Switch
                checked={isDark}
                onCheckedChange={handleThemeToggle}
                className="data-[state=checked]:bg-primary scale-75"
              />
              <Moon className="text-muted-foreground h-4 w-4" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
