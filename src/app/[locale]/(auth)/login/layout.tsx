import { routing } from '@/lib/i18n/routing';
import AuthHeader from '@/components/dashboard/layout/auth-header';
import { cn } from '@/lib/utils';
import { ImageCarousel } from '@/components/dashboard/layout/image-carousel';
import { Locale } from '@/lib/i18n/config';

interface Props {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function AuthLayout({children, params}: Props) {
    const { locale } = await params;
    
  
  return (
    <div className={cn("min-h-screen flex", locale === "ar" && "rtl")}>
      {/* Left Side - Login Form */}
      <div className={cn("flex-1 flex flex-col p-8 bg-white dark:bg-upz-dark-700", "lg:max-w-lg xl:max-w-xl", locale === "ar" && "order-2")}>
        <AuthHeader locale={locale as Locale}/>

        <div className="flex-1 flex items-center justify-center">
          {children}
        </div>
      </div>

      {/* Right Side - Image Carousel */}
      <div className={cn("flex-1 hidden lg:block", locale === "ar" && "order-1")}>
        <ImageCarousel isRTL={locale === "ar"} />
      </div>
    </div>
  )
}