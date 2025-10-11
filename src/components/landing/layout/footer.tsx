"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";

export function Footer() {
  const t = useTranslations("footer");
  const { locale } = useParams();

  return (
    <footer className="bg-upz-dark-700 text-white dark:bg-black">
      <div className="3xl:max-w-[70%] mx-auto max-w-[90%] lg:max-w-[80%]">
        {/* Top Section */}
        <div className="flex flex-col items-center justify-between gap-8 py-12 lg:flex-row">
          {/* Left: Contact Info */}
          <div className="flex flex-col gap-4">
            <Link
              href={`mailto:${t("email")}`}
              className="hover:text-primary-light flex items-center gap-3 text-white transition-colors"
            >
              <Image
                src="/images/footer_email.webp"
                alt="Email"
                width={24}
                height={24}
              />
              <span>{t("email")}</span>
            </Link>
            <Link
              href={`tel:${t("phone")}`}
              className="hover:text-primary-light flex items-center gap-3 text-white transition-colors"
            >
              <Image
                src="/images/footer_phone.webp"
                alt="Phone"
                width={24}
                height={24}
              />
              <span>{t("phone")}</span>
            </Link>
          </div>

          {/* Center: Logo and Dashboard Button */}
          <div className="flex flex-col items-center gap-8">
            <Image
              src="/images/footer_logo.webp"
              alt="UPZ Logo"
              width={100}
              height={50}
              className="h-12 w-auto"
            />
            <Button
              asChild
              className="bg-upz-purple-500 hover:bg-primary-dark h-auto rounded-[10px] px-10 py-[12.8px] font-semibold text-white"
            >
              <Link href={`/${locale}/login`}>{t("loginToDashboard")}</Link>
            </Button>
          </div>

          {/* Right: Social Links */}
          <div className="text-center">
            <p className="mb-4 text-gray-400">{t("connectWithUs")}</p>
            <div className="flex justify-center gap-4">
              <Link
                href="#"
                className="transition-opacity hover:opacity-80"
                aria-label="Facebook"
              >
                <Image
                  src="/images/footer_fb.webp"
                  alt="Facebook"
                  width={30}
                  height={30}
                />
              </Link>
              <Link
                href="#"
                className="transition-opacity hover:opacity-80"
                aria-label="LinkedIn"
              >
                <Image
                  src="/images/footer_linkdin.webp"
                  alt="LinkedIn"
                  width={30}
                  height={30}
                />
              </Link>
              <Link
                href="#"
                className="transition-opacity hover:opacity-80"
                aria-label="Instagram"
              >
                <Image
                  src="/images/footer_insta.webp"
                  alt="Instagram"
                  width={30}
                  height={30}
                />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="bg-black/50 dark:bg-black">
        <div className="3xl:max-w-[70%] mx-auto max-w-[90%] py-4 lg:max-w-[80%]">
          <div className="flex flex-col items-center justify-between gap-4 text-sm md:flex-row">
            <p className="text-gray-400">{t("copyright")}</p>
            <div className="flex gap-6">
              <Link
                href="#"
                className="hover:text-primary-light text-white underline transition-colors"
              >
                {t("termsConditions")}
              </Link>
              <Link
                href="#"
                className="hover:text-primary-light text-white underline transition-colors"
              >
                {t("privacyPolicies")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
