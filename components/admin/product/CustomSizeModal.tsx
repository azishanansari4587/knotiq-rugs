"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ruler, X, Loader2 } from "lucide-react";
import { submitCustomRequest } from "@/actions/custom-request";
import { toast } from "sonner";
import PhoneNumber from "@/components/PhoneNumber";

interface CustomSizeModalProps {
  productId: string;
  productName: string;
}

export default function CustomSizeModal({ productId, productName }: CustomSizeModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // 1. Phone ke liye State banaya kyunki custom component hai
  const [phone, setPhone] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.append("productId", productId);
    formData.append("productName", productName);
    formData.set("phone", phone);

    const res = await submitCustomRequest(formData);
    setLoading(false);

    if (res.success) {
      toast.success(res.message);
      setIsOpen(false);
    } else {
      toast.error(res.message);
    }
  };

  return (
    <>
      {/* --- TRIGGER BUTTON (Isse Size Selector ke paas lagana) --- */}
      <button
        onClick={() => setIsOpen(true)}
        className="text-sm font-medium text-stone-500 underline decoration-stone-300 underline-offset-4 hover:text-stone-900 transition-colors flex items-center gap-2 mt-3"
      >
        <Ruler className="w-4 h-4" />
        Need a custom size? <span className="text-blue-900 hover:underline ">Click Here</span>
      </button>

      {/* --- MODAL --- */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            />

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-md p-6 rounded-xl shadow-2xl relative z-10 overflow-hidden"
            >
              <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-stone-400 hover:text-stone-900">
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-serif text-2xl text-stone-900 mb-1">Custom Size Request</h3>
              <p className="text-sm text-stone-500 mb-6">
                Get a quote for <strong>{productName}</strong> in your specific dimensions.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Dimensions Row */}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-xs font-bold uppercase text-stone-400">Width</label>
                    <input name="width" required type="number" step="0.1" className="w-full border-b border-stone-200 py-2 focus:outline-none focus:border-stone-900" placeholder="e.g. 8" />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-bold uppercase text-stone-400">Length</label>
                    <input name="length" required type="number" step="0.1" className="w-full border-b border-stone-200 py-2 focus:outline-none focus:border-stone-900" placeholder="e.g. 10" />
                  </div>
                  <div className="w-20">
                    <label className="text-xs font-bold uppercase text-stone-400">Unit</label>
                    <select name="unit" className="w-full border-b border-stone-200 py-2 bg-transparent focus:outline-none">
                      <option value="ft">Feet</option>
                      <option value="cm">CM</option>
                    </select>
                  </div>
                </div>

                {/* Contact Info */}
                <div>
                   <label className="text-xs font-bold uppercase text-stone-400">Your Name</label>
                   <input name="name" required type="text" className="w-full border-b border-stone-200 py-2 focus:outline-none focus:border-stone-900" placeholder="John Doe" />
                </div>
                <div>
                   <label className="text-xs font-bold uppercase text-stone-400">Email Address</label>
                   <input name="email" required type="email" className="w-full border-b border-stone-200 py-2 focus:outline-none focus:border-stone-900" placeholder="john@example.com" />
                </div>
                {/* Fixed Phone Number Component */}
                <div>
                    <label className="text-xs font-bold uppercase text-stone-400 block mb-1">Phone Number</label>
                    <PhoneNumber
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border-b border-stone-200 py-2 focus:outline-none focus:border-stone-900"
                    />
                </div>

                <button disabled={loading} className="w-full bg-stone-900 text-white py-3 mt-4 rounded-lg font-bold uppercase tracking-wide hover:bg-stone-800 flex justify-center">
                  {loading ? <Loader2 className="animate-spin" /> : "Request Quote"}
                </button>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}