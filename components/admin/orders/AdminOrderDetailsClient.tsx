"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import {
  ArrowLeft,
  Package,
  Truck,
  Calendar,
  Save,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Building2,
  History,
  AlertCircle,
  FileText,
  Loader2,
  DollarSign,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import AdminMilestoneCard from "@/components/admin/orders/AdminMilestoneCard";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  refundOrderAction,
  markWireOrderPaidAction,
  updateOrderTrackingAndFulfillAction,
  cancelOrderAction,
  resendCustomerEmailAction,
} from "@/actions/admin-orders";

interface AdminOrderDetailsClientProps {
  initialOrder: {
    id: string;
    orderNumber: number;
    userId: string;
    email: string | null;
    phone: string;
    currency: string;
    subtotal: number;
    discountTotal: number;
    shippingTotal: number;
    taxTotal: number;
    totalAmount: number;
    couponCode: string | null;
    shippingAddress: string;
    shippingAddressJson: any;
    billingAddressJson: any;
    paymentProvider: string | null;
    paymentStatus: string;
    status: string;
    isPaid: boolean;
    paymentId: string | null;
    incoterm: string | null;
    trackingNumber: string | null;
    estimatedDelivery: string | Date | null;
    createdAt: string | Date;
    items: Array<{
      id: string;
      name: string;
      sku: string | null;
      size: string | null;
      color: string | null;
      price: number;
      quantity: number;
      image: string | null;
    }>;
    payments: Array<{
      id: string;
      provider: string;
      providerPaymentId: string | null;
      amount: number;
      currency: string;
      status: string;
      rawEventId: string | null;
      createdAt: string | Date;
    }>;
    refunds: Array<{
      id: string;
      amount: number;
      currency: string;
      reason: string | null;
      providerRefundId: string | null;
      createdBy: string | null;
      createdAt: string | Date;
    }>;
    events: Array<{
      id: string;
      type: string;
      actor: string;
      data: any;
      createdAt: string | Date;
    }>;
    user: {
      id: string;
      firstName: string;
      lastName: string | null;
      email: string;
      phone: string | null;
    };
  };
}

function formatMoney(amount: number, currency: string = "INR") {
  const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

export default function AdminOrderDetailsClient({ initialOrder }: AdminOrderDetailsClientProps) {
  const router = useRouter();
  const order = initialOrder;

  // Tracking form state
  const [carrier, setCarrier] = useState("DHL Express");
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || "");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState(
    order.estimatedDelivery ? format(new Date(order.estimatedDelivery), "yyyy-MM-dd") : ""
  );
  const [notifyCustomerOnTracking, setNotifyCustomerOnTracking] = useState(true);
  const [isUpdatingTracking, setIsUpdatingTracking] = useState(false);

  // Modals state
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState<number>(order.totalAmount);
  const [refundReason, setRefundReason] = useState("");
  const [restoreStockOnRefund, setRestoreStockOnRefund] = useState(true);
  const [isRefunding, setIsRefunding] = useState(false);

  const [isWireModalOpen, setIsWireModalOpen] = useState(false);
  const [wireRefNumber, setWireRefNumber] = useState("");
  const [wireNotes, setWireNotes] = useState("");
  const [isVerifyingWire, setIsVerifyingWire] = useState(false);

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [restoreStockOnCancel, setRestoreStockOnCancel] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  const [isResendingEmail, setIsResendingEmail] = useState<string | null>(null);

  // Parse structured addresses
  const shippingAddr =
    order.shippingAddressJson && typeof order.shippingAddressJson === "object"
      ? order.shippingAddressJson
      : null;
  const billingAddr =
    order.billingAddressJson && typeof order.billingAddressJson === "object"
      ? order.billingAddressJson
      : shippingAddr;

  // Handlers
  const handleUpdateTracking = async () => {
    if (!trackingNumber.trim()) {
      toast.error("Please enter a tracking or AWB number");
      return;
    }
    setIsUpdatingTracking(true);
    try {
      const res = await updateOrderTrackingAndFulfillAction({
        orderId: order.id,
        carrier,
        trackingNumber,
        trackingUrl: trackingUrl.trim() || undefined,
        estimatedDelivery: estimatedDelivery || undefined,
        notifyCustomer: notifyCustomerOnTracking,
      });

      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to update tracking");
      }
    } catch {
      toast.error("Error updating tracking");
    } finally {
      setIsUpdatingTracking(false);
    }
  };

  const handleProcessRefund = async () => {
    if (refundAmount <= 0) {
      toast.error("Refund amount must be greater than zero");
      return;
    }
    setIsRefunding(true);
    try {
      const res = await refundOrderAction({
        orderId: order.id,
        amount: Number(refundAmount),
        reason: refundReason.trim() || "Administrative refund",
        restoreStock: restoreStockOnRefund,
      });

      if (res.success) {
        toast.success(res.message);
        setIsRefundModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Refund failed");
      }
    } catch {
      toast.error("Error processing refund");
    } finally {
      setIsRefunding(false);
    }
  };

  const handleVerifyWire = async () => {
    if (!wireRefNumber.trim()) {
      toast.error("Please enter the bank UTR / reference number");
      return;
    }
    setIsVerifyingWire(true);
    try {
      const res = await markWireOrderPaidAction({
        orderId: order.id,
        referenceNumber: wireRefNumber.trim(),
        notes: wireNotes.trim() || undefined,
      });

      if (res.success) {
        toast.success(res.message);
        setIsWireModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to verify wire payment");
      }
    } catch {
      toast.error("Error verifying wire");
    } finally {
      setIsVerifyingWire(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      toast.error("Please provide a cancellation reason");
      return;
    }
    setIsCancelling(true);
    try {
      const res = await cancelOrderAction({
        orderId: order.id,
        reason: cancelReason.trim(),
        restoreStock: restoreStockOnCancel,
      });

      if (res.success) {
        toast.success(res.message);
        setIsCancelModalOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to cancel order");
      }
    } catch {
      toast.error("Error cancelling order");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleResendEmail = async (
    type: "confirmation" | "wire" | "payment" | "shipped" | "cancelled"
  ) => {
    setIsResendingEmail(type);
    try {
      const res = await resendCustomerEmailAction({ orderId: order.id, type });
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.error || "Failed to send email");
      }
    } catch {
      toast.error("Error sending email");
    } finally {
      setIsResendingEmail(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-4">
        <div>
          <Link href="/admin/orders">
            <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Back to Orders
            </Button>
          </Link>
          <div className="flex items-center gap-3 mt-1">
            <h1 className="text-2xl font-bold font-serif text-foreground">
              Order #{order.orderNumber}
            </h1>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                order.paymentStatus === "PAID"
                  ? "bg-emerald-100 text-emerald-800"
                  : order.paymentStatus === "REFUNDED"
                    ? "bg-purple-100 text-purple-800"
                    : order.paymentStatus === "FAILED"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
              }`}
            >
              Payment: {order.paymentStatus}
            </span>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                order.status === "DELIVERED"
                  ? "bg-emerald-100 text-emerald-800"
                  : order.status === "SHIPPED"
                    ? "bg-blue-100 text-blue-800"
                    : order.status === "CANCELLED"
                      ? "bg-stone-200 text-stone-700"
                      : "bg-stone-100 text-stone-800"
              }`}
            >
              Status: {order.status}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Created on {format(new Date(order.createdAt), "MMMM dd, yyyy 'at' hh:mm a")} • Currency:{" "}
            <span className="font-mono font-bold text-foreground">{order.currency}</span>
          </p>
        </div>

        {/* Global Order Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/api/orders/${order.id}/invoice`} target="_blank">
            <Button variant="outline" size="sm" className="text-xs">
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              View Legal Invoice
            </Button>
          </Link>

          {order.paymentStatus !== "PAID" && order.paymentProvider === "wire" && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsWireModalOpen(true)}
              className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white"
            >
              <Building2 className="w-3.5 h-3.5 mr-1.5" />
              Mark Wire as Paid
            </Button>
          )}

          {order.isPaid && order.paymentStatus !== "REFUNDED" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRefundModalOpen(true)}
              className="text-xs text-purple-700 hover:text-purple-800 border-purple-200"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Refund Order
            </Button>
          )}

          {order.status !== "CANCELLED" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCancelModalOpen(true)}
              className="text-xs text-rose-600 hover:text-rose-700 border-rose-200"
            >
              <XCircle className="w-3.5 h-3.5 mr-1.5" />
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Items, Totals, Payments, Audit Timeline) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Milestone Plan Management Card (when active) */}
          <AdminMilestoneCard order={order as any} />

          {/* Order Items */}
          <div className="bg-card rounded-lg border border-border p-5 shadow-xs">
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center justify-between">
              <span>Ordered Items ({order.items.length})</span>
              <span className="text-xs font-mono text-muted-foreground">Incoterm: {order.incoterm || "DAP"}</span>
            </h2>

            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 flex gap-4 items-center">
                  <div className="w-14 h-14 bg-muted rounded-md overflow-hidden shrink-0 relative border border-border">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={56}
                        height={56}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{item.name}</p>
                    {(item.size || item.color) && (
                      <p className="text-xs text-muted-foreground">
                        {[item.size, item.color].filter(Boolean).join(" • ")}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">Quantity: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground text-sm">
                      {formatMoney(item.price * item.quantity, order.currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatMoney(item.price, order.currency)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            {/* Financial Breakdown */}
            <div className="space-y-1.5 text-xs text-muted-foreground max-w-sm ml-auto">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-foreground font-medium">{formatMoney(order.subtotal, order.currency)}</span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount ({order.couponCode || "PROMO"}):</span>
                  <span>-{formatMoney(order.discountTotal, order.currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping ({order.incoterm || "DAP"}):</span>
                <span className="text-foreground font-medium">
                  {order.shippingTotal === 0 ? "Complimentary" : formatMoney(order.shippingTotal, order.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Statutory Tax:</span>
                <span className="text-foreground font-medium">{formatMoney(order.taxTotal, order.currency)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border text-sm font-bold text-foreground">
                <span>Total Due:</span>
                <span>{formatMoney(order.totalAmount, order.currency)}</span>
              </div>
            </div>
          </div>

          {/* Payment Attempts & Gateway Transactions */}
          <div className="bg-card rounded-lg border border-border p-5 shadow-xs">
            <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Payment Attempts & Gateway Transactions ({order.payments.length})
            </h2>

            {order.payments.length === 0 ? (
              <p className="text-xs text-muted-foreground">No payment gateway attempts logged yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2">Provider</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Gateway Txn ID</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {order.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 font-semibold text-foreground uppercase">{p.provider}</td>
                        <td className="py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              p.status === "PAID"
                                ? "bg-emerald-100 text-emerald-800"
                                : p.status === "FAILED"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-2.5 font-medium">{formatMoney(p.amount, p.currency)}</td>
                        <td className="py-2.5 font-mono text-muted-foreground">
                          {p.providerPaymentId || "—"}
                        </td>
                        <td className="py-2.5 text-muted-foreground">
                          {format(new Date(p.createdAt), "MMM d, HH:mm")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Refunds Table (if any) */}
          {order.refunds.length > 0 && (
            <div className="bg-purple-50/50 rounded-lg border border-purple-200 p-5">
              <h2 className="text-base font-semibold text-purple-900 mb-3 flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-purple-700" />
                Processed Refunds ({order.refunds.length})
              </h2>
              <div className="space-y-2">
                {order.refunds.map((ref) => (
                  <div
                    key={ref.id}
                    className="flex justify-between items-center text-xs p-3 bg-white rounded border border-purple-100"
                  >
                    <div>
                      <span className="font-bold text-purple-900">
                        {formatMoney(ref.amount, ref.currency)}
                      </span>
                      {ref.reason && <span className="text-muted-foreground ml-2">({ref.reason})</span>}
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                        Refund ID: {ref.providerRefundId}
                      </p>
                    </div>
                    <span className="text-muted-foreground">
                      {format(new Date(ref.createdAt), "MMM d, yyyy HH:mm")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audit Event Timeline */}
          <div className="bg-card rounded-lg border border-border p-5 shadow-xs">
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              <History className="w-4 h-4 text-stone-500" />
              Order Audit Timeline ({order.events.length})
            </h2>

            <div className="relative pl-6 border-l-2 border-stone-200 space-y-4">
              {order.events.map((evt) => (
                <div key={evt.id} className="relative">
                  <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-stone-900 border-2 border-white" />
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">{evt.type}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {evt.actor}
                      </span>
                      <span className="text-muted-foreground text-[11px]">
                        {format(new Date(evt.createdAt), "MMM d, yyyy 'at' hh:mm:ss a")}
                      </span>
                    </div>
                    {evt.data && typeof evt.data === "object" && (
                      <pre className="mt-1 p-2 rounded bg-muted/60 text-[11px] font-mono overflow-x-auto text-muted-foreground max-h-28">
                        {JSON.stringify(evt.data, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Fulfillment, Customer, Resend Emails) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer & Destination Card */}
          <div className="bg-card rounded-lg border border-border p-5 shadow-xs text-xs space-y-4">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              Shipping Destination
            </h3>
            <div className="space-y-1 text-muted-foreground">
              <p className="font-semibold text-foreground text-sm">
                {shippingAddr?.name || `${order.user?.firstName} ${order.user?.lastName || ""}`}
              </p>
              <p>{shippingAddr?.street || order.shippingAddress}</p>
              <p>
                {[shippingAddr?.city, shippingAddr?.state, shippingAddr?.zipCode].filter(Boolean).join(", ")}
              </p>
              <p className="font-medium text-foreground">{shippingAddr?.country || "India"}</p>
              <p className="pt-1 flex items-center gap-1.5 text-stone-600">
                <Phone className="w-3.5 h-3.5" />
                {shippingAddr?.phone || order.phone || order.user?.phone || "—"}
              </p>
              <p className="flex items-center gap-1.5 text-stone-600">
                <Mail className="w-3.5 h-3.5" />
                {order.email || order.user?.email || "—"}
              </p>
            </div>

            {billingAddr && (
              <div className="pt-3 border-t border-border">
                <h4 className="font-semibold text-foreground mb-1">Billing Entity</h4>
                <p className="text-muted-foreground">
                  {billingAddr.name} • {billingAddr.street}, {billingAddr.city} ({billingAddr.country})
                </p>
              </div>
            )}
          </div>

          {/* Fulfillment & Tracking Card */}
          <div className="bg-card rounded-lg border border-border p-5 shadow-xs space-y-3">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
              <Truck className="w-4 h-4 text-muted-foreground" />
              Fulfillment & Dispatch
            </h3>

            <div>
              <Label className="text-xs text-muted-foreground">Courier Carrier</Label>
              <select
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="w-full mt-1 h-9 px-3 text-xs rounded border border-border bg-background"
              >
                <option value="DHL Express">DHL Express (Global Air Cargo)</option>
                <option value="FedEx International">FedEx International Priority</option>
                <option value="BlueDart Air">BlueDart Air (Domestic Premium)</option>
                <option value="Delhivery Surface">Delhivery Express</option>
                <option value="Atelier White-Glove Concierge">Atelier White-Glove Delivery</option>
              </select>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">AWB / Tracking Number</Label>
              <Input
                placeholder="e.g. 8492049102"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="mt-1 h-9 text-xs font-mono"
              />
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Tracking URL (Optional)</Label>
              <Input
                placeholder="https://www.dhl.com/track?awb=..."
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                className="mt-1 h-9 text-xs"
              />
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Estimated Delivery Date</Label>
              <Input
                type="date"
                value={estimatedDelivery}
                onChange={(e) => setEstimatedDelivery(e.target.value)}
                className="mt-1 h-9 text-xs"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-muted-foreground pt-1">
              <input
                type="checkbox"
                checked={notifyCustomerOnTracking}
                onChange={(e) => setNotifyCustomerOnTracking(e.target.checked)}
                className="rounded border-border text-foreground"
              />
              <span>Send tracking notification email to customer</span>
            </label>

            <Button
              onClick={handleUpdateTracking}
              disabled={isUpdatingTracking}
              className="w-full h-9 text-xs mt-2"
            >
              {isUpdatingTracking ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Save className="w-3.5 h-3.5 mr-1.5" />}
              Save Tracking & Dispatch
            </Button>
          </div>

          {/* Resend Customer Notifications */}
          <div className="bg-card rounded-lg border border-border p-5 shadow-xs space-y-2">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-2 mb-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              Resend Customer Emails
            </h3>

            <Button
              variant="outline"
              size="sm"
              disabled={isResendingEmail !== null}
              onClick={() => handleResendEmail("confirmation")}
              className="w-full justify-start text-xs h-8"
            >
              <Send className="w-3 h-3 mr-2" />
              Resend Order Confirmation
            </Button>

            {order.paymentProvider === "wire" && (
              <Button
                variant="outline"
                size="sm"
                disabled={isResendingEmail !== null}
                onClick={() => handleResendEmail("wire")}
                className="w-full justify-start text-xs h-8"
              >
                <Building2 className="w-3 h-3 mr-2" />
                Resend Wire Instructions
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              disabled={isResendingEmail !== null}
              onClick={() => handleResendEmail("payment")}
              className="w-full justify-start text-xs h-8"
            >
              <CheckCircle2 className="w-3 h-3 mr-2" />
              Resend Payment Receipt
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={isResendingEmail !== null}
              onClick={() => handleResendEmail("shipped")}
              className="w-full justify-start text-xs h-8"
            >
              <Truck className="w-3 h-3 mr-2" />
              Resend Shipment Tracking Email
            </Button>
          </div>
        </div>
      </div>

      {/* 1. REFUND DIALOG */}
      <Dialog open={isRefundModalOpen} onOpenChange={setIsRefundModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Process Refund — Order #{order.orderNumber}</DialogTitle>
            <DialogDescription>
              Execute full or partial refund. Calls payment gateway APIs (Stripe / Razorpay) and returns funds to customer.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <Label className="text-xs">Refund Amount ({order.currency})</Label>
              <Input
                type="number"
                min="1"
                max={order.totalAmount}
                step="0.01"
                value={refundAmount}
                onChange={(e) => setRefundAmount(parseFloat(e.target.value) || 0)}
                className="mt-1"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Order Total: {formatMoney(order.totalAmount, order.currency)}
              </p>
            </div>

            <div>
              <Label className="text-xs">Refund Reason</Label>
              <Input
                placeholder="e.g. Customer requested bespoke size alteration cancellation"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="mt-1"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={restoreStockOnRefund}
                onChange={(e) => setRestoreStockOnRefund(e.target.checked)}
                className="rounded border-border text-foreground"
              />
              <span>Restore reserved rug items back to inventory stock</span>
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsRefundModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={isRefunding}
              onClick={handleProcessRefund}
              className="bg-purple-700 hover:bg-purple-800 text-white"
            >
              {isRefunding ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
              Confirm & Authorize Refund
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2. MARK WIRE PAID DIALOG */}
      <Dialog open={isWireModalOpen} onOpenChange={setIsWireModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Verify Bank Wire Transfer</DialogTitle>
            <DialogDescription>
              Confirm receipt of funds in the atelier HDFC institutional account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <Label className="text-xs">Bank UTR / Transaction Reference Number</Label>
              <Input
                placeholder="e.g. HDFCR52026102600189"
                value={wireRefNumber}
                onChange={(e) => setWireRefNumber(e.target.value)}
                className="mt-1 font-mono uppercase"
              />
            </div>

            <div>
              <Label className="text-xs">Notes / Narration (Optional)</Label>
              <Input
                placeholder="e.g. Cleared via RTGS from Patron bank account"
                value={wireNotes}
                onChange={(e) => setWireNotes(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsWireModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={isVerifyingWire}
              onClick={handleVerifyWire}
              className="bg-emerald-700 hover:bg-emerald-800 text-white"
            >
              {isVerifyingWire ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
              Confirm Payment & Notify Customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 3. CANCEL ORDER DIALOG */}
      <Dialog open={isCancelModalOpen} onOpenChange={setIsCancelModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancel Order #{order.orderNumber}</DialogTitle>
            <DialogDescription>
              Mark order as cancelled and release inventory reservations.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <Label className="text-xs">Cancellation Reason</Label>
              <Input
                placeholder="e.g. Buyer request / payment window expired"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="mt-1"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={restoreStockOnCancel}
                onChange={(e) => setRestoreStockOnCancel(e.target.checked)}
                className="rounded border-border text-foreground"
              />
              <span>Restore reserved rug items back to inventory stock</span>
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
              Back
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={isCancelling}
              onClick={handleCancelOrder}
            >
              {isCancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
              Confirm Cancellation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
