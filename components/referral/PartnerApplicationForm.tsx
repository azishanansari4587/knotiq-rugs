"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PartnerApplicationSchema, PartnerApplicationInput, ReferrerType } from "@/lib/referral/types";
import { submitPartnerApplicationAction } from "@/actions/referral";

export function PartnerApplicationForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PartnerApplicationInput>({
    resolver: zodResolver(PartnerApplicationSchema) as any,
    defaultValues: {
      type: ReferrerType.INFLUENCER,
      country: "India",
    },
  });

  const onSubmit = async (data: PartnerApplicationInput) => {
    setIsSubmitting(true);
    try {
      const res = await submitPartnerApplicationAction(data);
      if (res.success) {
        setIsSubmitted(true);
        toast.success("Application submitted successfully!");
      } else {
        toast.error(res.error || "Failed to submit application.");
      }
    } catch (err: any) {
      toast.error(err?.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="py-12 text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-2xl font-semibold text-[#1F1B16]">
          Application Received
        </h3>
        <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
          Thank you for applying to the Knotiq Rugs Partner Program. Our atelier concierge team will review your profile and reach out with your unique promo code and partner portal access within 2 business days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Full Name *</Label>
          <Input
            placeholder="e.g. Maya Al-Mansoor"
            {...register("fullName")}
            className="bg-stone-50 border-stone-300"
          />
          {errors.fullName && <p className="text-[11px] text-red-600">{errors.fullName.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Email Address *</Label>
          <Input
            type="email"
            placeholder="maya@example.com"
            {...register("email")}
            className="bg-stone-50 border-stone-300"
          />
          {errors.email && <p className="text-[11px] text-red-600">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Phone (E.164) *</Label>
          <Input
            placeholder="+971544829117"
            {...register("phone")}
            className="bg-stone-50 border-stone-300 font-mono text-xs"
          />
          {errors.phone && <p className="text-[11px] text-red-600">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Country *</Label>
          <Input
            placeholder="e.g. United Arab Emirates"
            {...register("country")}
            className="bg-stone-50 border-stone-300"
          />
          {errors.country && <p className="text-[11px] text-red-600">{errors.country.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Partner Role *</Label>
          <Select
            defaultValue={ReferrerType.INFLUENCER}
            onValueChange={(val) => setValue("type", val as ReferrerType)}
          >
            <SelectTrigger className="bg-stone-50 border-stone-300 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ReferrerType.INFLUENCER}>Content Creator / Influencer</SelectItem>
              <SelectItem value={ReferrerType.DESIGNER}>Interior Designer / Architect</SelectItem>
              <SelectItem value={ReferrerType.PARTNER}>Trade Agency / Curator</SelectItem>
              <SelectItem value={ReferrerType.CUSTOMER}>Knotiq Rugs Client</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Instagram Handle</Label>
          <Input
            placeholder="@yourhandle"
            {...register("instagramHandle")}
            className="bg-stone-50 border-stone-300"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">YouTube / TikTok</Label>
          <Input
            placeholder="Channel name or link"
            {...register("youtubeChannel")}
            className="bg-stone-50 border-stone-300"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-stone-700">Audience / Reach</Label>
          <Input
            placeholder="e.g. 50k followers"
            {...register("audienceSize")}
            className="bg-stone-50 border-stone-300"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-stone-700">Website or Architectural Portfolio</Label>
        <Input
          placeholder="https://..."
          {...register("websiteUrl")}
          className="bg-stone-50 border-stone-300"
        />
        {errors.websiteUrl && <p className="text-[11px] text-red-600">{errors.websiteUrl.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-stone-700">Tell us about your audience or design practice</Label>
        <Textarea
          placeholder="Describe your design focus, audience demographics, or aesthetic alignment with handmade rugs."
          {...register("notes")}
          className="bg-stone-50 border-stone-300 text-xs min-h-[80px]"
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-[#1B2A41] hover:bg-[#2A3E5D] text-white py-2.5 text-sm font-medium tracking-wide flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Submitting Application...</span>
          </>
        ) : (
          <span>Submit Partner Application</span>
        )}
      </Button>

      <p className="text-[11px] text-stone-500 text-center">
        By submitting, you agree to the Knotiq Rugs Partner Terms & Conditions. Payouts require verified banking coordinates upon commission approval.
      </p>
    </form>
  );
}
