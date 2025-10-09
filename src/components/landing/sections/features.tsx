"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import Image from "next/image";
import { useInView } from "react-intersection-observer";
import { cn } from "@/lib/utils";
import { useLocale } from "@/hooks/use-locale";

export function Features() {
  const t = useTranslations("features");
  const locale = useLocale();
  const isRTL = locale === "ar";
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });

  const features = t.raw("items") as string[];

  const featureIcons = [
    "features_icon_01",
    "features_icon_02",
    "features_icon_03",
    "features_icon_04",
    "features_icon_05",
  ];

  return (
    <section
      id="features"
      className="bg-upz-purple-100 dark:bg-upz-dark-500 relative overflow-hidden py-20 md:py-32"
    >
      <div className="3xl:max-w-[70%] mx-auto max-w-[90%] md:max-w-[80%]">
        <div className={cn("mb-12", isRTL ? "text-right" : "text-right")}>
          <p className="text-upz-dark-600 mb-2 text-2xl font-medium dark:text-white">
            {t("subtitle")}
          </p>
          <h2 className="text-upz-dark-600 text-4xl font-bold md:text-5xl dark:text-white">
            <span className="relative inline-block">
              <span className="relative z-10 px-4 py-2">{t("title")}</span>
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 1086 260"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
              >
                <path
                  d="M46 130C298.5 90 621 75 808 85C941.5 95 975 100 975 100L964 200C964 200 773 160 546 170C319 180 130 225 130 225L120 180L58 190L46 130Z"
                  fill="#BD82FF"
                  className="dark:fill-primary-light"
                />
              </svg>
            </span>{" "}
            <span className="text-upz-purple-500">{t("titleHighlight")}</span>
          </h2>
        </div>

        <div ref={ref} className="grid items-stretch gap-8 md:grid-cols-12">
          {/* Image Card */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="md:col-span-5"
          >
            <div className="relative h-full overflow-hidden rounded-2xl">
              <Image
                src="/images/features_01.webp"
                alt={t("imageCaption")}
                width={500}
                height={400}
                className="h-full w-full object-cover"
              />
              <div className="absolute right-6 bottom-6 left-6">
                <p className="text-2xl font-bold text-white md:text-3xl">
                  {t("imageCaption")}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Features List */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -50 : 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="md:col-span-7"
          >
            <div
              className={cn(
                "dark:bg-upz-dark-100 h-full rounded-2xl bg-white p-8",
                "relative overflow-hidden shadow-sm",
              )}
            >
              {/* Background Shape */}
              <div
                className={cn(
                  "absolute bottom-0 h-[118%] w-1/2 opacity-[0.5]",
                  isRTL ? "right-0" : "left-0",
                )}
                style={{
                  background: "url(/images/feature_bg_shape.webp) no-repeat",
                  backgroundSize: "contain",
                  backgroundPosition: "bottom left",
                }}
              />

              <ul className="relative z-10 space-y-4">
                {features.map((feature, index) => (
                  <li
                    key={index}
                    className={cn(
                      "flex items-center justify-end gap-6 py-4",
                      "dark:border-upz-dark-200 border-b border-gray-100 last:border-b-0",
                      "text-upz-dark-600 font-medium dark:text-white",
                    )}
                  >
                    <span className="text-base md:text-lg">{feature}</span>
                    <Image
                      src={`/images/${featureIcons[index]}.webp`}
                      alt={feature}
                      width={24}
                      height={24}
                      className="h-6 w-6"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
