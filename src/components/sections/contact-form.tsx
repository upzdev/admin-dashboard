"use client"

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

const formSchema = z.object({
  brandName: z.string().min(2, 'Brand name must be at least 2 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  businessType: z.string().min(1, 'Please select a business type'),
  message: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

const WAITLIST_API_URL = process.env.NEXT_PUBLIC_WAITLIST_API_URL
export function ContactForm() {
  const t = useTranslations('contact')
  const tForm = useTranslations('contact.form')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  })

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      brandName: '',
      name: '',
      phone: '',
      email: '',
      businessType: '',
      message: '',
    },
  })

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    
    try {
      const payload = {
        email: data.email,
        brandName: data.brandName,
        phoneNumber: data.phone,
        name: data.name,
        businessType: data.businessType,
        message: data.message || '',
      }

      const response = await fetch(`${WAITLIST_API_URL}/v1/waitList/create-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.message || 'Failed to submit')
      }

      const result = await response.json()
      
      toast.success(tForm('success'))
      form.reset()
    } catch (error) {
      console.error('Form submission error:', error)
      toast.error(tForm('error'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section 
      id="join" 
      className="relative py-20 md:py-32 bg-gray-50 dark:bg-upz-dark-600 overflow-hidden"
    >
      {/* Background decorations */}
      <div 
        className="absolute bottom-0 left-[-4%] w-[14%] h-full"
        style={{
          background: 'url(/images/form-bg-01.webp) no-repeat',
          backgroundSize: 'contain',
        }}
      />
      <div 
        className="absolute bottom-[-13%] right-[-5%] w-[14%] h-full"
        style={{
          background: 'url(/images/form-bg-02.webp) no-repeat',
          backgroundSize: 'contain',
        }}
      />

      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-[80%] xl:max-w-[960px] relative z-10"
      >
        <div className="text-center mb-12">
          <h4 className="text-2xl font-normal text-upz-dark-600 dark:text-white mb-2">
            {t('subtitle')}
          </h4>
          <h2 className="text-4xl md:text-5xl font-bold text-upz-dark-600 dark:text-white">
            {t('title')} <span className="text-upz-purple-500">{t('titleHighlight')}</span>
          </h2>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="brandName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-base font-semibold'>{tForm('brandName')}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={tForm('brandNamePlaceholder')} 
                        {...field} 
                        className="bg-gray-100 dark:bg-upz-dark-400 border-0 py-[14px] px-[16px] h-auto text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-base font-semibold'>{tForm('name')}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={tForm('namePlaceholder')} 
                        {...field} 
                        className="bg-gray-100 dark:bg-upz-dark-400 border-0 py-[14px] px-[16px] h-auto text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-base font-semibold'>{tForm('phone')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="tel"
                        placeholder={tForm('phonePlaceholder')} 
                        {...field} 
                        className="bg-gray-100 dark:bg-upz-dark-400 border-0 py-[14px] px-[16px] h-auto text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-base font-semibold'>{tForm('email')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="email"
                        placeholder={tForm('emailPlaceholder')} 
                        {...field} 
                        className="bg-gray-100 dark:bg-upz-dark-400 border-0 py-[14px] px-[16px] text-sm h-auto"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="businessType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-base font-semibold'>{tForm('businessType')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-gray-100 dark:bg-upz-dark-400 border-0 w-full py-[14px] px-[16px] text-sm h-auto">
                        <SelectValue placeholder={tForm('businessTypePlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="retail">{tForm('businessTypes.retail')}</SelectItem>
                      <SelectItem value="food">{tForm('businessTypes.food')}</SelectItem>
                      <SelectItem value="services">{tForm('businessTypes.services')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-base font-semibold'>{tForm('message')}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={tForm('messagePlaceholder')}
                      className="resize-none bg-gray-100 dark:bg-upz-dark-400 border-0"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full bg-upz-purple-500 hover:bg-primary-dark text-white font-bold p-[14px] h-auto"
              disabled={isSubmitting}
            >
              {isSubmitting ? tForm('submitting') : tForm('submit')}
            </Button>
          </form>
        </Form>
      </motion.div>
    </section>
  )
}