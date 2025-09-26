"use client"

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { useInView } from 'react-intersection-observer'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export function HowItWorks() {
  const t = useTranslations('howItWorks')
  const { theme, systemTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const steps = t.raw('steps') as Array<{
    title: string
    titleHighlight: string
  }>

  const getStepImage = (index: number) => {
    if (!mounted) {
      return `/images/how_it_works_0${index + 1}.webp`
    }
    
    const currentTheme = theme === 'system' ? systemTheme : theme
    const suffix = currentTheme === 'dark' ? '_dark' : ''
    return `/images/how_it_works_0${index + 1}${suffix}.webp`
  }

  return (
    <section 
      id="how" 
      className={cn(
        "py-20 md:py-32",
        "bg-upz-purple-50 dark:bg-upz-dark-600"
      )}
    >
      <div className="3xl:max-w-[70%] max-w-[90%] md:max-w-[80%] mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center md:text-left"
        >
          <p className="text-2xl font-light text-upz-dark-600 dark:text-white mb-2">
            {t('subtitle')}
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-upz-dark-600 dark:text-white mb-12">
            {t('title')} <span className="text-upz-purple-500">{t('titleHighlight')}</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(
                "bg-white dark:bg-upz-dark-400 rounded-2xl p-6 pb-0 text-center",
                "shadow-sm hover:shadow-lg transition-all duration-300",
                "hover:-translate-y-1"
              )}
            >
              <h3 className="text-xl md:text-2xl font-semibold mb-4 text-upz-dark-600 dark:text-white text-left">
                {step.title}
                <br />
                <span className="text-upz-purple-500">{step.titleHighlight}</span>
              </h3>
              <div className="relative h-[180px] w-full">
                <Image
                  src={getStepImage(index)}
                  alt={`${step.title} ${step.titleHighlight}`}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority={false}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}