"use client";

import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RugCanvas, RugCanvasRef } from "./RugCanvas";
import { ColorPalette } from "./ColorPalette";
import { PreviewPanel } from "./PreviewPanel";
import { analyzeRugColorsAction, saveRugCustomizationAction } from "@/actions/customization";
import { addToCartAction } from "@/actions/cart";
import { useCartStore } from "@/store/cart-store";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { Sparkles, ShoppingBag, Loader2, X, CheckCircle2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface RugCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    basePrice: number;
    images: { url: string; isMain?: boolean }[];
    dominantColors?: string[] | null;
  };
  isPriceVisible?: boolean;
}

export default function RugCustomizer({
  isOpen,
  onClose,
  product,
  isPriceVisible = true,
}: RugCustomizerProps) {
  const [originalColors, setOriginalColors] = useState<string[]>([]);
  const [targetColors, setTargetColors] = useState<string[]>([]);
  const [isLoadingColors, setIsLoadingColors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const canvasRef = useRef<RugCanvasRef | null>(null);
  const syncCartCount = useCartStore((state) => state.syncCartCount);

  const mainImageUrl =
    product.images.find((i) => i.isMain)?.url || product.images[0]?.url || "/placeholder-product.jpg";

  // Load / analyze dominant colors
  useEffect(() => {
    if (!isOpen) return;

    if (product.dominantColors && product.dominantColors.length > 0) {
      setOriginalColors(product.dominantColors);
      setTargetColors(product.dominantColors);
    } else {
      setIsLoadingColors(true);
      analyzeRugColorsAction(product.id)
        .then((res) => {
          if (res.success && res.colors) {
            setOriginalColors(res.colors);
            setTargetColors(res.colors);
          } else {
            // Default fallback
            const fallback = ["#F5EAD7", "#D8C2A5", "#1D3557", "#C76B3C"];
            setOriginalColors(fallback);
            setTargetColors(fallback);
          }
        })
        .finally(() => setIsLoadingColors(false));
    }
  }, [isOpen, product.id, product.dominantColors]);

  const handleColorChange = (index: number, newColor: string) => {
    setTargetColors((prev) => {
      const updated = [...prev];
      updated[index] = newColor.toUpperCase();
      return updated;
    });
  };

  const handleResetColors = () => {
    setTargetColors([...originalColors]);
  };

  const isModified = originalColors.some(
    (orig, idx) => orig.toUpperCase() !== targetColors[idx]?.toUpperCase()
  );

  const handleSaveAndAddToCart = async () => {
    setIsSaving(true);
    try {
      // 1. Export WebP preview image from canvas
      const previewImageBase64 = canvasRef.current?.exportPreviewImage();

      // 2. Save Customization to DB
      const customRes = await saveRugCustomizationAction({
        productId: product.id,
        originalColors,
        customizedColors: targetColors,
        previewImage: previewImageBase64,
      });

      if (!customRes.success || !customRes.customizationId) {
        toast.error(customRes.error || "Failed to save rug customization");
        setIsSaving(false);
        return;
      }

      // 3. Add to Cart with customizationId
      const cartRes = await addToCartAction({
        productId: product.id,
        quantity: 1,
        customizationId: customRes.customizationId,
      });

      if (cartRes.success) {
        toast.success("Customized rug added to your cart!", {
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
        });
        await syncCartCount();
        onClose();
      } else {
        toast.error(cartRes.error || "Failed to add to cart");
      }
    } catch (error) {
      console.error("Save & Add to cart error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-[95vw] h-[90vh] p-0 border-none bg-stone-950 text-white overflow-hidden flex flex-col rounded-3xl shadow-2xl">
        {/* Workspace Header */}
        <div className="bg-stone-900/90 backdrop-blur-md px-6 py-4 border-b border-stone-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <DialogTitle className="font-serif text-lg text-white font-medium">
                Custom Dye Studio · {product.name}
              </DialogTitle>
              <p className="text-xs text-stone-400">
                Personalize rug weave colors in real time with preserved wool texture.
              </p>
            </div>
          </div>

          <DialogClose asChild>
            <button className="text-stone-400 hover:text-white p-2 rounded-full hover:bg-stone-800 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </DialogClose>
        </div>

        {/* Workspace Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden p-6 gap-6 bg-stone-950">
          {/* Left Canvas Preview Panel (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-stone-900/50 border border-stone-800/80 rounded-2xl p-4 relative min-h-[350px]">
            {isLoadingColors ? (
              <div className="flex flex-col items-center gap-3 text-stone-400">
                <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
                <span className="text-xs uppercase tracking-wider">Analyzing Rug Dye Palette...</span>
              </div>
            ) : (
              <PreviewPanel originalImageUrl={mainImageUrl} className="w-full h-full">
                <RugCanvas
                  ref={canvasRef}
                  imageUrl={mainImageUrl}
                  originalColors={originalColors}
                  targetColors={targetColors}
                />
              </PreviewPanel>
            )}
          </div>

          {/* Right Control Sidebar (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6 overflow-y-auto pr-1">
            <div className="space-y-6">
              {/* Product Price Info */}
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-0.5">
                    Custom Rug Pricing
                  </span>
                  <span className="text-xs text-stone-400">Includes custom dye formulation</span>
                </div>
                <ClientSafePrice
                  amount={product.basePrice}
                  isPriceVisible={isPriceVisible}
                  className="text-xl font-bold text-white font-serif"
                />
              </div>

              {/* Color Palette Switcher */}
              <ColorPalette
                originalColors={originalColors}
                targetColors={targetColors}
                onChangeColor={handleColorChange}
                onReset={handleResetColors}
                isModified={isModified}
              />
            </div>

            {/* Bottom Action Footer */}
            <div className="pt-4 border-t border-stone-800 flex flex-col sm:flex-row items-center gap-3">
              {isModified && (
                <Button
                  variant="outline"
                  onClick={handleResetColors}
                  className="w-full sm:w-auto border-stone-700 text-stone-300 hover:bg-stone-800 hover:text-white"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              )}

              <Button
                onClick={handleSaveAndAddToCart}
                disabled={isSaving || isLoadingColors}
                className="w-full flex-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold uppercase tracking-wider py-6 rounded-xl shadow-lg transition-all"
              >
                {isSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <ShoppingBag className="w-5 h-5 mr-2" />
                )}
                {isSaving ? "Saving Customization..." : "Add Customized Rug to Cart"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
