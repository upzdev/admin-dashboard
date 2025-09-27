"use client"

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useInView } from 'react-intersection-observer'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'
import { useLocale } from '@/hooks/use-locale'
import { useEffect, useState } from 'react'
import { getTopBrandLogos } from '@/services/waitlist-service' // Adjust path as needed

export function Partners() {
  const t = useTranslations('partners')
  const { theme, systemTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [dynamicLogos, setDynamicLogos] = useState<string[]>([])
  const locale = useLocale()
  const isRTL = locale === 'ar'
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  })

  console.log(dynamicLogos);

  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch dynamic logos
  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const response = await getTopBrandLogos()
        if (response.data && response.data.length > 0) {
          setDynamicLogos(response.data)
        }
      } catch (error) {
        console.error('Failed to fetch logos:', error)
      }
    }

    fetchLogos()
  }, [])

  const staticLogos = [
    { name: 'Amazon', light: 'slider_icon_01', dark: 'slider_icon_01_dark' },
    { name: 'Sera', light: 'slider_icon_02', dark: 'slider_icon_02' },
    { name: 'QNB', light: 'slider_icon_03', dark: 'slider_icon_03_dark' },
    { name: 'SNB', light: 'slider_icon_04', dark: 'slider_icon_04_dark' },
  ]

  // Use dynamic logos if available, otherwise use static
  const partnerLogos = dynamicLogos.length > 0 
    ? dynamicLogos.map((url, index) => ({
        name: `Partner ${index + 1}`,
        light: url,
        dark: url
      }))
    : staticLogos

  const logoTrack = [...partnerLogos, ...partnerLogos, ...partnerLogos, ...partnerLogos]

  const getLogoSrc = (logo: { light: string; dark?: string }) => {
    if (!mounted) {
      return logo.light.startsWith('http') ? logo.light : `/images/${logo.light}.webp`
    }
    
    const currentTheme = theme === 'system' ? systemTheme : theme
    const shouldUseDark = currentTheme === 'dark' && logo.dark
    const logoUrl = shouldUseDark ? logo.dark : logo.light
    
    return logoUrl?.startsWith('http') ? logoUrl : `/images/${logoUrl}.webp`
  }

  return (
    <section 
      id="partners" 
      className="py-20 max-md:pb-0 md:py-32 bg-gray-50 dark:bg-upz-dark-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-2xl font-medium text-upz-dark-600 dark:text-white mb-2">
            {t('subtitle')}
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-upz-dark-600 dark:text-white">
            {t('title')} <span className="text-upz-purple-500">{t('titleHighlight')}</span>
          </h2>
        </div>

        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="flex flex-col lg:flex-row gap-8 items-start"
        >
          {/* Left: Image with overlays */}
          <div className="flex-1 lg:max-w-2xl">
            <div className="relative">
              <Image
                src="/images/bussiness_01.webp"
                alt="Business Partnership"
                width={800}
                height={600}
                className="rounded-2xl w-full"
              />

              {/* Purple overlay card */}
              <div className={cn(
                "absolute top-4 bg-primary-light text-white rounded-xl overflow-hidden p-4 max-w-[200px]",
                isRTL ? "right-4" : "left-4"
              )}>
                <Image
                  src="/images/partner-brands-01.webp"
                  alt="Partner Brands"
                  width={100}
                  height={80}
                  className={cn("mb-2 left-[-20px] top-[-20px] relative", isRTL && "transform scale-x-[-1]")}
                />
                <p className="lg:text-[40px] text-[28px] font-semibold -mt-3">10,000+</p>
                <p className="text-sm">{t('partnerBrands')}</p>
              </div>

              {/* Dark overlay card */}
              <div className={cn(
                "absolute bottom-4 overlay-card-dark text-white rounded-2xl p-4 lg:p-6",
                isRTL ? "left-4" : "right-4"
              )}>
                <Image
                  src="/images/partner-brands-02.webp"
                  alt="Revenue Growth"
                  width={60}
                  height={60}
                  className="mb-2"
                />
                <p className="lg:text-[40px] text-[25px] font-bold">54M+</p>
                <p className="text-sm font-normal">{t('revenueGrowth')}</p>
              </div>

              {/* Join as partner button */}
              <Link
                href="#join"
                className={cn(
                  "absolute bottom-[10px] left-0 right-0 w-[60%] lg:w-1/2",
                  "bg-cover bg-no-repeat text-white font-semibold",
                  "px-8 lg:py-5 py-2 max-md:pt-3 rounded-b-2xl text-center",
                  "transition-opacity hover:opacity-90",
                  isRTL && "transform scale-x-[-1]"
                )}
                style={{
                  backgroundImage: 'url(/images/join_as_partner.webp)',
                  backgroundSize: '100% 100%',
                }}
              >
                <span className={cn("h-[48px] relative top-[-6px]", isRTL && "transform scale-x-[-1] inline-block")}>
                  {t('joinAsPartner')} →
                </span>
              </Link>
            </div>
          </div>

          {/* Right: Scrolling logos */}
          <div className="flex-1 lg:max-w-md overflow-hidden h-[200px] lg:h-[700px]">
            <div className="flex max-md:h-[400px] h-full">
              {/* First column - scrolling up */}
              <div className="flex flex-col animate-scroll-up">
                {logoTrack.map((logo, index) => (
                  <div
                    key={`up-${index}`}
                    className="rounded-2xl p-4 lg:p-8 m-4 flex-shrink-0 h-[140px] flex justify-center items-center w-[140px] lg:h-[200px] lg:w-[200px] bg-upz-gray-300 dark:bg-upz-dark-100"
                  >
                    <div className="relative h-[70px] w-[70px] lg:h-[140px] lg:w-[140px]">
                      <Image
                      src={getLogoSrc(logo)}
                      alt={logo.name}
                      fill
                      sizes="100vw"
                      className="w-full h-full object-contain object-center"
                      priority={false}
                    />
                    </div>
                  </div>
                ))}
              </div>

              {/* Second column - scrolling down */}
              <div className="flex flex-col animate-scroll-down">
                {logoTrack.map((logo, index) => (
                  <div
                    key={`down-${index}`}
                    className="lg:h-[200px] flex justify-center items-center lg:w-[200px] h-[140px] w-[140px] rounded-2xl p-4 lg:p-8 m-4 flex-shrink-0 bg-upz-gray-300 dark:bg-upz-dark-100"
                  >
                    <div className="relative lg:h-[100px] h-[70px] w-[70px] lg:w-[100px]">
                      <Image
                      src={getLogoSrc(logo)}
                      alt={logo.name}
                      fill
                      sizes="100vw"
                      className="w-full h-full object-contain"
                      priority={false}
                    />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}