"use client"

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function Footer() {
  const t = useTranslations('footer')

  return (
    <footer className="bg-upz-dark-700 dark:bg-black text-white">
      <div className="mx-auto max-w-[90%] lg:max-w-[80%] 3xl:max-w-[70%]">
        {/* Top Section */}
        <div className="py-12 flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Left: Contact Info */}
          <div className="flex flex-col gap-4">
            <Link 
              href={`mailto:${t('email')}`}
              className="flex items-center gap-3 text-white hover:text-primary-light transition-colors"
            >
              <Image
                src="/images/footer_email.webp"
                alt="Email"
                width={24}
                height={24}
              />
              <span>{t('email')}</span>
            </Link>
            <Link 
              href={`tel:${t('phone')}`}
              className="flex items-center gap-3 text-white hover:text-primary-light transition-colors"
            >
              <Image
                src="/images/footer_phone.webp"
                alt="Phone"
                width={24}
                height={24}
              />
              <span>{t('phone')}</span>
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
              className="bg-upz-purple-500 hover:bg-primary-dark text-white font-semibold px-10 py-[12.8px] rounded-[10px] h-auto"
            >
              <Link href="#">
                {t('loginToDashboard')}
              </Link>
            </Button>
          </div>

          {/* Right: Social Links */}
          <div className="text-center">
            <p className="text-gray-400 mb-4">{t('connectWithUs')}</p>
            <div className="flex gap-4 justify-center">
              <Link 
                href="#" 
                className="hover:opacity-80 transition-opacity"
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
                className="hover:opacity-80 transition-opacity"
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
                className="hover:opacity-80 transition-opacity"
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
        <div className="mx-auto max-w-[90%] lg:max-w-[80%] 3xl:max-w-[70%] py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p className="text-gray-400">{t('copyright')}</p>
            <div className="flex gap-6">
              <Link 
                href="#" 
                className="text-white underline hover:text-primary-light transition-colors"
              >
                {t('termsConditions')}
              </Link>
              <Link 
                href="#" 
                className="text-white underline hover:text-primary-light transition-colors"
              >
                {t('privacyPolicies')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}