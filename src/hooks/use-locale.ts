import { useParams } from "next/navigation";
import { Locale } from "@/lib/i18n/config";

export function useLocale() {
  const params = useParams();
  return params.locale as Locale;
}
