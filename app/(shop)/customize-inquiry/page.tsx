/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { CldUploadWidget } from "next-cloudinary";
import { Ruler, Palette, Upload, Clock, User, Mail, Phone as PhoneIcon, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { submitCustomInquiry } from "@/actions/inquiry";
import { trackEnhancedConversionLead } from "@/lib/conversions";
import Image from "next/image";
import PhoneNumber from "@/components/PhoneNumber";

// Zod Schema for Form Validation
const inquirySchema = z.object({
    // Personal Details
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(10, "Phone number must be at least 10 digits"),
    clientType: z.enum(["interior-designer", "architect", "private-client"]),

    // Dimensions
    dimensionType: z.enum(["standard", "custom"]),
    standardSize: z.string().optional(),
    customWidth: z.string().optional(),
    customLength: z.string().optional(),

    // Aesthetics
    colors: z.string().min(3, "Please describe your color preferences"),
    patternVision: z.string().min(10, "Please describe your vision in detail"),

    // Timeline
    timeline: z.enum(["standard", "expedited"]),

    // Images (optional)
    inspirationImages: z.array(z.string()).optional(),
}).refine((data) => {
    if (data.dimensionType === "standard") {
        return !!data.standardSize;
    }
    return !!data.customWidth && !!data.customLength;
}, {
    message: "Please provide dimensions",
    path: ["dimensionType"],
});

type InquiryFormData = z.infer<typeof inquirySchema>;

function CustomizeInquiryContent() {
    const searchParams = useSearchParams();
    const queryShape = searchParams.get("shape") || "";
    const queryWidth = searchParams.get("width") || "";
    const queryLength = searchParams.get("length") || "";
    const queryUnit = searchParams.get("unit") || "ft";
    const queryProductName = searchParams.get("productName") || "";
    const queryProductId = searchParams.get("productId") || "";
    const queryDimensionType = searchParams.get("dimensionType");

    const hasCustomParam = Boolean(queryWidth || queryLength || queryDimensionType === "custom");

    // Convert cm to ft if necessary for standard ft inputs
    const initialWidth = queryWidth
      ? queryUnit === "cm"
        ? (parseFloat(queryWidth) / 30.48).toFixed(1)
        : queryWidth
      : "";
    const initialLength = queryLength
      ? queryUnit === "cm"
        ? (parseFloat(queryLength) / 30.48).toFixed(1)
        : queryLength
      : "";

    const [dimensionType, setDimensionType] = useState<"standard" | "custom">(
      hasCustomParam ? "custom" : "standard"
    );
    const [uploadedImages, setUploadedImages] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<InquiryFormData>({
        resolver: zodResolver(inquirySchema),
        defaultValues: {
            dimensionType: hasCustomParam ? "custom" : "standard",
            customWidth: initialWidth,
            customLength: initialLength,
            patternVision: queryProductName
              ? `Custom size request for ${queryProductName}${queryShape ? ` (${queryShape})` : ""}: ${queryWidth || initialWidth} × ${queryLength || initialLength} ${queryUnit}.`
              : "",
            timeline: "standard",
        },
    });

    useEffect(() => {
        if (hasCustomParam) {
            setDimensionType("custom");
            setValue("dimensionType", "custom");
            if (initialWidth) setValue("customWidth", initialWidth);
            if (initialLength) setValue("customLength", initialLength);
            if (queryProductName && !watch("patternVision")) {
                setValue(
                    "patternVision",
                    `Custom size request for ${queryProductName}${queryShape ? ` (${queryShape})` : ""}: ${queryWidth || initialWidth} × ${queryLength || initialLength} ${queryUnit}.`
                );
            }
        }
    }, [hasCustomParam, initialWidth, initialLength, queryProductName, queryShape, queryWidth, queryLength, queryUnit, setValue, watch]);

    const onSubmit = async (data: InquiryFormData) => {
        setIsSubmitting(true);
        try {
            // Prepare data for server action
            const finalData = {
                ...data,
                inspirationImages: uploadedImages,
            };

            // Call server action
            const result = await submitCustomInquiry(finalData);

            if (result.success) {
                toast.success(result.message);

                // Google Enhanced Conversions: send normalized email/phone if marketing consent granted
                trackEnhancedConversionLead({
                    email: finalData.email,
                    phone: finalData.phone,
                    formName: "customize_inquiry",
                    additionalParams: {
                        client_type: finalData.clientType,
                        dimension_type: finalData.dimensionType,
                        timeline: finalData.timeline,
                    },
                });

                // Optionally reset form or redirect
                // reset();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("An unexpected error occurred. Please try again.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageUpload = (result: any) => {
        if (result.event === "success") {
            const newImages = [...uploadedImages, result.info.secure_url];
            setUploadedImages(newImages);
            setValue("inspirationImages", newImages);
            toast.success("Image uploaded successfully");
        }
    };

    const removeImage = (index: number) => {
        const newImages = uploadedImages.filter((_, i) => i !== index);
        setUploadedImages(newImages);
        setValue("inspirationImages", newImages);
    };

    return (
        // <div className="min-h-screen bg-stone-50 ">
        //     {/* Hero Section */}
        //     <section className="relative h-[40vh] md:h-[50vh] bg-linear-to-br from-stone-800 via-stone-700 to-stone-900 flex items-center justify-center overflow-hidden">
        //         <div className="absolute inset-0 opacity-10">
        //             <div className="absolute inset-0" style={{
        //                 backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        //             }} />
        //         </div>
        //         <div className="relative text-center text-white px-6">
        //             <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold mb-4 tracking-tight">
        //                 Craft Your Masterpiece
        //             </h1>
        //             <p className="text-stone-200 text-sm md:text-base max-w-2xl mx-auto font-light tracking-wide">
        //                 Commission a bespoke rug tailored to your vision. Our artisans bring your dreams to life.
        //             </p>
        //         </div>
        //     </section>

        //     {/* Form Container */}
        //     <div className="max-w-4xl mx-auto px-6 py-16">
        //         <form onSubmit={handleSubmit(onSubmit)} className="space-y-16">

        //             {/* Section 1: Personal Details */}
        //             <section className="bg-white p-8 md:p-12 shadow-sm">
        //                 <div className="flex items-center gap-3 mb-8">
        //                     <User className="w-6 h-6 text-emerald-600" />
        //                     <h2 className="font-serif text-2xl md:text-3xl font-bold text-stone-900">
        //                         Personal Details
        //                     </h2>
        //                 </div>

        //                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        //                     <div>
        //                         <Label htmlFor="name" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Full Name *
        //                         </Label>
        //                         <Input
        //                             id="name"
        //                             {...register("name")}
        //                             className="mt-2 rounded-none border-stone-300 focus:border-emerald-600"
        //                             placeholder="John Doe"
        //                         />
        //                         {errors.name && (
        //                             <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
        //                         )}
        //                     </div>

        //                     <div>
        //                         <Label htmlFor="email" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Email Address *
        //                         </Label>
        //                         <div className="relative mt-2">
        //                             <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        //                             <Input
        //                                 id="email"
        //                                 type="email"
        //                                 {...register("email")}
        //                                 className="pl-10 rounded-none border-stone-300 focus:border-emerald-600"
        //                                 placeholder="john@example.com"
        //                             />
        //                         </div>
        //                         {errors.email && (
        //                             <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
        //                         )}
        //                     </div>

        //                     <div>
        //                         <Label htmlFor="phone" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Phone Number *
        //                         </Label>
        //                         <div className="relative mt-2">
        //                             <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        //                             <Input
        //                                 id="phone"
        //                                 type="tel"
        //                                 {...register("phone")}
        //                                 className="pl-10 rounded-none border-stone-300 focus:border-emerald-600"
        //                                 placeholder="+1 (555) 000-0000"
        //                             />
        //                         </div>
        //                         {errors.phone && (
        //                             <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
        //                         )}
        //                     </div>

        //                     <div>
        //                         <Label htmlFor="clientType" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Client Type *
        //                         </Label>
        //                         <Select onValueChange={(value) => setValue("clientType", value as any)}>
        //                             <SelectTrigger className="mt-2 rounded-none border-stone-300 focus:border-emerald-600">
        //                                 <SelectValue placeholder="Select your role" />
        //                             </SelectTrigger>
        //                             <SelectContent>
        //                                 <SelectItem value="interior-designer">Interior Designer</SelectItem>
        //                                 <SelectItem value="architect">Architect</SelectItem>
        //                                 <SelectItem value="private-client">Private Client</SelectItem>
        //                             </SelectContent>
        //                         </Select>
        //                         {errors.clientType && (
        //                             <p className="text-red-500 text-xs mt-1">{errors.clientType.message}</p>
        //                         )}
        //                     </div>
        //                 </div>
        //             </section>

        //             {/* Section 2: Dimensions */}
        //             <section className="bg-white p-8 md:p-12 shadow-sm">
        //                 <div className="flex items-center gap-3 mb-8">
        //                     <Ruler className="w-6 h-6 text-emerald-600" />
        //                     <h2 className="font-serif text-2xl md:text-3xl font-bold text-stone-900">
        //                         Dimensions
        //                     </h2>
        //                 </div>

        //                 {/* Toggle between Standard and Custom */}
        //                 <div className="flex gap-4 mb-8">
        //                     <button
        //                         type="button"
        //                         onClick={() => {
        //                             setDimensionType("standard");
        //                             setValue("dimensionType", "standard");
        //                         }}
        //                         className={`flex-1 py-4 px-6 border-2 transition-all ${dimensionType === "standard"
        //                             ? "border-emerald-600 bg-emerald-50 text-emerald-900"
        //                             : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
        //                             }`}
        //                     >
        //                         <span className="font-medium text-sm uppercase tracking-wider">Standard Sizes</span>
        //                     </button>
        //                     <button
        //                         type="button"
        //                         onClick={() => {
        //                             setDimensionType("custom");
        //                             setValue("dimensionType", "custom");
        //                         }}
        //                         className={`flex-1 py-4 px-6 border-2 transition-all ${dimensionType === "custom"
        //                             ? "border-emerald-600 bg-emerald-50 text-emerald-900"
        //                             : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
        //                             }`}
        //                     >
        //                         <span className="font-medium text-sm uppercase tracking-wider">Custom Dimensions</span>
        //                     </button>
        //                 </div>

        //                 {dimensionType === "standard" ? (
        //                     <div>
        //                         <Label htmlFor="standardSize" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Select Size *
        //                         </Label>
        //                         <Select onValueChange={(value) => setValue("standardSize", value)}>
        //                             <SelectTrigger className="mt-2 rounded-none border-stone-300 focus:border-emerald-600">
        //                                 <SelectValue placeholder="Choose a standard size" />
        //                             </SelectTrigger>
        //                             <SelectContent>
        //                                 <SelectItem value="5x7">5&apos; × 7&apos; (152 × 213 cm)</SelectItem>
        //                                 <SelectItem value="6x9">6&apos; × 9&apos; (183 × 274 cm)</SelectItem>
        //                                 <SelectItem value="8x10">8&apos; × 10&apos; (244 × 305 cm)</SelectItem>
        //                                 <SelectItem value="9x12">9&apos; × 12&apos; (274 × 366 cm)</SelectItem>
        //                                 <SelectItem value="10x14">10&apos; × 14&apos; (305 × 427 cm)</SelectItem>
        //                             </SelectContent>
        //                         </Select>
        //                     </div>
        //                 ) : (
        //                     <div className="grid grid-cols-2 gap-6">
        //                         <div>
        //                             <Label htmlFor="customWidth" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                                 Width (ft) *
        //                             </Label>
        //                             <Input
        //                                 id="customWidth"
        //                                 type="number"
        //                                 step="0.5"
        //                                 {...register("customWidth")}
        //                                 className="mt-2 rounded-none border-stone-300 focus:border-emerald-600"
        //                                 placeholder="e.g., 7.5"
        //                             />
        //                         </div>
        //                         <div>
        //                             <Label htmlFor="customLength" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                                 Length (ft) *
        //                             </Label>
        //                             <Input
        //                                 id="customLength"
        //                                 type="number"
        //                                 step="0.5"
        //                                 {...register("customLength")}
        //                                 className="mt-2 rounded-none border-stone-300 focus:border-emerald-600"
        //                                 placeholder="e.g., 10"
        //                             />
        //                         </div>
        //                     </div>
        //                 )}
        //                 {errors.dimensionType && (
        //                     <p className="text-red-500 text-xs mt-2">{errors.dimensionType.message}</p>
        //                 )}
        //             </section>

        //             {/* Section 3: Aesthetics */}
        //             <section className="bg-white p-8 md:p-12 shadow-sm">
        //                 <div className="flex items-center gap-3 mb-8">
        //                     <Palette className="w-6 h-6 text-emerald-600" />
        //                     <h2 className="font-serif text-2xl md:text-3xl font-bold text-stone-900">
        //                         Aesthetics
        //                     </h2>
        //                 </div>

        //                 <div className="space-y-6">
        //                     <div>
        //                         <Label htmlFor="colors" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Color Palette *
        //                         </Label>
        //                         <Input
        //                             id="colors"
        //                             {...register("colors")}
        //                             className="mt-2 rounded-none border-stone-300 focus:border-emerald-600"
        //                             placeholder="e.g., Ivory, Charcoal, Gold accents"
        //                         />
        //                         {errors.colors && (
        //                             <p className="text-red-500 text-xs mt-1">{errors.colors.message}</p>
        //                         )}
        //                     </div>

        //                     <div>
        //                         <Label htmlFor="patternVision" className="text-xs uppercase tracking-widest text-stone-700 font-medium">
        //                             Pattern & Vision *
        //                         </Label>
        //                         <Textarea
        //                             id="patternVision"
        //                             {...register("patternVision")}
        //                             className="mt-2 rounded-none border-stone-300 focus:border-emerald-600 min-h-[120px]"
        //                             placeholder="Describe your ideal pattern, style, and overall vision for the rug..."
        //                         />
        //                         {errors.patternVision && (
        //                             <p className="text-red-500 text-xs mt-1">{errors.patternVision.message}</p>
        //                         )}
        //                     </div>
        //                 </div>
        //             </section>

        //             {/* Section 4: Inspiration Board */}
        //             <section className="bg-white p-8 md:p-12 shadow-sm">
        //                 <div className="flex items-center gap-3 mb-8">
        //                     <Upload className="w-6 h-6 text-emerald-600" />
        //                     <h2 className="font-serif text-2xl md:text-3xl font-bold text-stone-900">
        //                         Inspiration Board
        //                     </h2>
        //                 </div>

        //                 <p className="text-stone-600 text-sm mb-6 font-light">
        //                     Upload images that inspire your vision (optional, but highly recommended)
        //                 </p>

        //                 <CldUploadWidget
        //                     uploadPreset="ml_default"
        //                     onSuccess={handleImageUpload}
        //                 >
        //                     {({ open }) => (
        //                         <button
        //                             type="button"
        //                             onClick={() => open()}
        //                             className="w-full border-2 border-dashed border-stone-300 hover:border-emerald-600 bg-stone-50 hover:bg-emerald-50 py-12 transition-all group"
        //                         >
        //                             <div className="flex flex-col items-center gap-3">
        //                                 <Upload className="w-10 h-10 text-stone-400 group-hover:text-emerald-600 transition-colors" />
        //                                 <p className="text-stone-600 group-hover:text-emerald-900 font-medium">
        //                                     Click to upload images
        //                                 </p>
        //                                 <p className="text-xs text-stone-500">
        //                                     PNG, JPG up to 10MB
        //                                 </p>
        //                             </div>
        //                         </button>
        //                     )}
        //                 </CldUploadWidget>

        //                 {/* Image Previews */}
        //                 {uploadedImages.length > 0 && (
        //                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        //                         {uploadedImages.map((url, index) => (
        //                             <div key={index} className="relative group aspect-square">
        //                                 <Image
        //                                     src={url}
        //                                     fill
        //                                     alt={`Inspiration ${index + 1}`}
        //                                     className="w-full h-full object-cover"
        //                                 />
        //                                 <button
        //                                     type="button"
        //                                     onClick={() => removeImage(index)}
        //                                     className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        //                                 >
        //                                     ×
        //                                 </button>
        //                             </div>
        //                         ))}
        //                     </div>
        //                 )}
        //             </section>

        //             {/* Section 5: Timeline */}
        //             <section className="bg-white p-8 md:p-12 shadow-sm">
        //                 <div className="flex items-center gap-3 mb-8">
        //                     <Clock className="w-6 h-6 text-emerald-600" />
        //                     <h2 className="font-serif text-2xl md:text-3xl font-bold text-stone-900">
        //                         Timeline
        //                     </h2>
        //                 </div>

        //                 <RadioGroup
        //                     defaultValue="standard"
        //                     onValueChange={(value) => setValue("timeline", value as "standard" | "expedited")}
        //                     className="space-y-4"
        //                 >
        //                     <div className="flex items-start space-x-3 border-2 border-stone-200 p-4 hover:border-emerald-600 transition-all cursor-pointer">
        //                         <RadioGroupItem value="standard" id="standard" className="mt-1" />
        //                         <div className="flex-1">
        //                             <Label htmlFor="standard" className="cursor-pointer">
        //                                 <span className="font-medium text-stone-900">Standard Timeline</span>
        //                                 <p className="text-sm text-stone-600 font-light mt-1">
        //                                     8-12 weeks for completion
        //                                 </p>
        //                             </Label>
        //                         </div>
        //                     </div>

        //                     <div className="flex items-start space-x-3 border-2 border-stone-200 p-4 hover:border-emerald-600 transition-all cursor-pointer">
        //                         <RadioGroupItem value="expedited" id="expedited" className="mt-1" />
        //                         <div className="flex-1">
        //                             <Label htmlFor="expedited" className="cursor-pointer">
        //                                 <span className="font-medium text-stone-900">Expedited Timeline</span>
        //                                 <p className="text-sm text-stone-600 font-light mt-1">
        //                                     4-6 weeks for completion (additional fees apply)
        //                                 </p>
        //                             </Label>
        //                         </div>
        //                     </div>
        //                 </RadioGroup>
        //             </section>

        //             {/* Submit Button */}
        //             <div className="flex justify-center">
        //                 <Button
        //                     type="submit"
        //                     disabled={isSubmitting}
        //                     className="bg-emerald-600 hover:bg-emerald-700 text-white px-12 py-6 text-sm uppercase tracking-widest font-bold rounded-none shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
        //                 >
        //                     {isSubmitting ? "Submitting..." : "Submit Inquiry"}
        //                 </Button>
        //             </div>
        //         </form>
        //     </div>
        // </div>
        <div className="min-h-screen bg-stone-50 selection:bg-stone-200 selection:text-stone-900">
      
      {/* HEADER COMPENSATION: 
        Since your header is fixed/absolute, we add padding-top so content starts below it.
      */}
      <div className="pt-36 md:pt-42" />

      {/* Hero Section - Designed to flow under the transparent header style */}
      <section className="relative px-6 pb-16 md:pb-24 max-w-7xl mx-auto text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="text-xs font-bold tracking-[0.2em] text-emerald-700 uppercase">
            Bespoke Services
          </span>
          <h1 className="font-serif text-5xl md:text-7xl text-stone-900 tracking-tight leading-tight">
            The Art of <br/> <span className="italic text-stone-500">Customization</span>
          </h1>
          <p className="text-stone-600 font-light text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            Collaborate with our artisans to translate your vision into a 
            timeless masterpiece. Every knot tailored to your exacting standards.
          </p>
        </div>
      </section>

      {/* Main Form Container */}
      <div className="max-w-4xl mx-auto px-6 pb-32">
        {queryProductName && (
          <div className="mb-8 p-6 bg-emerald-50/70 border border-emerald-200/80 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-widest font-semibold text-emerald-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Customizing Size for Product
              </span>
              <p className="font-serif text-lg text-stone-900 font-medium">{queryProductName}</p>
              <p className="text-xs text-stone-600">
                Shape: <strong className="text-stone-800">{queryShape || "Custom"}</strong>
                {queryWidth ? (
                  <> • Pre-filled: <strong className="text-stone-800">{queryWidth} × {queryLength || queryWidth} {queryUnit}</strong></>
                ) : null}
              </p>
            </div>
            {queryProductId && (
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-3 py-1.5 self-start sm:self-center">
                Ref: {queryProductId.slice(0, 8)}
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} data-clarity-mask="True" className="space-y-8">

          {/* 01. PERSONAL DETAILS */}
          <section className="bg-white border border-stone-100 p-8 md:p-12 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-500">
            <div className="absolute top-0 left-0 w-1 h-full bg-stone-100 group-hover:bg-emerald-600 transition-colors duration-500" />
            
            <div className="flex items-baseline gap-4 mb-10 border-b border-stone-100 pb-6">
              <span className="font-serif text-4xl text-stone-200">01</span>
              <h2 className="font-serif text-2xl text-stone-900">Personal Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs uppercase tracking-widest text-stone-500 font-medium">Full Name</Label>
                <Input
                  id="name"
                  data-clarity-mask="True"
                  {...register("name", { required: "Name is required" })}
                  className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 h-12 bg-transparent text-stone-900 placeholder:text-stone-300 transition-colors"
                  placeholder="e.g. Eleanor Rigby"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs uppercase tracking-widest text-stone-500 font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  data-clarity-mask="True"
                  {...register("email", { required: "Email is required" })}
                  className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 h-12 bg-transparent text-stone-900 placeholder:text-stone-300 transition-colors"
                  placeholder="e.g. eleanor@design.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              {/* <div className="space-y-2">
                <Label htmlFor="phone" className="text-xs uppercase tracking-widest text-stone-500 font-medium">Phone Number</Label>
                <Input
                  id="phone"
                  {...register("phone", { required: "Phone is required" })}
                  className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 h-12 bg-transparent text-stone-900 placeholder:text-stone-300 transition-colors"
                  placeholder="+1 (555) 000-0000"
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div> */}
              <div className="space-y-2">
  <Label htmlFor="phone" className="text-xs uppercase tracking-widest text-stone-500 font-medium">
    Phone Number
  </Label>
  
  {/* Controller Use Karenge */}
  <Controller
    name="phone"
    control={control}
    rules={{ required: "Phone number is required" }}
    render={({ field: { onChange, value } }) => (
      <PhoneNumber
        value={value}
        onChange={onChange}
        // Focus style handle karne ke liye simple logic:
        className="focus-within:ring-1 focus-within:ring-stone-800 transition-all"
      />
    )}
  />
  
  {errors.phone && (
    <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
  )}
</div>

              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-widest text-stone-500 font-medium">Client Type</Label>
                <Select onValueChange={(value) => setValue("clientType", value as any)}>
                  <SelectTrigger className="rounded-none border-stone-200 focus:ring-0 focus:border-stone-800 h-12 text-stone-600">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none border-stone-200">
                    <SelectItem value="interior-designer">Interior Designer</SelectItem>
                    <SelectItem value="architect">Architect</SelectItem>
                    <SelectItem value="private-client">Private Client</SelectItem>
                  </SelectContent>
                </Select>
                {errors.clientType && <p className="text-red-500 text-xs mt-1">Please select a role</p>}
              </div>
            </div>
          </section>

          {/* 02. DIMENSIONS */}
          <section className="bg-white border border-stone-100 p-8 md:p-12 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-500">
             <div className="absolute top-0 left-0 w-1 h-full bg-stone-100 group-hover:bg-emerald-600 transition-colors duration-500" />
            
            <div className="flex items-baseline gap-4 mb-10 border-b border-stone-100 pb-6">
              <span className="font-serif text-4xl text-stone-200">02</span>
              <h2 className="font-serif text-2xl text-stone-900">Dimensions</h2>
            </div>

            {/* Dimension Toggles */}
            <div className="grid grid-cols-2 gap-0 mb-8 border border-stone-200">
              <button
                type="button"
                onClick={() => {
                  setDimensionType("standard");
                  setValue("dimensionType", "standard");
                }}
                className={`py-4 text-sm uppercase tracking-widest transition-all ${
                  dimensionType === "standard"
                    ? "bg-stone-900 text-white"
                    : "bg-white text-stone-500 hover:bg-stone-50"
                }`}
              >
                Standard Sizes
              </button>
              <button
                type="button"
                onClick={() => {
                  setDimensionType("custom");
                  setValue("dimensionType", "custom");
                }}
                className={`py-4 text-sm uppercase tracking-widest transition-all ${
                  dimensionType === "custom"
                    ? "bg-stone-900 text-white"
                    : "bg-white text-stone-500 hover:bg-stone-50"
                }`}
              >
                Custom Dimensions
              </button>
            </div>

            {dimensionType === "standard" ? (
              <div className="space-y-2 max-w-md">
                <Label className="text-xs uppercase tracking-widest text-stone-500 font-medium">Select Size</Label>
                <Select onValueChange={(value) => setValue("standardSize", value)}>
                  <SelectTrigger className="rounded-none border-stone-200 focus:ring-0 focus:border-stone-800 h-12">
                    <SelectValue placeholder="Choose standard dimensions" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none border-stone-200">
                    <SelectItem value="5x7">5&apos; × 7&apos; (152 × 213 cm)</SelectItem>
                    <SelectItem value="6x9">6&apos; × 9&apos; (183 × 274 cm)</SelectItem>
                    <SelectItem value="8x10">8&apos; × 10&apos; (244 × 305 cm)</SelectItem>
                    <SelectItem value="9x12">9&apos; × 12&apos; (274 × 366 cm)</SelectItem>
                    <SelectItem value="10x14">10&apos; × 14&apos; (305 × 427 cm)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-stone-500 font-medium">Width (ft)</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.1"
                      {...register("customWidth")}
                      className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 h-12 pr-12"
                      placeholder="0.0"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">ft</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-stone-500 font-medium">Length (ft)</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.1"
                      {...register("customLength")}
                      className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 h-12 pr-12"
                      placeholder="0.0"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">ft</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 03. AESTHETICS & VISION */}
          <section className="bg-white border border-stone-100 p-8 md:p-12 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-500">
             <div className="absolute top-0 left-0 w-1 h-full bg-stone-100 group-hover:bg-emerald-600 transition-colors duration-500" />
            
            <div className="flex items-baseline gap-4 mb-10 border-b border-stone-100 pb-6">
              <span className="font-serif text-4xl text-stone-200">03</span>
              <h2 className="font-serif text-2xl text-stone-900">Aesthetics & Vision</h2>
            </div>

            <div className="space-y-8">
              <div className="space-y-2">
                <Label htmlFor="colors" className="text-xs uppercase tracking-widest text-stone-500 font-medium">Color Palette</Label>
                <Input
                  id="colors"
                  {...register("colors", { required: true })}
                  className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 h-12 bg-transparent"
                  placeholder="e.g. Muted earth tones, splashes of terracotta and sage"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vision" className="text-xs uppercase tracking-widest text-stone-500 font-medium">Design Notes</Label>
                <Textarea
                  id="vision"
                  {...register("patternVision", { required: true })}
                  className="rounded-none border-stone-200 focus-visible:ring-0 focus-visible:border-stone-800 min-h-[150px] resize-none p-4 leading-relaxed"
                  placeholder="Describe the atmosphere, patterns, or specific motifs you envisage..."
                />
              </div>

              {/* Image Upload Block */}
              <div className="space-y-4">
                 <Label className="text-xs uppercase tracking-widest text-stone-500 font-medium">Inspiration Board (Optional)</Label>
                 
                 <CldUploadWidget uploadPreset="splendid_preset" onSuccess={handleImageUpload}>
                  {({ open }) => (
                    <div 
                      onClick={() => open()}
                      className="border border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100 hover:border-emerald-500 transition-all cursor-pointer p-8 text-center group"
                    >
                      <Upload className="w-8 h-8 mx-auto text-stone-400 group-hover:text-emerald-600 mb-3 transition-colors" />
                      <p className="text-sm text-stone-600 font-medium">Click to upload inspiration</p>
                      <p className="text-xs text-stone-400 mt-1">Supports JPG, PNG (Max 10MB)</p>
                    </div>
                  )}
                </CldUploadWidget>

                {/* Previews */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-4 pt-4">
                    {uploadedImages.map((url, index) => (
                      <div key={index} className="relative aspect-square bg-stone-100 overflow-hidden group">
                        <Image src={url} alt="Inspiration" fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <span className="text-xs font-medium uppercase tracking-wider">Remove</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 04. TIMELINE */}
          <section className="bg-white border border-stone-100 p-8 md:p-12 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-500">
             <div className="absolute top-0 left-0 w-1 h-full bg-stone-100 group-hover:bg-emerald-600 transition-colors duration-500" />
            
            <div className="flex items-baseline gap-4 mb-10 border-b border-stone-100 pb-6">
              <span className="font-serif text-4xl text-stone-200">04</span>
              <h2 className="font-serif text-2xl text-stone-900">Production Timeline</h2>
            </div>

            <RadioGroup 
              defaultValue="standard" 
              onValueChange={(val) => setValue("timeline", val as "standard" | "expedited")}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <Label 
                htmlFor="standard" 
                className={`border p-6 cursor-pointer transition-all ${
                  watch("timeline") === "standard" 
                    ? "border-stone-900 bg-stone-50" 
                    : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-serif text-lg text-stone-900">Heirloom Standard</span>
                  <RadioGroupItem value="standard" id="standard" className="text-stone-900" />
                </div>
                <p className="text-stone-500 text-sm leading-relaxed">
                  8-12 weeks. Our traditional artisanal process allowing for natural drying and settling.
                </p>
              </Label>

              <Label 
                htmlFor="expedited" 
                className={`border p-6 cursor-pointer transition-all ${
                  watch("timeline") === "expedited" 
                    ? "border-emerald-600 bg-emerald-50/30" 
                    : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-serif text-lg text-emerald-900">Priority Commission</span>
                  <RadioGroupItem value="expedited" id="expedited" className="text-emerald-600 border-emerald-600" />
                </div>
                <p className="text-stone-500 text-sm leading-relaxed">
                  4-6 weeks. Prioritized loom allocation for time-sensitive projects. (Additional fee)
                </p>
              </Label>
            </RadioGroup>
          </section>

          {/* Submit Action */}
            <div className="flex flex-col items-center justify-center pt-8">
            <button
                type="submit"
                disabled={isSubmitting}
                className="
                group relative flex items-center justify-center gap-3 
                bg-stone-900 hover:bg-stone-500 text-white 
                px-12 py-6 text-xs uppercase tracking-[0.2em] font-bold 
                transition-all duration-300 w-full md:w-auto 
                disabled:opacity-50 disabled:cursor-not-allowed
                shadow-md hover:shadow-xl
                "
            >
                {isSubmitting ? (
                "Processing..."
                ) : (
                <>
                    <span className="relative z-10">Submit Commission Request</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
                )}
            </button>
            
            <p className="text-stone-600 text-xs mt-6 text-center max-w-md leading-relaxed">
                By submitting this commission request, you confirm you are at least 18 years old and agree to our{" "}
                <Link href="/terms" className="underline font-medium text-stone-900 hover:text-stone-700">Terms of Service</Link>{" "}
                and{" "}
                <Link href="/privacy" className="underline font-medium text-stone-900 hover:text-stone-700">Privacy Policy</Link>. 
                A member of our atelier design team will contact you within 24 hours.
            </p>
            </div>

        </form>
      </div>
    </div>
  );
}

export default function CustomizePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-50 flex items-center justify-center text-stone-500 py-32">
          <div className="text-center space-y-2">
            <p className="font-serif text-xl text-stone-900">Loading Atelier Customizer...</p>
            <p className="text-xs uppercase tracking-widest text-stone-400">Please wait a moment</p>
          </div>
        </div>
      }
    >
      <CustomizeInquiryContent />
    </Suspense>
  );
}
