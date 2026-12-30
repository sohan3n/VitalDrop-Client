"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  Clock,
  Droplet,
  HeartHandshake,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

import { PublicShell } from "@/components/shared/PublicShell";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().max(25, "Phone number is too long").optional(),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const STEPS = [
  {
    icon: UserPlus,
    title: "Register & Stay Ready",
    description:
      "Create your donor profile with your blood group, district, and upazila so nearby families can reach you quickly.",
    ctaLabel: "Join as a donor",
    href: "/register",
  },
  {
    icon: Search,
    title: "Find or Post Urgent Requests",
    description:
      "Browse verified pending requests across Bangladesh or post a hospital request in under a minute when every hour counts.",
    ctaLabel: "View requests",
    href: "/donation-requests",
  },
  {
    icon: HeartHandshake,
    title: "Donate & Track Impact",
    description:
      "Confirm a donation with one click, coordinate directly with the requester, and track every completed donation in your dashboard.",
    ctaLabel: "Search donors",
    href: "/search",
  },
];

const BLOOD_NOTES: Record<string, string> = {
  "A+": "Gives to A+, AB+",
  "A-": "Gives to A+, A-, AB+, AB-",
  "B+": "Gives to B+, AB+",
  "B-": "Gives to B+, B-, AB+, AB-",
  "AB+": "Universal recipient",
  "AB-": "Gives to AB+, AB-",
  "O+": "Gives to O+, A+, B+, AB+",
  "O-": "Universal donor",
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const { data: session } = useSession();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", message: "" },
  });

  async function onSubmit(values: ContactFormValues) {
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success("Message sent! Our team will contact you soon.");
      reset();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send message. Please try again."
      );
    }
  }

  return (
    <PublicShell>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#FEF2F2] blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <Badge className="mb-5 border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]">
              <Droplet className="mr-1.5 h-3.5 w-3.5 fill-[#B91C1C]" />
              Every Drop Bridges a Life
            </Badge>

            <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-5xl">
              Find Blood Donors Fast.{" "}
              <span className="text-[#B91C1C]">Save Lives Together.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              VitalDrop connects voluntary blood donors with families and
              hospitals across all 64 districts of Bangladesh—simple, verified,
              and built for urgent moments.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={session ? "/dashboard" : "/register"}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                )}
              >
                Join as a donor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/search"
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "border-slate-300 text-[#0F172A] hover:bg-slate-50"
                )}
              >
                <Search className="mr-2 h-4 w-4" />
                Search Donors
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6">
              <div>
                <p className="font-heading text-2xl font-bold text-[#0F172A]">
                  64
                </p>
                <p className="text-xs font-medium text-slate-500">Districts</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-[#0F172A]">
                  8
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Blood Groups
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-[#0F172A]">
                  24/7
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Urgent Requests
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <Card className="border-slate-200 bg-[#F8FAFC] shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-heading text-lg font-bold text-[#0F172A]">
                    Ready When It Matters
                  </CardTitle>
                  <ShieldCheck className="h-5 w-5 text-[#B91C1C]" />
                </div>
                <p className="text-sm text-slate-600">
                  Quick highlights of how VitalDrop keeps blood coordination
                  safe and fast.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    label: "District & Upazila Matching",
                    detail: "Search donors right where the hospital is located.",
                  },
                  {
                    label: "Role-Based Moderation",
                    detail: "Active admins & volunteers track urgent requests.",
                  },
                  {
                    label: "Live Status Tracking",
                    detail: "Pending → In Progress → Done with clear updates.",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-slate-200 bg-white p-4"
                  >
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Featured Section: Equal-Height Cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
            How VitalDrop Connects Lives
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Three straightforward steps to volunteer your blood group, locate
            nearby donors, or coordinate a hospital request.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="flex"
              >
                <Card className="flex h-full w-full flex-col border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="font-heading text-lg font-bold text-[#0F172A]">
                      {step.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col">
                    <p className="text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                    <div className="mt-auto pt-5">
                      <Link
                        href={step.href}
                        className="inline-flex items-center text-sm font-semibold text-[#B91C1C] hover:text-[#991B1B]"
                      >
                        {step.ctaLabel}
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Blood Group Quick Guide */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          transition={{ duration: 0.4 }}
          className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#0F172A] sm:text-xl">
                Blood Group Compatibility Quick Guide
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Always confirm final cross-matching with a qualified healthcare
                facility.
              </p>
            </div>
            <Link
              href="/search"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-fit border-slate-300 text-[#0F172A]"
              )}
            >
              Find by Blood Group
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BLOOD_GROUPS.map((group) => (
              <div
                key={group}
                className="flex flex-col justify-between rounded-xl border border-[#FECACA]/70 bg-[#FEF2F2]/60 p-4"
              >
                <span className="font-heading text-xl font-extrabold text-[#B91C1C]">
                  {group}
                </span>
                <span className="mt-1 text-xs font-medium text-slate-700">
                  {BLOOD_NOTES[group]}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Contact Us Section */}
      <section
        id="contact"
        className="border-t border-slate-200 bg-white py-16 lg:py-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5"
          >
            <h2 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
              Contact Us
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Need help coordinating an urgent donation, volunteering, or
              supporting VitalDrop? Reach our coordination desk directly.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Helpline Number
                  </p>
                  <p className="font-heading text-base font-bold text-[#0F172A]">
                    +880 1700-000000
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Email</p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    support@vitaldrop.org
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Location</p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Dhaka, Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Support Hours
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Daily, 9:00 AM – 10:00 PM BST
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <Card className="border-slate-200 bg-[#F8FAFC] shadow-sm">
              <CardHeader>
                <CardTitle className="font-heading text-lg font-bold text-[#0F172A]">
                  Send a Message
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name">Full Name</Label>
                      <Input
                        id="contact-name"
                        placeholder="Your name"
                        className="bg-white"
                        {...register("name")}
                      />
                      {errors.name && (
                        <p className="text-xs text-[#B91C1C]">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email">Email Address</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        className="bg-white"
                        {...register("email")}
                      />
                      {errors.email && (
                        <p className="text-xs text-[#B91C1C]">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-phone">
                      Phone Number (Optional)
                    </Label>
                    <Input
                      id="contact-phone"
                      placeholder="+880 1XXX-XXXXXX"
                      className="bg-white"
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="text-xs text-[#B91C1C]">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      placeholder="How can we help?"
                      className="bg-white"
                      {...register("message")}
                    />
                    {errors.message && (
                      <p className="text-xs text-[#B91C1C]">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#B91C1C] text-white hover:bg-[#991B1B] sm:w-auto"
                  >
                    {isSubmitting && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </PublicShell>
  );
}