"use client";
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check karo ki user ne pehle accept kiya hai ya nahi
    const hasAccepted = localStorage.getItem("cookie_consent");
    if (!hasAccepted) {
      // Agar nahi kiya, to thoda wait karke dikhao (smooth UX)
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    // Browser mein save kar lo ki user ne accept kar liya
    localStorage.setItem("cookie_consent", "true");
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ duration: 0.4, type: "spring" }}
          className="fixed bottom-6 right-6 z-[9999] max-w-[320px] w-full"
        >
          <div className="bg-white border border-stone-200 shadow-2xl rounded-xl p-6 relative overflow-hidden">
            {/* Background Decoration (Optional) */}
            <div className="absolute -top-6 -right-6 w-20 h-20 bg-stone-50 rounded-full z-0" />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-stone-100 rounded-full text-stone-900">
                  <Cookie className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-medium text-stone-900">
                  We use cookies
                </h3>
              </div>

              <p className="text-sm text-stone-500 leading-relaxed mb-6">
                We use cookies to enhance your browsing experience and analyze our
                traffic. By clicking &quot;Accept&quot;, you consent to our use of cookies.
              </p>

              <button
                onClick={handleAccept}
                className="w-full bg-stone-900 text-white py-3 px-4 rounded-lg text-sm font-bold tracking-wide uppercase hover:bg-stone-800 transition-all active:scale-[0.98] shadow-lg shadow-stone-900/20"
              >
                Accept
              </button>
            </div>
            
            {/* Optional Close Button (Agar koi bina accept kiye hatana chahe) */}
            {/* <button onClick={() => setIsVisible(false)} className="absolute top-2 right-2 text-stone-300 hover:text-stone-900 p-2">
                <X className="w-4 h-4" />
            </button> */}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}