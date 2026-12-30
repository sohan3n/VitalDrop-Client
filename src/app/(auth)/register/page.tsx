"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormField } from "@/components/auth/FormField";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { signUp, useSession } from "@/lib/auth-client";
import { BLOOD_GROUPS } from "@/lib/status-styles";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import {
  IMGBB_ALLOWED_TYPES,
  IMGBB_MAX_SIZE,
  uploadImageToImgBB,
} from "@/lib/imgbb";

const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Please enter your full name")
      .max(60, "Name must be 60 characters or fewer"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Enter a valid email address"),
    avatar: z
      .any()
      .refine(
        (value) =>
          typeof FileList !== "undefined" &&
          value instanceof FileList &&
          value.length > 0,
        "Please upload a profile photo"
      ),
    bloodGroup: z.string().min(1, "Please select your blood group"),
    district: z.string().min(1, "Please select your district"),
    upazila: z.string().min(1, "Please select your upazila"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be 72 characters or fewer"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { data: session, isPending, refetch } = useSession();
  const router = useRouter();

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Guards the already-authenticated redirect below so it never overrides
  // the post-signup navigation after a fresh submit.
  const isSubmittingRef = useRef(false);

  // Already signed in (any role): never linger on /register.
  useEffect(() => {
    if (!isPending && session && !isSubmittingRef.current) {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      bloodGroup: "",
      district: "",
      upazila: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  const selectedDistrict = watch("district");
  const upazilas = selectedDistrict
    ? getUpazilasByDistrictName(selectedDistrict)
    : [];

  // A new district invalidates the previously chosen upazila.
  useEffect(() => {
    if (getValues("upazila")) {
      setValue("upazila", "", { shouldValidate: false });
    }
  }, [selectedDistrict, getValues, setValue]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const clearPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setAvatarPreview(null);
    setUploadProgress(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      clearPreview();
      setValue("avatar", undefined, { shouldValidate: true });
      return;
    }

    if (!IMGBB_ALLOWED_TYPES.includes(file.type)) {
      event.target.value = "";
      clearPreview();
      setValue("avatar", undefined, { shouldValidate: true });
      toast.error("Only JPEG, PNG or WebP images are allowed.");
      return;
    }

    if (file.size > IMGBB_MAX_SIZE) {
      event.target.value = "";
      clearPreview();
      setValue("avatar", undefined, { shouldValidate: true });
      toast.error("Image must be 2 MB or smaller.");
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const objectUrl = URL.createObjectURL(file);
    previewUrlRef.current = objectUrl;
    setAvatarPreview(objectUrl);
    setUploadProgress(null); // progress only runs during the real upload

    setValue("avatar", event.target.files, { shouldValidate: true });
  };

  const onSubmit = async (values: RegisterValues) => {
    const file = (values.avatar as FileList | undefined)?.[0];
    if (!file) {
      toast.error("Please upload a profile photo.");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      setUploadProgress(0);
      const avatarUrl = await uploadImageToImgBB(file, setUploadProgress);

      const { error } = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
        avatar: avatarUrl,
      });

      if (error) {
        // Failure only: re-arm the already-authed redirect guard. On success
        // the ref stays true so it cannot race the post-signup navigation.
        isSubmittingRef.current = false;
        toast.error(error.message || "Could not create your account. Please try again.");
        return;
      }

      // Populate the client session atom BEFORE navigating, so AuthGuard
      // mounts with the authenticated user instead of stale logged-out state.
      await refetch();

      toast.success("Welcome to VitalDrop! Your donor profile is ready.");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      isSubmittingRef.current = false;
      setUploadProgress(null);
      toast.error(
        error instanceof Error ? error.message : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting;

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
      title="Join as a donor"
      subtitle="Create your VitalDrop account — it only takes a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#B91C1C] underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            htmlFor="name"
            label="Full Name"
            error={errors.name?.message}
            className="sm:col-span-2"
          >
            <Input
              id="name"
              autoComplete="name"
              placeholder="e.g. Rahim Uddin"
              className="h-11"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
          </FormField>

          <FormField
            htmlFor="email"
            label="Email"
            error={errors.email?.message}
            className="sm:col-span-2"
          >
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
            label="Profile photo"
            error={errors.avatar?.message as string | undefined}
            hint="JPEG, PNG or WebP · maximum 2 MB"
            className="sm:col-span-2"
          >
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#FEF2F2]/50 p-4">
              <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E2E8F0] bg-white">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile photo preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <ImagePlus className="size-6 text-[#94A3B8]" aria-hidden />
                )}
              </span>

              <div className="min-w-[12rem] flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <label
                    htmlFor="avatar"
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] focus-within:ring-3 focus-within:ring-[#B91C1C]/20"
                  >
                    <Upload className="size-4" aria-hidden />
                    {avatarPreview ? "Change photo" : "Choose photo"}
                  </label>
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        clearPreview();
                        setValue("avatar", undefined, { shouldValidate: true });
                        const input = document.getElementById(
                          "avatar"
                        ) as HTMLInputElement | null;
                        if (input) input.value = "";
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[#64748B] transition-colors hover:text-[#DC2626]"
                    >
                      <Trash2 className="size-4" aria-hidden />
                      Remove
                    </button>
                  )}
                </div>

                <input
                  id="avatar"
                  type="file"
                  accept={IMGBB_ALLOWED_TYPES.join(",")}
                  className="sr-only"
                  onChange={handleFileChange}
                />

                {uploadProgress !== null && (
                  <div className="space-y-1">
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                      role="progressbar"
                      aria-valuenow={uploadProgress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-[#B91C1C] transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {uploadProgress < 100
                        ? `Uploading avatar… ${uploadProgress}%`
                        : "Avatar uploaded"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </FormField>

          <FormField htmlFor="bloodGroup" label="Blood Group" error={errors.bloodGroup?.message}>
            <Select
              value={watch("bloodGroup") || null}
              onValueChange={(value) =>
                setValue("bloodGroup", value ?? "", { shouldValidate: true })
              }
            >
              <SelectTrigger
                id="bloodGroup"
                className="h-11 w-full"
                aria-invalid={!!errors.bloodGroup}
              >
                <SelectValue placeholder="Select blood group" />
              </SelectTrigger>
              <SelectContent>
                {BLOOD_GROUPS.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField htmlFor="district" label="District" error={errors.district?.message}>
            <Select
              value={watch("district") || null}
              onValueChange={(value) =>
                setValue("district", value ?? "", { shouldValidate: true })
              }
            >
              <SelectTrigger
                id="district"
                className="h-11 w-full"
                aria-invalid={!!errors.district}
              >
                <SelectValue placeholder="Select district" />
              </SelectTrigger>
              <SelectContent>
                {DISTRICTS.map((district) => (
                  <SelectItem key={district.id} value={district.name}>
                    {district.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            htmlFor="upazila"
            label="Upazila"
            error={errors.upazila?.message}
            hint={selectedDistrict ? undefined : "Choose a district first"}
            className="sm:col-span-2"
          >
            <Select
              value={watch("upazila") || null}
              disabled={!selectedDistrict}
              onValueChange={(value) =>
                setValue("upazila", value ?? "", { shouldValidate: true })
              }
            >
              <SelectTrigger
                id="upazila"
                className="h-11 w-full"
                aria-invalid={!!errors.upazila}
              >
                <SelectValue placeholder="Select upazila" />
              </SelectTrigger>
              <SelectContent>
                {upazilas.map((upazila) => (
                  <SelectItem key={upazila.id} value={upazila.name}>
                    {upazila.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField htmlFor="password" label="Password" error={errors.password?.message}>
            <PasswordField
              id="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              className="h-11"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
          </FormField>

          <FormField
            htmlFor="confirmPassword"
            label="Confirm Password"
            error={errors.confirmPassword?.message}
          >
            <PasswordField
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              className="h-11"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
          </FormField>
        </div>

        <Button
          type="submit"
          disabled={busy}
          className="h-11 w-full bg-[#B91C1C] text-base font-semibold text-white hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30"
        >
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {uploadProgress !== null && uploadProgress < 100
                ? `Uploading avatar… ${uploadProgress}%`
                : "Creating your account…"}
            </>
          ) : (
            "Create account"
          )}
        </Button>

        <p className="text-center text-xs text-[#94A3B8]">
          By joining you agree to donate responsibly and keep your availability
          up to date.
        </p>
      </form>
    </AuthLayout>
  );
}
