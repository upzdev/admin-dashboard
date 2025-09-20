"use client"

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'

export function Hero() {
  const t = useTranslations('hero')
  const locale = useLocale()
  const isRTL = locale === 'ar'

  return (
    <section className="relative bg-[#7a61fd] text-white pt-10">
      <div className="mx-auto max-w-[90%] lg:max-w-[80%] 3xl:max-w-[70%] px-4">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={cn(
              "text-center lg:text-left text-white",
              isRTL && "lg:text-right"
            )}
          >
            <h1 className="text-hero font-bold text-white leading-[1.2] mb-6">
              {t('title')}
              <br />
              <span className="hero-highlight">
                {t('titleHighlight')}
              </span>
            </h1>
            
            <p className="text-lg text-upz-purple-300 mt-5 leading-[1.6] mb-8">
              {t('subtitle')}
            </p>

            <div className={cn(
              "flex flex-wrap gap-2 justify-center lg:justify-start mt-4 items-center",
              isRTL && "lg:justify-end"
            )}>
              <Link href="#" className="inline-block">
                <Image
                  src="/images/appstore.webp"
                  alt="Download on App Store"
                  width={200}
                  height={60}
                  className="max-w-[200px] w-auto h-auto transition-transform hover:-translate-y-[5px]"
                />
              </Link>
              <Link href="#" className="inline-block">
                <Image
                  src="/images/googleplay.webp"
                  alt="Get it on Google Play"
                  width={200}
                  height={60}
                  className="max-w-[200px] w-auto h-auto transition-transform hover:-translate-y-[5px]"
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
            <div className="relative w-full max-w-[600px] z-[1] xl:bottom-[-140px]">
              <Image
                src="/images/hero_devices_img.webp"
                alt="UPZ App Mockup"
                width={600}
                height={700}
                className="max-h-[700px] w-full h-auto object-contain relative"
                style={{
                  transform: 'rotate(-10deg)',
                  transition: 'transform 2s'
                }}
                priority
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}