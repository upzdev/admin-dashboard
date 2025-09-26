import { Footer } from '@/components/landing/layout/footer';
import { Header } from '@/components/landing/layout/header';
import { Locale } from '@/lib/i18n/config';
import {ReactNode} from 'react';

interface Props {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function LandingLayout({children, params}: Props) {
    const { locale } = await params;

    console.log(locale)

  return <>
    <Header locale={locale as Locale} />
                  {children}
                  <Footer />
  </>;
}