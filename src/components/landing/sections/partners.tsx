"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useInView } from "react-intersection-observer";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useLocale } from "@/hooks/use-locale";
import { useEffect, useState } from "react";
import { getTopBrandLogos } from "@/services/waitlist-service"; // Adjust path as needed

export function Partners() {
  const t = useTranslations("partners");
  const { theme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [dynamicLogos, setDynamicLogos] = useState<string[]>([]);
  const locale = useLocale();
  const isRTL = locale === "ar";
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });

  console.log(dynamicLogos);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch dynamic logos
  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const response = await getTopBrandLogos();
        if (response.data && response.data.length > 0) {
          setDynamicLogos(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch logos:", error);
      }
    };

    fetchLogos();
  }, []);

  const staticLogos = [
    { name: "Amazon", light: "slider_icon_01", dark: "slider_icon_01_dark" },
    { name: "Sera", light: "slider_icon_02", dark: "slider_icon_02" },
    { name: "QNB", light: "slider_icon_03", dark: "slider_icon_03_dark" },
    { name: "SNB", light: "slider_icon_04", dark: "slider_icon_04_dark" },
  ];

  // Use dynamic logos if available, otherwise use static
  const partnerLogos =
    dynamicLogos.length > 0
      ? dynamicLogos.map((url, index) => ({
          name: `Partner ${index + 1}`,
          light: url,
          dark: url,
        }))
      : staticLogos;

  const logoTrack = [
    ...partnerLogos,
    ...partnerLogos,
    ...partnerLogos,
    ...partnerLogos,
  ];

  const getLogoSrc = (logo: { light: string; dark?: string }) => {
    if (!mounted) {
      return logo.light.startsWith("http")
        ? logo.light
        : `/images/${logo.light}.webp`;
    }

    const currentTheme = theme === "system" ? systemTheme : theme;
    const shouldUseDark = currentTheme === "dark" && logo.dark;
    const logoUrl = shouldUseDark ? logo.dark : logo.light;

    return logoUrl?.startsWith("http") ? logoUrl : `/images/${logoUrl}.webp`;
  };

  return (
    <section
      id="partners"
      className="dark:bg-upz-dark-800 bg-gray-50 py-20 max-md:pb-0 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-upz-dark-600 mb-2 text-2xl font-medium dark:text-white">
            {t("subtitle")}
          </p>
          <h2 className="text-upz-dark-600 text-4xl font-bold md:text-5xl dark:text-white">
            {t("title")}{" "}
            <span className="text-upz-purple-500">{t("titleHighlight")}</span>
          </h2>
        </div>

        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-start gap-8 lg:flex-row"
        >
          {/* Left: Image with overlays */}
          <div className="flex-1 lg:max-w-2xl">
            <div className="relative">
              <Image
                src="/images/bussiness_01.webp"
                alt="Business Partnership"
                width={800}
                height={600}
                className="w-full rounded-2xl"
              />

              {/* Purple overlay card */}
              <div
                className={cn(
                  "bg-primary-light absolute top-4 max-w-[200px] overflow-hidden rounded-xl p-4 text-white",
                  isRTL ? "right-4" : "left-4",
                )}
              >
                <Image
                  src="/images/partner-brands-01.webp"
                  alt="Partner Brands"
                  width={100}
                  height={80}
                  className={cn(
                    "relative top-[-20px] left-[-20px] mb-2",
                    isRTL && "scale-x-[-1] transform",
                  )}
                />
                <p className="-mt-3 text-[28px] font-semibold lg:text-[40px]">
                  10,000+
                </p>
                <p className="text-sm">{t("partnerBrands")}</p>
              </div>

              {/* Dark overlay card */}
              <div
                className={cn(
                  "overlay-card-dark absolute bottom-4 rounded-2xl p-4 text-white lg:p-6",
                  isRTL ? "left-4" : "right-4",
                )}
              >
                <Image
                  src="/images/partner-brands-02.webp"
                  alt="Revenue Growth"
                  width={60}
                  height={60}
                  className="mb-2"
                />
                <p className="text-[25px] font-bold lg:text-[40px]">54M+</p>
                <p className="text-sm font-normal">{t("revenueGrowth")}</p>
              </div>

              {/* Join as partner button */}
              <Link
                href="#join"
                className={cn(
                  "absolute right-0 bottom-[10px] left-0 w-[60%] lg:w-1/2",
                  "bg-cover bg-no-repeat font-semibold text-white",
                  "rounded-b-2xl px-8 py-2 text-center max-md:pt-3 lg:py-5",
                  "transition-opacity hover:opacity-90",
                  isRTL && "scale-x-[-1] transform",
                )}
                style={{
                  backgroundImage: "url(/images/join_as_partner.webp)",
                  backgroundSize: "100% 100%",
                }}
              >
                <span
                  className={cn(
                    "relative top-[-6px] h-[48px]",
                    isRTL && "inline-block scale-x-[-1] transform",
                  )}
                >
                  {t("joinAsPartner")} →
                </span>
              </Link>
            </div>
          </div>

          {/* Right: Scrolling logos */}
          <div className="h-[200px] flex-1 overflow-hidden lg:h-[700px] lg:max-w-md">
            <div className="flex h-full max-md:h-[400px]">
              {/* First column - scrolling up */}
              <div className="animate-scroll-up flex flex-col">
                {logoTrack.map((logo, index) => (
                  <div
                    key={`up-${index}`}
                    className="bg-upz-gray-300 dark:bg-upz-dark-100 m-4 flex h-[140px] w-[140px] flex-shrink-0 items-center justify-center rounded-2xl p-4 lg:h-[200px] lg:w-[200px] lg:p-8"
                  >
                    <div className="relative h-[70px] w-[70px] lg:h-[140px] lg:w-[140px]">
                      <Image
                        src={getLogoSrc(logo)}
                        alt={logo.name}
                        fill
                        sizes="100vw"
                        className="h-full w-full object-contain object-center"
                        priority={false}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Second column - scrolling down */}
              <div className="animate-scroll-down flex flex-col">
                {logoTrack.map((logo, index) => (
                  <div
                    key={`down-${index}`}
                    className="bg-upz-gray-300 dark:bg-upz-dark-100 m-4 flex h-[140px] w-[140px] flex-shrink-0 items-center justify-center rounded-2xl p-4 lg:h-[200px] lg:w-[200px] lg:p-8"
                  >
                    <div className="relative h-[70px] w-[70px] lg:h-[100px] lg:w-[100px]">
                      <Image
                        src={getLogoSrc(logo)}
                        alt={logo.name}
                        fill
                        sizes="100vw"
                        className="h-full w-full object-contain"
                        priority={false}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
