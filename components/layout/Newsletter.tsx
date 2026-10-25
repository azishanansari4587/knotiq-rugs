"use client";
import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { toast } from "sonner";

interface NewsletterProps {
  source?: string;
}

const Newsletter = ({ source = "HOMEPAGE_NEWSLETTER" }: NewsletterProps) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");

    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("source", source);
      const res = await subscribeToNewsletter(formData);

      if (res.success) {
        setStatus("success");
        setEmail("");
        toast.success(res.message);
      } else {
        setStatus("idle");
        toast.error(res.message || "Failed to subscribe. Please try again.");
      }
    } catch {
      setStatus("idle");
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <section className="relative py-24 lg:py-32 px-6 bg-[#F5F4F0]">
      <div className="max-w-3xl mx-auto text-center space-y-8">
        {/* Header Section */}
        <div className="space-y-4">
          <span className="text-xs font-bold tracking-[0.25em] uppercase text-stone-500">
            Newsletter
          </span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-stone-900 leading-[1.1]">
            Join the <br className="hidden md:block" />
            <span className="italic font-serif text-stone-600">
              Inner Circle
            </span>
          </h2>
        </div>

        <p className="text-stone-600 font-light text-base md:text-lg max-w-lg mx-auto leading-relaxed">
          Be the first to know about new collections, exclusive collaborations,
          and interior design inspiration delivered directly to your inbox.
        </p>

        {/* Form Container - Centered */}
        <div className="w-full max-w-md mx-auto pt-6">
          <NewsletterForm
            status={status}
            email={email}
            setEmail={setEmail}
            handleSubmit={handleSubmit}
            setStatus={setStatus}
          />
        </div>
      </div>
    </section>
  );
};

// --- Form Component (Thoda adjust kiya center look ke liye) ---

interface NewsletterFormProps {
  status: "idle" | "loading" | "success";
  email: string;
  setEmail: (email: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  setStatus: (status: "idle" | "loading" | "success") => void;
}

const NewsletterForm = ({
  status,
  email,
  setEmail,
  handleSubmit,
  setStatus,
}: NewsletterFormProps) => (
  <div className="relative w-full">
    <AnimatePresence mode="wait">
      {status === "success" ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-stone-900 text-white p-6 w-full flex flex-col items-center justify-center shadow-xl text-center rounded-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-green-400" />
            </div>
            <h3 className="font-medium tracking-wide uppercase text-sm">
              Subscribed
            </h3>
          </div>
          <p className="text-stone-400 text-sm font-light">
            Welcome to the family. Check your inbox.
          </p>
          <button
            onClick={() => setStatus("idle")}
            className="mt-4 text-[10px] uppercase tracking-widest border-b border-stone-600 pb-0.5 hover:text-white/80 transition-colors"
          >
            Reset Form
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onSubmit={handleSubmit}
          data-clarity-mask="True"
          className="flex flex-col sm:flex-row gap-4 w-full"
        >
          <div className="relative flex-1 group text-left">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              data-clarity-mask="True"
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-transparent border-b border-stone-400/50 text-stone-900 placeholder:text-stone-400 py-4 focus:outline-none focus:border-stone-900 transition-colors duration-300 font-light text-lg rounded-none text-center sm:text-left"
            />
            {/* Animated Bottom Border */}
            <div className="absolute bottom-0 left-0 w-0 h-px bg-stone-900 transition-all duration-500 group-focus-within:w-full" />
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="px-10 py-4 bg-stone-900 text-white text-[10px] tracking-[0.25em] uppercase font-bold hover:bg-stone-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[160px] shadow-sm hover:shadow-lg active:scale-95 w-full sm:w-auto"
          >
            {status === "loading" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Subscribe"
            )}
          </button>
        </motion.form>
      )}
    </AnimatePresence>

    {status !== "success" && (
      <p className="text-stone-600 text-xs mt-4 text-center leading-relaxed">
        By subscribing, you confirm you are at least 18 years of age and agree to our{" "}
        <Link href="/privacy" className="underline font-medium text-stone-900 hover:text-stone-700">Privacy Policy</Link>. 
        Zero spam. <Link href="/unsubscribe" className="underline font-medium text-stone-900 hover:text-stone-700">Unsubscribe</Link> anytime with one click.
      </p>
    )}
  </div>
);

export default Newsletter;
