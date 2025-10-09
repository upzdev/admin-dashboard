"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  getBusinessTypes,
  createWaitlistRequest,
} from "@/services/waitlist-service";
import { handleApiError } from "@/lib/error-handler";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const formSchema = z.object({
  brandName: z.string().min(2, "Brand name must be at least 2 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address"),
  businessType: z.string().min(1, "Please select a business type"),
  message: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function ContactForm() {
  const t = useTranslations("contact");
  const tForm = useTranslations("contact.form");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [businessTypes, setBusinessTypes] = useState<string[]>([]);
  const [isLoadingBusinessTypes, setIsLoadingBusinessTypes] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [ref, inView] = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });
  const mounted = useRef(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      brandName: "",
      name: "",
      phone: "",
      email: "",
      businessType: "",
      message: "",
    },
  });

  // Fetch business types
  useEffect(() => {
    mounted.current = true;

    const fetchBusinessTypes = async () => {
      try {
        const response = await getBusinessTypes();

        if (response.success && response.data) {
          setBusinessTypes(response.data);
        } else {
          setBusinessTypes([]);
        }
      } catch (error) {
        setBusinessTypes([]);
      } finally {
        setIsLoadingBusinessTypes(false);
      }
    };

    if (mounted.current) {
      fetchBusinessTypes();
    }

    return () => {
      mounted.current = false;
    };
  }, []);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const payload = {
        email: data.email,
        brandName: data.brandName,
        phoneNumber: data.phone,
        name: data.name,
        businessType: data.businessType,
        message: data.message || "",
      };

      const response = await createWaitlistRequest(payload);

      if (response.success) {
        // Success
        toast.success(tForm("success"));
        form.reset();
      } else {
        // Handle non-successful response
        const errorMessage =
          Array.isArray(response.messages) && response.messages.length > 0
            ? response.messages[0]
            : response.message || tForm("error");

        setApiError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (error) {
      const errorResult = handleApiError(error);

      setApiError(errorResult.message);
      toast.error(errorResult.message);

      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="join"
      className="dark:bg-upz-dark-600 relative overflow-hidden bg-gray-50 py-20 md:py-32"
    >
      {/* Background decorations */}
      <div
        className="absolute bottom-0 left-[-4%] h-full w-[14%]"
        style={{
          background: "url(/images/form-bg-01.webp) no-repeat",
          backgroundSize: "contain",
        }}
      />
      <div
        className="absolute right-[-5%] bottom-[-13%] h-full w-[14%]"
        style={{
          background: "url(/images/form-bg-02.webp) no-repeat",
          backgroundSize: "contain",
        }}
      />

      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="relative z-10 mx-auto max-w-[80%] xl:max-w-[960px]"
      >
        <div className="mb-12 text-center">
          <h4 className="text-upz-dark-600 mb-2 text-2xl font-normal dark:text-white">
            {t("subtitle")}
          </h4>
          <h2 className="text-upz-dark-600 text-4xl font-bold md:text-5xl dark:text-white">
            {t("title")}{" "}
            <span className="text-upz-purple-500">{t("titleHighlight")}</span>
          </h2>
        </div>

        {/* API Error Alert */}
        {apiError && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{apiError}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="brandName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">
                      {tForm("brandName")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tForm("brandNamePlaceholder")}
                        {...field}
                        className="dark:bg-upz-dark-400 h-auto border-0 bg-gray-100 px-[16px] py-[14px] text-sm"
                        disabled={isSubmitting}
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
                    <FormLabel className="text-base font-semibold">
                      {tForm("name")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={tForm("namePlaceholder")}
                        {...field}
                        className="dark:bg-upz-dark-400 h-auto border-0 bg-gray-100 px-[16px] py-[14px] text-sm"
                        disabled={isSubmitting}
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
                    <FormLabel className="text-base font-semibold">
                      {tForm("phone")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder={tForm("phonePlaceholder")}
                        {...field}
                        className="dark:bg-upz-dark-400 h-auto border-0 bg-gray-100 px-[16px] py-[14px] text-sm"
                        disabled={isSubmitting}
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
                    <FormLabel className="text-base font-semibold">
                      {tForm("email")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder={tForm("emailPlaceholder")}
                        {...field}
                        className="dark:bg-upz-dark-400 h-auto border-0 bg-gray-100 px-[16px] py-[14px] text-sm"
                        disabled={isSubmitting}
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
                  <FormLabel className="text-base font-semibold">
                    {tForm("businessType")}
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoadingBusinessTypes || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger className="dark:bg-upz-dark-400 h-auto w-full border-0 bg-gray-100 px-[16px] py-[14px] text-sm">
                        <SelectValue
                          placeholder={
                            isLoadingBusinessTypes
                              ? "Loading business types..."
                              : tForm("businessTypePlaceholder")
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {businessTypes.length > 0 ? (
                        businessTypes.map((type, index) => (
                          <SelectItem key={index} value={type}>
                            {type}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No business types available
                        </SelectItem>
                      )}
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
                  <FormLabel className="text-base font-semibold">
                    {tForm("message")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={tForm("messagePlaceholder")}
                      className="dark:bg-upz-dark-400 resize-none border-0 bg-gray-100"
                      rows={5}
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="bg-upz-purple-500 hover:bg-primary-dark h-auto w-full p-[14px] font-bold text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? tForm("submitting") : tForm("submit")}
            </Button>
          </form>
        </Form>
      </motion.div>
    </section>
  );
}
