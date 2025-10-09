import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
// import { getMessages } from 'next-intl/server'
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { Header } from "@/components/landing/layout/header";
import { Footer } from "@/components/landing/layout/footer";
import { Toaster } from "@/components/ui/sonner";
import { routing } from "@/lib/i18n/routing";
import "@/app/globals.css";
import QueryProvider from "@/providers/query-provider";

const montserrat = Montserrat({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "UPZ - Your Everyday Spending, Now Packed with Perks",
  description:
    "UPZ transforms your daily routine into a rewarding experience, no matter where you shop or dine.",
  keywords: "rewards, cashback, shopping, dining, loyalty program",
  authors: [{ name: "UPZ Team" }],
  creator: "UPZ",
  publisher: "UPZ",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: Props) {
  // Validate locale
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // const messages = await getMessages()

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <body className={`${montserrat.variable} antialiased`}>
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <NextIntlClientProvider>
              <div className="bg-background min-h-screen antialiased">
                {/* <Header locale={locale} /> */}
                <main>{children}</main>
                {/* <Footer /> */}
              </div>
              <Toaster />
            </NextIntlClientProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
