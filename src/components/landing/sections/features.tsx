"use client"

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { useInView } from 'react-intersection-observer'
import { cn } from '@/lib/utils'
import { useLocale } from '@/hooks/use-locale'

export function Features() {
  const t = useTranslations('features')
  const locale = useLocale()
  const isRTL = locale === 'ar'
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  })

  const features = t.raw('items') as string[]

  const featureIcons = [
    'features_icon_01',
    'features_icon_02',
    'features_icon_03',
    'features_icon_04',
    'features_icon_05',
  ]

  return (
    <section 
      id="features" 
      className="py-20 md:py-32 bg-upz-purple-100 dark:bg-upz-dark-500 relative overflow-hidden"
    >
      <div className="3xl:max-w-[70%] max-w-[90%] md:max-w-[80%] mx-auto">
        <div className={cn("mb-12", isRTL ? "text-right" : "text-right")}>
          <p className="text-2xl font-medium text-upz-dark-600 dark:text-white mb-2">
            {t('subtitle')}
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-upz-dark-600 dark:text-white">
            <span className="relative inline-block">
              <span className="relative z-10 px-4 py-2">
                {t('title')}
              </span>
              <svg
                className="absolute inset-0 w-full h-full"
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
            </span>{' '}
            <span className="text-upz-purple-500">{t('titleHighlight')}</span>
          </h2>
        </div>

        <div ref={ref} className="grid md:grid-cols-12 gap-8 items-stretch">
          {/* Image Card */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="md:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden h-full">
              <Image
                src="/images/features_01.webp"
                alt={t('imageCaption')}
                width={500}
                height={400}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-white font-bold text-2xl md:text-3xl">
                  {t('imageCaption')}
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
            <div className={cn(
              "bg-white dark:bg-upz-dark-100 rounded-2xl p-8 h-full",
              "shadow-sm relative overflow-hidden"
            )}>
              {/* Background Shape */}
              <div 
                className={cn(
                  "absolute bottom-0 w-1/2 h-[118%] opacity-[0.5]",
                  isRTL ? "right-0" : "left-0"
                )}
                style={{
                  background: 'url(/images/feature_bg_shape.webp) no-repeat',
                  backgroundSize: 'contain',
                  backgroundPosition: 'bottom left',
                }}
              />

              <ul className="space-y-4 relative z-10">
                {features.map((feature, index) => (
                  <li
                    key={index}
                    className={cn(
                      "flex items-center justify-end py-4 gap-6",
                      "border-b border-gray-100 dark:border-upz-dark-200 last:border-b-0",
                      "text-upz-dark-600 dark:text-white font-medium"
                    )}
                  >
                    <span className="text-base md:text-lg">{feature}</span>
                    <Image
                      src={`/images/${featureIcons[index]}.webp`}
                      alt={feature}
                      width={24}
                      height={24}
                      className="w-6 h-6"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}