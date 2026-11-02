"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Copy,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  XCircle,
  ShieldAlert,
  Sparkles,
  Send,
  Eye,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  markPhotoReceivedAdminAction,
  markDeliveredAdminAction,
  rejectAndRefundAdminAction,
  getReplyTemplateAdminAction,
} from "@/actions/admin-room-preview";

interface RoomPreviewItem {
  id: string;
  publicId: string;
  productId?: string | null;
  productName: string;
  productSlug?: string | null;
  productImage?: string | null;
  selectedSize?: string | null;
  customerEmail: string;
  customerName?: string | null;
  customerNote?: string | null;
  amount: any;
  currency: string;
  status: string;
  paymentProvider?: string | null;
  paymentId?: string | null;
  paidAt?: Date | string | null;
  whatsappPhone?: string | null;
  photoReceivedAt?: Date | string | null;
  slaDueAt?: Date | string | null;
  deliveredAt?: Date | string | null;
  deliveredVia?: string | null;
  deliveryNotes?: string | null;
  rejectionReason?: string | null;
  createdAt: Date | string;
  events?: Array<{
    id: string;
    fromStatus?: string | null;
    toStatus: string;
    actor: string;
    note?: string | null;
    createdAt: Date | string;
  }>;
}

interface RoomPreviewsAdminClientProps {
  initialData: {
    items: RoomPreviewItem[];
    stats: {
      total: number;
      awaitingPhoto: number;
      inProgress: number;
      delivered: number;
      overdue: number;
    };
  };
  initialFilter: {
    status?: string;
    search?: string;
  };
}

export default function RoomPreviewsAdminClient({
  initialData,
  initialFilter,
}: RoomPreviewsAdminClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialFilter.search || "");
  const [activeTab, setActiveTab] = useState(initialFilter.status || "ALL");

  // Dialog States
  const [activeItem, setActiveItem] = useState<RoomPreviewItem | null>(null);
  const [actionType, setActionType] = useState<"photo" | "deliver" | "reject" | null>(null);
  const [inputPhone, setInputPhone] = useState("");
  const [inputNotes, setInputNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (activeTab && activeTab !== "ALL") params.set("status", activeTab);
    if (search.trim()) params.set("search", search.trim());
    router.push(`/admin/room-previews?${params.toString()}`);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const params = new URLSearchParams();
    if (tab && tab !== "ALL") params.set("status", tab);
    if (search.trim()) params.set("search", search.trim());
    router.push(`/admin/room-previews?${params.toString()}`);
  };

  const handleCopyTemplate = async (item: RoomPreviewItem) => {
    try {
      const res = await getReplyTemplateAdminAction(item.id);
      await navigator.clipboard.writeText(res.template);
      toast.success(`Copied WhatsApp Reply Template for ${item.publicId}`);
    } catch {
      toast.error("Failed to generate reply template");
    }
  };

  const executeAction = async () => {
    if (!activeItem || !actionType) return;
    setIsSubmitting(true);

    try {
      if (actionType === "photo") {
        await markPhotoReceivedAdminAction(activeItem.id, inputPhone, inputNotes);
        toast.success(`Photo marked received for ${activeItem.publicId} (SLA started)`);
      } else if (actionType === "deliver") {
        await markDeliveredAdminAction(activeItem.id, inputNotes);
        toast.success(`Preview marked delivered for ${activeItem.publicId}`);
      } else if (actionType === "reject") {
        if (!inputNotes.trim()) {
          toast.error("Please provide a rejection reason");
          setIsSubmitting(false);
          return;
        }
        await rejectAndRefundAdminAction(activeItem.id, inputNotes);
        toast.success(`Request ${activeItem.publicId} rejected and refunded`);
      }
      setActiveItem(null);
      setActionType(null);
      setInputPhone("");
      setInputNotes("");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to execute action");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-900 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            Studio Operations
          </div>
          <h1 className="text-2xl font-serif font-bold text-stone-900 tracking-tight">
            Room Preview Queue ($2)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Interior design studio visualization queue, SLA tracking, and WhatsApp delivery.
          </p>
        </div>

        {/* Quick Stats Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <div className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs text-stone-700 font-medium shrink-0">
            Total: <span className="font-bold text-stone-900">{initialData.stats.total}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 font-medium shrink-0">
            Awaiting Photo: <span className="font-bold">{initialData.stats.awaitingPhoto}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium shrink-0">
            In Progress: <span className="font-bold">{initialData.stats.inProgress}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium shrink-0">
            Delivered: <span className="font-bold">{initialData.stats.delivered}</span>
          </div>
          {initialData.stats.overdue > 0 && (
            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-bold shrink-0 animate-pulse">
              Overdue SLA: {initialData.stats.overdue}
            </div>
          )}
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: "ALL", label: "All" },
            { id: "PAID_AWAITING_PHOTO", label: "Awaiting Photo" },
            { id: "PHOTO_RECEIVED", label: "In Progress" },
            { id: "DELIVERED", label: "Delivered" },
            { id: "OVERDUE", label: "Overdue SLA" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-stone-900 text-white shadow-sm"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, email, rug..."
              className="pl-8 h-9 text-xs w-48 sm:w-64 rounded-xl border-stone-200"
            />
          </div>
          <Button type="submit" size="sm" variant="outline" className="h-9 text-xs rounded-xl">
            Filter
          </Button>
        </form>
      </div>

      {/* Queue List */}
      {initialData.items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-500 space-y-2">
          <Eye className="w-8 h-8 mx-auto text-stone-400 stroke-1" />
          <p className="text-sm font-medium">No room preview requests found in this view.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {initialData.items.map((item) => {
            const isUnpaid = item.status === "PENDING_PAYMENT";
            const isOverdue =
              item.status === "PHOTO_RECEIVED" &&
              item.slaDueAt &&
              new Date(item.slaDueAt) < new Date();

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 sm:p-6 transition-all ${
                  isOverdue
                    ? "border-rose-300 shadow-md bg-rose-50/20"
                    : isUnpaid
                    ? "border-amber-300 bg-amber-50/10"
                    : "border-stone-200/80 shadow-sm hover:shadow"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Product & Request Snapshot */}
                  <div className="flex items-start gap-4">
                    {item.productImage ? (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-stone-200 bg-stone-100">
                        <Image
                          src={item.productImage}
                          alt={item.productName}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-400 shrink-0">
                        <Eye className="w-6 h-6 stroke-1" />
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                          {item.publicId}
                        </span>

                        {/* Payment Status Badge */}
                        {isUnpaid ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded">
                            <ShieldAlert className="w-3 h-3 text-rose-700" />
                            UNPAID — DO NOT WORK UNTIL PAID
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded">
                            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                            PAID ($2.00)
                          </span>
                        )}

                        {/* Status Label */}
                        <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">
                          • {item.status.replace(/_/g, " ")}
                        </span>
                      </div>

                      <h3 className="text-sm font-serif font-bold text-stone-900">
                        {item.productName}
                        {item.selectedSize && (
                          <span className="font-sans font-normal text-xs text-stone-600 ml-2">
                            (Size: {item.selectedSize})
                          </span>
                        )}
                      </h3>

                      <div className="text-xs text-stone-600 flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                        <span>
                          Customer:{" "}
                          <strong>{item.customerName || "Guest"}</strong> &lt;{item.customerEmail}&gt;
                        </span>
                        {item.whatsappPhone && (
                          <span className="font-mono">
                            WhatsApp: <strong>{item.whatsappPhone}</strong>
                          </span>
                        )}
                        <span className="text-stone-400">
                          Ordered: {new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      {item.customerNote && (
                        <p className="text-xs text-stone-700 bg-stone-50 p-2 rounded-lg border border-stone-200 mt-2 italic">
                          &quot;{item.customerNote}&quot;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Middle: SLA & Timeline */}
                  <div className="lg:text-right shrink-0 space-y-1.5">
                    {item.photoReceivedAt ? (
                      <div className="space-y-1">
                        <div className="text-xs text-stone-600">
                          Photo Received:{" "}
                          <span className="font-medium text-stone-900">
                            {new Date(item.photoReceivedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        {item.slaDueAt && (
                          <div className={`text-xs ${isOverdue ? "text-rose-600 font-bold" : "text-amber-800"}`}>
                            {isOverdue ? "⚠ SLA Overdue!" : "SLA Target:"}{" "}
                            {new Date(item.slaDueAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-stone-400 italic">
                        Awaiting room photo on WhatsApp
                      </div>
                    )}

                    {item.deliveredAt && (
                      <div className="text-xs text-emerald-700 font-medium">
                        ✓ Delivered {new Date(item.deliveredAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Action 1: Mark Photo Received (starts SLA) */}
                    {item.status === "PAID_AWAITING_PHOTO" && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setActiveItem(item);
                          setActionType("photo");
                          setInputPhone(item.whatsappPhone || "");
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8 rounded-lg"
                      >
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        Photo Received (Start SLA)
                      </Button>
                    )}

                    {/* Action 2: Mark Delivered */}
                    {(item.status === "PHOTO_RECEIVED" || item.status === "PAID_AWAITING_PHOTO") && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setActiveItem(item);
                          setActionType("deliver");
                        }}
                        className="bg-stone-900 hover:bg-stone-800 text-white text-xs h-8 rounded-lg"
                      >
                        <Send className="w-3.5 h-3.5 mr-1.5" />
                        Mark Delivered
                      </Button>
                    )}

                    {/* Action 3: Copy WhatsApp Reply Template */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopyTemplate(item)}
                      className="text-xs h-8 rounded-lg border-stone-300"
                    >
                      <Copy className="w-3.5 h-3.5 mr-1.5 text-stone-500" />
                      Copy Reply Template
                    </Button>

                    {/* Action 4: Open WhatsApp Chat with Customer if phone known */}
                    {item.whatsappPhone && (
                      <a
                        href={`https://wa.me/${item.whatsappPhone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          size="sm"
                          variant="secondary"
                          className="text-xs h-8 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                        >
                          <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
                          Chat with Customer
                        </Button>
                      </a>
                    )}
                  </div>

                  {/* Reject / Refund Option */}
                  {item.status !== "DELIVERED" && item.status !== "REJECTED" && (
                    <button
                      onClick={() => {
                        setActiveItem(item);
                        setActionType("reject");
                      }}
                      className="text-xs text-rose-600 hover:text-rose-800 font-medium"
                    >
                      Reject & Refund
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Dialog (Photo received / Deliver / Reject) */}
      <Dialog
        open={Boolean(activeItem && actionType)}
        onOpenChange={() => {
          setActiveItem(null);
          setActionType(null);
        }}
      >
        <DialogContent className="max-w-md bg-white text-stone-900 p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-serif font-bold">
              {actionType === "photo" && "Mark Customer Photo Received"}
              {actionType === "deliver" && "Mark Preview Delivered"}
              {actionType === "reject" && "Reject & Refund Request"}
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500">
              Request ID: {activeItem?.publicId} • {activeItem?.productName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-2">
            {actionType === "photo" && (
              <>
                <p className="text-xs text-stone-600">
                  Marking the photo as received starts the 2-hour SLA countdown timer for our interior studio.
                </p>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    Customer WhatsApp Phone (Optional)
                  </label>
                  <Input
                    type="text"
                    value={inputPhone}
                    onChange={(e) => setInputPhone(e.target.value)}
                    placeholder="e.g. +971 50 1234567"
                    className="text-xs h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Internal Notes (Optional)</label>
                  <Input
                    type="text"
                    value={inputNotes}
                    onChange={(e) => setInputNotes(e.target.value)}
                    placeholder="e.g. Received 2 photos of living room with hardwood floors"
                    className="text-xs h-9 rounded-lg"
                  />
                </div>
              </>
            )}

            {actionType === "deliver" && (
              <>
                <p className="text-xs text-stone-600">
                  This will mark the request as DELIVERED and send a confirmation email to the customer with an invitation to order this rug.
                </p>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    Delivery Notes / Cloud Link (Optional)
                  </label>
                  <Input
                    type="text"
                    value={inputNotes}
                    onChange={(e) => setInputNotes(e.target.value)}
                    placeholder="e.g. Sent 3D render image via WhatsApp Business app"
                    className="text-xs h-9 rounded-lg"
                  />
                </div>
              </>
            )}

            {actionType === "reject" && (
              <>
                <p className="text-xs text-rose-700 font-medium">
                  This will reject the request and automatically trigger a refund of the $2 service fee.
                </p>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    Rejection Reason (Required)
                  </label>
                  <Input
                    type="text"
                    value={inputNotes}
                    onChange={(e) => setInputNotes(e.target.value)}
                    placeholder="e.g. Photo too blurry / room dimensions unclear"
                    className="text-xs h-9 rounded-lg"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveItem(null);
                  setActionType(null);
                }}
                className="text-xs h-9 rounded-lg"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isSubmitting}
                onClick={executeAction}
                className={`text-xs h-9 rounded-lg text-white ${
                  actionType === "reject"
                    ? "bg-rose-600 hover:bg-rose-500"
                    : "bg-stone-900 hover:bg-stone-800"
                }`}
              >
                {isSubmitting ? "Processing..." : "Confirm & Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

