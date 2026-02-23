"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { createWholesaleInquiry } from "@/actions/wholesale-inquiry";

interface CartItem {
    id: string;
    quantity: number;
    product: {
        id: string;
        name: string;
        basePrice: number;
        images: Array<{ url: string; isMain: boolean }>;
    };
    variant: {
        id: string;
        size: string;
        color: string;
        price: number;
    } | null;
}

interface WholesaleQuoteButtonProps {
    cartItems: CartItem[];
}

export default function WholesaleQuoteButton({ cartItems }: WholesaleQuoteButtonProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [notes, setNotes] = useState("");
    const [showNotesInput, setShowNotesInput] = useState(false);

    const handleRequestQuote = async () => {
        if (cartItems.length === 0) {
            toast.error("Your cart is empty");
            return;
        }

        setIsSubmitting(true);

        try {
            // Prepare inquiry data
            const inquiryItems = cartItems.map((item) => ({
                productId: item.product.id,
                productName: item.product.name,
                productImage: item.product.images[0]?.url || null,
                variantId: item.variant?.id,
                size: item.variant?.size,
                color: item.variant?.color,
                quantity: item.quantity,
                basePrice: item.variant
                    ? Number(item.variant.price)
                    : Number(item.product.basePrice),
            }));

            // Submit inquiry
            const result = await createWholesaleInquiry({
                items: inquiryItems,
                notes: notes.trim() || undefined,
            });

            if (result.success) {
                toast.success(result.message || "Quote request submitted successfully!");
                setNotes("");
                setShowNotesInput(false);

                // Redirect to profile/inquiries page or show success message
                setTimeout(() => {
                    router.push("/profile?tab=inquiries");
                    router.refresh();
                }, 1500);
            } else {
                toast.error(result.error || "Failed to submit quote request");
            }
        } catch (error) {
            console.error("Error submitting quote:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Cart Summary for B2B */}
            <div className="text-center py-6 space-y-4">
                <Badge variant="outline" className="text-base px-4 py-2 border-stone-300">
                    🏭 Wholesale Pricing Available
                </Badge>
                <p className="text-sm text-stone-600">
                    Submit a quote request and our team will contact you with competitive wholesale pricing.
                </p>
                <div className="bg-stone-50 p-4 rounded-lg border border-stone-200">
                    <p className="text-xs text-stone-500 mb-2">Your Cart Summary:</p>
                    <p className="font-semibold text-stone-900 text-lg">
                        {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
                    </p>
                    <p className="text-sm text-stone-600 mt-1">Price: TBD (To Be Determined)</p>
                </div>
            </div>

            <Separator className="my-4" />

            {/* Optional Notes Section */}
            {!showNotesInput ? (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNotesInput(true)}
                    className="w-full"
                >
                    Add Notes (Optional)
                </Button>
            ) : (
                <div className="space-y-2">
                    <Label htmlFor="inquiry-notes" className="text-sm text-stone-700">
                        Additional Notes or Requirements
                    </Label>
                    <Textarea
                        id="inquiry-notes"
                        placeholder="e.g., Bulk quantity requirements, delivery timeline, customization needs..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                        className="resize-none"
                    />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setShowNotesInput(false);
                            setNotes("");
                        }}
                        className="text-xs"
                    >
                        Remove Notes
                    </Button>
                </div>
            )}

            {/* Request Quote Button */}
            <Button
                onClick={handleRequestQuote}
                disabled={isSubmitting}
                size="lg"
                className="w-full bg-stone-900 hover:bg-stone-800 text-white"
            >
                {isSubmitting ? (
                    <>
                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                        Submitting Request...
                    </>
                ) : (
                    <>
                        <FileText className="mr-2 w-4 h-4" />
                        Request Wholesale Quote
                    </>
                )}
            </Button>

            <p className="text-xs text-center text-stone-500 mt-2">
                Our team typically responds within 24-48 hours
            </p>
        </div>
    );
}
