import { cn } from "@/lib/utils";

interface WaveSectionProps {
  variant: "1" | "2" | "3" | "4" | "5" | "6";
  className?: string;
}

export function WaveSection({ variant, className }: WaveSectionProps) {
  const variants = {
    "1": "bg-upz-purple-500 after:bg-upz-purple-50",
    "2": "bg-upz-purple-50 after:bg-upz-purple-100",
    "3": "bg-upz-purple-100 after:bg-upz-gray-100",
    "4": "bg-upz-gray-100 after:bg-upz-purple-50",
    "5": "bg-upz-purple-50 after:bg-upz-gray-100",
    "6": "bg-upz-gray-100 after:bg-upz-dark-700",
  };

  const darkVariants = {
    "1": "dark:bg-upz-purple-500 dark:after:bg-upz-dark-600",
    "2": "dark:bg-upz-dark-600 dark:after:bg-upz-dark-500",
    "3": "dark:bg-upz-dark-500 dark:after:bg-upz-dark-800",
    "4": "dark:bg-upz-dark-800 dark:after:bg-upz-dark-300",
    "5": "dark:bg-upz-dark-300 dark:after:bg-upz-dark-500",
    "6": "dark:bg-upz-dark-500 dark:after:bg-black",
  };

  return (
    <div
      className={cn(
        "wave-section",
        variants[variant],
        darkVariants[variant],
        className,
      )}
    />
  );
}
