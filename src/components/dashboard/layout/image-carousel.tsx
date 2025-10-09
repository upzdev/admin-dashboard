"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const carouselImages = [
  {
    src: "/images/dashboard/carousel-img-1.webp",
    alt: "Modern workspace",
    title: "Secure Authentication",
    description: "Enterprise-grade security for your applications",
  },
  {
    src: "/images/dashboard/carousel-img-2.webp",
    alt: "Team collaboration",
    title: "Team Collaboration",
    description: "Work together seamlessly with advanced tools",
  },
  {
    src: "/images/dashboard/carousel-img-3.webp",
    alt: "Analytics dashboard",
    title: "Advanced Analytics",
    description: "Gain insights with powerful analytics tools",
  },
];

interface ImageCarouselProps {
  isRTL?: boolean;
}

export function ImageCarousel({ isRTL = false }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % carouselImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToPrevious = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? carouselImages.length - 1 : prev - 1,
    );
    setIsAutoPlaying(false);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % carouselImages.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  return (
    <div className="bg-muted/20 relative h-full w-full overflow-hidden">
      {/* Images */}
      <div className="relative h-full">
        {carouselImages.map((image, index) => (
          <div
            key={index}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-in-out",
              index === currentIndex ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={image.src || "/placeholder.svg"}
              alt={image.alt}
              fill
              className="object-cover"
              priority={index === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

            {/* Content Overlay */}
            <div
              className={cn(
                "absolute right-0 bottom-0 left-0 p-8 text-white",
                isRTL && "text-right",
              )}
            >
              <h3 className="mb-2 text-2xl font-bold text-balance">
                {image.title}
              </h3>
              <p className="text-lg text-pretty opacity-90">
                {image.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "absolute top-1/2 z-10 h-12 w-12 -translate-y-1/2 rounded-full border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
          isRTL ? "right-4" : "left-4",
        )}
        onClick={isRTL ? goToNext : goToPrevious}
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "absolute top-1/2 z-10 h-12 w-12 -translate-y-1/2 rounded-full border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
          isRTL ? "left-4" : "right-4",
        )}
        onClick={isRTL ? goToPrevious : goToNext}
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Dots Indicator */}
      <div
        className={cn(
          "absolute bottom-4 z-10 flex gap-2",
          isRTL ? "left-8" : "right-8",
        )}
      >
        {carouselImages.map((_, index) => (
          <button
            key={index}
            className={cn(
              "h-2 w-2 rounded-full transition-all duration-300",
              index === currentIndex
                ? "w-8 bg-white"
                : "bg-white/50 hover:bg-white/70",
            )}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}
