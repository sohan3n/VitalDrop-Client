"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormField } from "@/components/auth/FormField";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, useSession } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

/**
 * Only internal, single-slash relative paths are accepted as post-login
 * destinations (blocks `//evil.com` and absolute/protocol-relative URLs).
 */
function safeCallbackUrl(raw: string | null): string {
  if (!raw) return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return "/dashboard";
  }
  return raw;
}

function LoginForm() {
  const { data: session, isPending, refetch } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  const [isSubmitting, setIsSubmitting] = useState(false);
  // Guards the already-authenticated redirect below so it never overrides
  // the callbackUrl navigation after a fresh sign-in submit.
  const isSubmittingRef = useRef(false);

  // Already signed in (any role): never linger on /login.
  useEffect(() => {
    if (!isPending && session && !isSubmittingRef.current) {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  const onSubmit = async (values: LoginValues) => {
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      const { error } = await signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (error) {
        // Failure only: re-arm the already-authed redirect guard. On success
        // the ref stays true so it cannot race the callbackUrl navigation.
        isSubmittingRef.current = false;
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      // Populate the client session atom BEFORE navigating, so AuthGuard
      // mounts with the authenticated user instead of stale logged-out state.
      await refetch();

      toast.success("Signed in successfully.");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      isSubmittingRef.current = false;
      toast.error("Could not sign you in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Redirecting an already-authenticated user: show a minimal loading state
  // instead of flashing the auth form.
  if (!isPending && session && !isSubmittingRef.current) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
        <Loader2 className="mr-2 size-4 animate-spin text-[#B91C1C]" aria-hidden />
        Redirecting to your dashboard…
      </div>
    );
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your donor profile and requests."
      footer={
        <>
          New to VitalDrop?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#B91C1C] underline-offset-4 hover:underline"
          >
            Join as a donor
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField htmlFor="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-11"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>

        <FormField
          htmlFor="password"
          label="Password"
          error={errors.password?.message}
        >
          <PasswordField
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            className="h-11"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full bg-[#B91C1C] text-base font-semibold text-white hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
          Loading VitalDrop…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
