"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScroll } from "@/hooks/use-scroll";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Locale } from "@/lib/i18n/config";

interface HeaderProps {
  locale: Locale;
}

export function Header({ locale }: HeaderProps) {
  const t = useTranslations("header");
  const scrolled = useScroll();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isRTL = locale === "ar";

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navLinks = [
    { href: "#how", label: t("howItWorks") },
    { href: "#features", label: t("features") },
    { href: "#partners", label: t("ourPartners") },
    { href: "#join", label: t("joinWithUs") },
  ];

  const handleLanguageChange = (newLocale: string) => {
    const segments = pathname.split("/");
    segments[1] = newLocale;
    router.push(segments.join("/"));
  };

  const handleThemeToggle = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  // Use mounted state to avoid hydration mismatches
  const isDark = mounted && theme === "dark";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full",
        "dark:bg-upz-dark-700 bg-white", // Use CSS classes instead of JS conditions
      )}
    >
      <div className="3xl:max-w-[70%] mx-auto max-w-[90%] py-3 md:px-4 lg:max-w-[80%]">
        <div className="flex items-center">
          {/* Logo */}
          <div className="w-1/4 lg:w-auto">
            <Link href={`/${locale}`} className="flex items-center">
              {!mounted ? (
                // Placeholder during SSR/initial render
                <div className="h-10 w-20 animate-pulse rounded bg-gray-200" />
              ) : (
                <Image
                  src={isDark ? "/images/logo_dark.webp" : "/images/logo.webp"}
                  alt="UPZ Logo"
                  width={80}
                  height={40}
                  priority
                  className="h-10 w-auto max-md:object-contain"
                />
              )}
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden flex-grow text-center lg:block">
            <nav className="inline-flex items-center gap-12">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "hover:text-primary text-base font-medium transition-colors",
                    "text-[#1f1f1f] dark:text-white", // Use CSS classes
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Desktop Actions */}
          <div className="hidden w-1/4 items-center justify-end gap-3 lg:flex">
            {/* Language Switcher */}
            <div className="language-wrap">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className={cn(
                      "flex h-auto items-center gap-2 p-0 hover:bg-transparent",
                      "dark:text-white",
                    )}
                  >
                    <Image
                      src={
                        locale === "ar"
                          ? "/images/language-icon-ar.webp"
                          : "/images/language-icon.webp"
                      }
                      width={24}
                      height={24}
                      alt={locale.toUpperCase()}
                    />
                    <span>{locale.toUpperCase()}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[120px]">
                  <DropdownMenuItem onClick={() => handleLanguageChange("en")}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange("ar")}>
                    العربية
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Theme Toggle */}
            <div
              className={cn(
                "flex items-center gap-1",
                isRTL && "flex-row-reverse",
              )}
            >
              {!mounted ? (
                <div className="flex items-center gap-1">
                  <div className="h-5 w-5 animate-pulse rounded bg-gray-200" />
                  <Switch
                    className="data-[state=checked]:bg-primary"
                    disabled
                  />
                  <div className="h-5 w-5 animate-pulse rounded bg-gray-200" />
                </div>
              ) : (
                <>
                  <Image
                    src={
                      isDark ? "/images/sun-light.svg" : "/images/sun-dark.svg"
                    }
                    alt="Light mode"
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <div
                    className={cn(
                      "mx-1",
                      isRTL && "max-md:[&>button]:scale-x-[-1]",
                    )}
                  >
                    <Switch
                      checked={isDark}
                      onCheckedChange={handleThemeToggle}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                  <Image
                    src={
                      isDark
                        ? "/images/moon-light.svg"
                        : "/images/moon-dark.svg"
                    }
                    alt="Dark mode"
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          <div className={cn("lg:hidden", isRTL ? "mr-auto" : "ml-auto")}>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <Menu
                    className={cn("h-8 w-8", "text-black dark:text-white")}
                  />
                </Button>
              </SheetTrigger>
              <SheetContent
                side={isRTL ? "left" : "right"}
                className={cn(
                  "w-full p-0 sm:w-full",
                  "dark:mobile-menu-dark",
                  isRTL && "rtl",
                )}
                aria-describedby="mobile-menu-description"
              >
                <div className="flex h-full flex-col">
                  {/* Mobile Menu Header */}
                  <div
                    className={cn(
                      "flex items-center justify-between border-b p-6",
                      "border-gray-200 dark:border-gray-700",
                    )}
                  >
                    <SheetTitle
                      className={cn("text-lg font-semibold", "dark:text-white")}
                    >
                      {t("menu")}
                    </SheetTitle>
                  </div>
                  <SheetDescription
                    id="mobile-menu-description"
                    className="sr-only"
                  >
                    Navigation menu for mobile devices
                  </SheetDescription>

                  {/* Mobile Menu Content */}
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    <nav className="flex flex-col gap-4">
                      {navLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className={cn(
                            "hover:text-primary py-2 text-lg font-medium transition-colors",
                            "text-[#1f1f1f] dark:text-white",
                            isRTL && "text-right",
                          )}
                          onClick={() => setIsOpen(false)}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </nav>
                  </div>

                  {/* Mobile Menu Footer */}
                  <div
                    className={cn(
                      "border-t p-6",
                      "border-gray-200 dark:border-gray-700",
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center justify-between gap-4",
                        isRTL && "flex-row-reverse",
                      )}
                    >
                      {/* Mobile Language Switcher */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className={cn(
                              "flex h-auto items-center gap-2 p-2",
                              "dark:text-white",
                              isRTL && "flex-row-reverse",
                            )}
                          >
                            <Image
                              src={
                                locale === "ar"
                                  ? "/images/language-icon-ar.webp"
                                  : "/images/language-icon.webp"
                              }
                              width={24}
                              height={24}
                              alt={locale.toUpperCase()}
                            />
                            <span>{locale.toUpperCase()}</span>
                            <ChevronDown
                              className={cn("h-3 w-3", isRTL && "rotate-180")}
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRTL ? "start" : "end"}>
                          <DropdownMenuItem
                            onClick={() => handleLanguageChange("en")}
                          >
                            English
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleLanguageChange("ar")}
                          >
                            العربية
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      {/* Mobile Theme Toggle */}
                      <div
                        className={cn(
                          "flex items-center gap-2",
                          isRTL && "flex-row-reverse",
                        )}
                      >
                        {!mounted ? (
                          <>
                            <div className="h-5 w-5 animate-pulse rounded bg-gray-200" />
                            <Switch
                              className="data-[state=checked]:bg-primary"
                              disabled
                            />
                            <div className="h-5 w-5 animate-pulse rounded bg-gray-200" />
                          </>
                        ) : (
                          <>
                            <Image
                              src={
                                isDark
                                  ? "/images/sun-light.svg"
                                  : "/images/sun-dark.svg"
                              }
                              alt="Light mode"
                              width={20}
                              height={20}
                              className="h-5 w-5"
                            />
                            <div
                              className={cn(isRTL && "[&>button]:scale-x-[-1]")}
                            >
                              <Switch
                                checked={isDark}
                                onCheckedChange={handleThemeToggle}
                                className={cn(
                                  "data-[state=checked]:bg-primary",
                                )}
                              />
                            </div>
                            <Image
                              src={
                                isDark
                                  ? "/images/moon-light.svg"
                                  : "/images/moon-dark.svg"
                              }
                              alt="Dark mode"
                              width={20}
                              height={20}
                              className="h-5 w-5"
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Header Divider */}
      <div className="header-divider" />
    </header>
  );
}
