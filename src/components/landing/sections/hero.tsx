"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/hooks/use-locale";
import { cn } from "@/lib/utils";

export function Hero() {
  const t = useTranslations("hero");
  const locale = useLocale();
  const isRTL = locale === "ar";

  return (
    <section className="relative bg-[#7a61fd] pt-10 text-white">
      <div className="3xl:max-w-[70%] mx-auto max-w-[90%] px-4 lg:max-w-[80%]">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={cn(
              "text-center text-white lg:text-left",
              isRTL && "lg:text-right",
            )}
          >
            <h1 className="text-hero mb-6 leading-[1.2] font-bold text-white">
              {t("title")}
              <br />
              <span className="hero-highlight">{t("titleHighlight")}</span>
            </h1>

            <p className="text-upz-purple-300 mt-5 mb-8 text-lg leading-[1.6]">
              {t("subtitle")}
            </p>

            <div
              className={cn(
                "mt-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start",
                isRTL && "lg:justify-end",
              )}
            >
              <Link href="#" className="inline-block">
                <Image
                  src="/images/appstore.webp"
                  alt="Download on App Store"
                  width={200}
                  height={60}
                  className="h-auto w-auto max-w-[200px] transition-transform hover:-translate-y-[5px]"
                />
              </Link>
              <Link href="#" className="inline-block">
                <Image
                  src="/images/googleplay.webp"
                  alt="Get it on Google Play"
                  width={200}
                  height={60}
                  className="h-auto w-auto max-w-[200px] transition-transform hover:-translate-y-[5px]"
                />
              </Link>
            </div>
          </motion.div>

          {/* Phone Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative flex justify-center"
          >
            <div className="relative z-[1] w-full max-w-[600px] xl:bottom-[-140px]">
              <Image
                src="/images/hero_devices_img.webp"
                alt="UPZ App Mockup"
                width={600}
                height={700}
                className="relative h-auto max-h-[700px] w-full object-contain"
                style={{
                  transform: "rotate(-10deg)",
                  transition: "transform 2s",
                }}
                priority
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
