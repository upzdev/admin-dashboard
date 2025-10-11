"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useLocale } from "@/hooks/use-locale";
import { Button } from "@/components/ui/button";

export function AppCarousel() {
  const t = useTranslations("carousel");
  const locale = useLocale();
  const isRTL = locale === "ar";
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides = t.raw("slides") as Array<{
    title: string;
    description: string;
  }>;

  const images = [
    "/images/explore_01.webp",
    "/images/explore_02.webp",
    "/images/explore_03.webp",
    "/images/explore_04.webp",
  ];

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="bg-upz-purple-50 dark:bg-upz-dark-300 relative overflow-hidden py-20 md:py-32">
      {/* Background decoration */}
      <div
        className={cn(
          "absolute bottom-[20px] z-10 h-[300px] w-[300px]",
          isRTL ? "xl:left-[19%]" : "left-[11%]",
        )}
        style={{
          background: "url(/images/explore-bg.webp) no-repeat",
          backgroundSize: "contain",
        }}
      />

      <div className="3xl:max-w-[70%] relative z-20 mx-auto 2xl:max-w-[78%]">
        <div className={cn("flex flex-col items-center gap-12 lg:flex-row")}>
          {/* Text Content */}
          <div
            className={cn(
              "flex-1 text-center lg:text-left",
              isRTL && "lg:text-right",
            )}
          >
            <p className="text-upz-dark-600 mb-2 text-2xl font-normal dark:text-white">
              {t("subtitle")}
            </p>
            <h2 className="text-upz-dark-600 mb-12 text-4xl font-bold md:text-5xl dark:text-white">
              {t("title")}{" "}
              <span className="text-upz-purple-500">{t("titleHighlight")}</span>
            </h2>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-4"
              >
                <h3 className="text-upz-dark-600 text-2xl font-semibold dark:text-white">
                  {slides[currentIndex].title}
                </h3>
                <p className="text-upz-dark-600 dark:text-gray-300">
                  {slides[currentIndex].description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Phone Carousel */}
          <div className="relative flex-1">
            <div className="relative mx-auto max-w-[400px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.5 }}
                  className="relative mx-auto h-[500px] w-[239px]"
                >
                  <Image
                    src={images[currentIndex]}
                    alt={slides[currentIndex].title}
                    fill
                    sizes="100vw"
                    className="rounded-3xl"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Navigation Buttons */}
              <Button
                variant="ghost"
                size="icon"
                onClick={prevSlide}
                className={cn(
                  "absolute top-1/2 h-12 w-12 -translate-y-1/2 rounded-full",
                  "bg-transparent p-0 hover:bg-transparent",
                  isRTL ? "right-[-25px]" : "left-[-25px]",
                )}
                style={{
                  backgroundImage: "url(/images/arrow-left-bg.svg)",
                  backgroundSize: "contain",
                  backgroundRepeat: "no-repeat",
                }}
              >
                <span className="sr-only">Previous slide</span>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={nextSlide}
                className={cn(
                  "absolute top-1/2 h-12 w-12 -translate-y-1/2 rounded-full",
                  "bg-transparent p-0 hover:bg-transparent",
                  isRTL ? "left-[-25px]" : "right-[-25px]",
                )}
                style={{
                  backgroundImage: "url(/images/arrow-right-bg.svg)",
                  backgroundSize: "contain",
                  backgroundRepeat: "no-repeat",
                }}
              >
                <span className="sr-only">Next slide</span>
              </Button>
            </div>

            {/* Dots Indicator */}
            <div className="mt-8 flex justify-center gap-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={cn(
                    "h-2 w-2 rounded-full transition-all",
                    index === currentIndex
                      ? "bg-primary w-8"
                      : "bg-gray-300 dark:bg-gray-600",
                  )}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
