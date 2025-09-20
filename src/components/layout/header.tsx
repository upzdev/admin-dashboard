"use client"

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useScroll } from '@/hooks/use-scroll'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { Locale } from '@/lib/i18n/config'

interface HeaderProps {
  locale: Locale
}

export function Header({ locale }: HeaderProps) {
  const t = useTranslations('header')
  const scrolled = useScroll()
  const { theme, setTheme } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const navLinks = [
    { href: '#how', label: t('howItWorks') },
    { href: '#features', label: t('features') },
    { href: '#partners', label: t('ourPartners') },
    { href: '#join', label: t('joinWithUs') },
  ]

  const handleLanguageChange = (newLocale: string) => {
    const segments = pathname.split('/')
    segments[1] = newLocale
    router.push(segments.join('/'))
  }

  const handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full',
        theme === 'dark' ? 'bg-upz-dark-700' : 'bg-white'
      )}
    >
      <div className="lg:max-w-[80%] max-w-[90%] 3xl:max-w-[70%] mx-auto px-4 py-3">
        <div className="flex items-center">
          {/* Logo */}
          <div className="w-1/4 lg:w-auto">
            <Link href={`/${locale}`} className="flex items-center">
              <Image
                src={theme === 'dark' ? '/images/logo_dark.webp' : '/images/logo.webp'}
                alt="UPZ Logo"
                width={80}
                height={40}
                priority
                className="h-10 w-auto"
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:block flex-grow text-center">
            <nav className="inline-flex items-center gap-12">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-base font-medium transition-colors hover:text-primary",
                    theme === 'dark' ? 'text-white' : 'text-[#1f1f1f]'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center justify-end gap-3 w-1/4">
            {/* Language Switcher */}
            <div className="language-wrap">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className={cn(
                      "flex items-center gap-2 hover:bg-transparent p-0 h-auto",
                      theme === 'dark' && 'text-white'
                    )}
                  >
                    <Image
                      src={locale === 'ar' ? '/images/language-icon-ar.webp' : '/images/language-icon.webp'}
                      width={24}
                      height={24}
                      alt={locale.toUpperCase()}
                    />
                    <span>{locale.toUpperCase()}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[120px]">
                  <DropdownMenuItem onClick={() => handleLanguageChange('en')}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange('ar')}>
                    العربية
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Theme Toggle */}
            <div className="flex items-center gap-1">
              <Image
                src={theme === 'dark' ? '/images/sun-light.svg' : '/images/sun-dark.svg'}
                alt="Light mode"
                width={20}
                height={20}
                className="w-5 h-5"
              />
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={handleThemeToggle}
                className="mx-1 data-[state=checked]:bg-primary"
              />
              <Image
                src={theme === 'dark' ? '/images/moon-light.svg' : '/images/moon-dark.svg'}
                alt="Dark mode"
                width={20}
                height={20}
                className="w-5 h-5"
              />
            </div>
          </div>

          {/* Mobile Menu */}
          <div className="lg:hidden ml-auto">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <Menu className={cn(
                    "h-8 w-8",
                    theme === 'dark' ? 'text-white' : 'text-black'
                  )} />
                </Button>
              </SheetTrigger>
              <SheetContent 
                side={locale === 'ar' ? 'left' : 'right'} 
                className={cn(
                  "w-[300px] sm:w-[400px]",
                  theme === 'dark' && 'mobile-menu-dark'
                )}
              >
                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <h2 className={cn(
                      "text-lg font-semibold",
                      theme === 'dark' && 'text-white'
                    )}>{t('menu')}</h2>
                  </div>
                  
                  <nav className="flex flex-col gap-3">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          "text-base font-medium transition-colors hover:text-primary",
                          theme === 'dark' ? 'text-white' : 'text-[#1f1f1f]'
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>

                  <hr className={cn(
                    "border-t",
                    theme === 'dark' ? 'border-white' : 'border-gray-200'
                  )} />

                  <div className="flex justify-between items-center w-full">
                    {/* Mobile Language Switcher */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          className={cn(
                            "flex items-center gap-2 p-0 h-auto",
                            theme === 'dark' && 'text-white'
                          )}
                        >
                          <Image
                            src={locale === 'ar' ? '/images/language-icon-ar.webp' : '/images/language-icon.webp'}
                            width={24}
                            height={24}
                            alt={locale.toUpperCase()}
                          />
                          <span>{locale.toUpperCase()}</span>
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleLanguageChange('en')}>
                          English
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleLanguageChange('ar')}>
                          العربية
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Mobile Theme Toggle */}
                    <div className="flex items-center gap-2 p-2">
                      <Image
                        src={theme === 'dark' ? '/images/sun-light.svg' : '/images/sun-dark.svg'}
                        alt="Light mode"
                        width={20}
                        height={20}
                        className="w-5 h-5"
                      />
                      <Switch
                        checked={theme === 'dark'}
                        onCheckedChange={handleThemeToggle}
                        className="data-[state=checked]:bg-primary"
                      />
                      <Image
                        src={theme === 'dark' ? '/images/moon-light.svg' : '/images/moon-dark.svg'}
                        alt="Dark mode"
                        width={20}
                        height={20}
                        className="w-5 h-5"
                      />
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      
      {/* Header Divider */}
      <div className="header-divider" />
    </header>
  )
}