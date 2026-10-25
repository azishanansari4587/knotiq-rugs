"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ruler, X, Loader2 } from "lucide-react";
import { submitCustomRequest } from "@/actions/custom-request";
import { toast } from "sonner";
import PhoneNumber from "@/components/PhoneNumber";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CustomSizeModalProps {
  productId: string;
  productName: string;
}

export default function CustomSizeModal({ productId, productName }: CustomSizeModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [unit, setUnit] = useState("ft");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.append("productId", productId);
    formData.append("productName", productName);
    formData.set("phone", phone);
    formData.set("unit", unit);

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
      {/* Trigger Button */}
      <Button
        type="button"
        variant="ghost"
        onClick={() => setIsOpen(true)}
        className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-2 mt-3 p-0 h-auto hover:bg-transparent"
      >
        <Ruler className="w-4 h-4 text-stone-600" />
        <span>Need a custom size?</span>
        <span className="text-blue-900 underline underline-offset-4 font-semibold">Click Here</span>
      </Button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            />

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-md p-6 rounded-2xl shadow-2xl relative z-10 overflow-hidden border border-stone-200"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-900 h-8 w-8"
              >
                <X className="w-5 h-5" />
              </Button>

              <h3 className="font-serif text-2xl text-stone-900 mb-1">Custom Size Request</h3>
              <p className="text-xs text-stone-500 mb-6">
                Get an artisan quote for <strong>{productName}</strong> in your specific room dimensions.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Dimensions Row */}
                <div className="flex gap-3">
                  <div className="flex-1 space-y-1">
                    <Label className="text-[11px] font-bold uppercase text-stone-500">Width</Label>
                    <Input
                      name="width"
                      required
                      type="number"
                      step="0.1"
                      placeholder="e.g. 8"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Label className="text-[11px] font-bold uppercase text-stone-500">Length</Label>
                    <Input
                      name="length"
                      required
                      type="number"
                      step="0.1"
                      placeholder="e.g. 10"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="w-24 space-y-1">
                    <Label className="text-[11px] font-bold uppercase text-stone-500">Unit</Label>
                    <Select value={unit} onValueChange={setUnit}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ft">Feet</SelectItem>
                        <SelectItem value="cm">CM</SelectItem>
                        <SelectItem value="in">Inches</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-1">
                  <Label className="text-[11px] font-bold uppercase text-stone-500">Your Name</Label>
                  <Input
                    name="name"
                    required
                    type="text"
                    placeholder="John Doe"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-bold uppercase text-stone-500">Email Address</Label>
                  <Input
                    name="email"
                    required
                    type="email"
                    placeholder="john@example.com"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-bold uppercase text-stone-500">Phone Number</Label>
                  <PhoneNumber
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-stone-900 border-stone-200"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-stone-900 text-white py-2.5 mt-2 rounded-lg font-semibold hover:bg-stone-800 flex justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Requesting Quote...
                    </>
                  ) : (
                    "Request Quote"
                  )}
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}