"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Search,
  Filter,
  ShieldCheck,
  MoreHorizontal,
  Mail,
  Send,
  Ban,
  RotateCcw,
  Trash2,
  Eye,
  Edit,
  ExternalLink,
  DollarSign,
  User,
  Users,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import {
  updateTradeAccountTerms,
  suspendTradeAccount,
  reactivateTradeAccount,
  revokeTradeAccount,
  resendTradeInvite,
  impersonateTradeAccount,
} from "@/actions/trade-admin";
import { toast } from "sonner";

export interface TradeAccountItem {
  id: string;
  companyName: string;
  businessType: string;
  status: string;
  tradeStatus: string;
  track: string;
  tierId?: string | null;
  tierName?: string | null;
  discountPercent: number;
  priceMultiplier: number;
  currency: string;
  paymentTermsText?: string | null;
  creditLimit?: number | null;
  moq?: string | null;
  assignedManager?: string | null;
  taxId?: string | null;
  country: string;
  city: string;
  website?: string | null;
  ownerEmail?: string | null;
  ownerName?: string | null;
  membersCount: number;
  hasPendingInvite: boolean;
  quotesCount: number;
  ordersCount: number;
  approvedAt?: string | null;
  createdAt: string;
}

interface TradeAccountsAdminClientProps {
  initialAccounts: TradeAccountItem[];
  tiers: Array<{ id: string; name: string; track: string; discountPercent: any }>;
}

export function TradeAccountsAdminClient({
  initialAccounts,
  tiers,
}: TradeAccountsAdminClientProps) {
  const [accounts, setAccounts] = useState<TradeAccountItem[]>(initialAccounts);
  const [searchQuery, setSearchQuery] = useState("");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Selected account for detail slide-over / modals
  const [selectedAccount, setSelectedAccount] = useState<TradeAccountItem | null>(null);

  // Edit terms modal
  const [isEditTermsOpen, setIsEditTermsOpen] = useState(false);
  const [editTierId, setEditTierId] = useState("");
  const [editTrack, setEditTrack] = useState<"WHOLESALE" | "RETAIL" | "DESIGNER">("WHOLESALE");
  const [editDiscount, setEditDiscount] = useState<number>(20);
  const [editCurrency, setEditCurrency] = useState("USD");
  const [editPaymentTerms, setEditPaymentTerms] = useState("Proforma / 100% Advance");
  const [editCreditLimit, setEditCreditLimit] = useState<number | "">("");
  const [editMoq, setEditMoq] = useState("");
  const [editManager, setEditManager] = useState("Bhadohi Master Atelier");
  const [editNotes, setEditNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Suspend / Revoke reason modal
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<"SUSPEND" | "REACTIVATE" | "REVOKE">("SUSPEND");
  const [actionReason, setActionReason] = useState("");

  const filteredAccounts = accounts.filter((acc) => {
    if (trackFilter !== "ALL" && acc.track !== trackFilter) return false;
    if (statusFilter !== "ALL" && acc.tradeStatus !== statusFilter) return false;
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      const matchCompany = acc.companyName.toLowerCase().includes(q);
      const matchEmail = (acc.ownerEmail || "").toLowerCase().includes(q);
      const matchCountry = acc.country.toLowerCase().includes(q);
      const matchTax = (acc.taxId || "").toLowerCase().includes(q);
      if (!matchCompany && !matchEmail && !matchCountry && !matchTax) return false;
    }
    return true;
  });

  const handleOpenEditTerms = (acc: TradeAccountItem) => {
    setSelectedAccount(acc);
    setEditTierId(acc.tierId || "");
    setEditTrack(acc.track as any);
    setEditDiscount(acc.discountPercent);
    setEditCurrency(acc.currency || "USD");
    setEditPaymentTerms(acc.paymentTermsText || "Proforma / 100% Advance");
    setEditCreditLimit(acc.creditLimit !== null && acc.creditLimit !== undefined ? acc.creditLimit : "");
    setEditMoq(acc.moq || "");
    setEditManager(acc.assignedManager || "Bhadohi Master Atelier");
    setEditNotes("");
    setIsEditTermsOpen(true);
  };

  const handleSaveTerms = async () => {
    if (!selectedAccount) return;
    setIsSubmitting(true);
    try {
      const res = await updateTradeAccountTerms(selectedAccount.id, {
        tierId: editTierId || undefined,
        track: editTrack,
        discountPercent: editDiscount,
        currency: editCurrency,
        paymentTermsText: editPaymentTerms,
        creditLimit: editCreditLimit !== "" ? Number(editCreditLimit) : null,
        moq: editMoq,
        assignedManager: editManager,
        notes: editNotes,
      });

      if (res.success) {
        toast.success(res.message);
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === selectedAccount.id
              ? {
                  ...a,
                  track: editTrack,
                  discountPercent: editDiscount,
                  currency: editCurrency,
                  paymentTermsText: editPaymentTerms,
                  creditLimit: editCreditLimit !== "" ? Number(editCreditLimit) : null,
                  moq: editMoq,
                  assignedManager: editManager,
                }
              : a
          )
        );
        setIsEditTermsOpen(false);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update commercial terms.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenAccountAction = (acc: TradeAccountItem, type: "SUSPEND" | "REACTIVATE" | "REVOKE") => {
    setSelectedAccount(acc);
    setActionType(type);
    setActionReason("");
    setIsActionModalOpen(true);
  };

  const handleConfirmAccountAction = async () => {
    if (!selectedAccount) return;
    setIsSubmitting(true);
    try {
      if (actionType === "SUSPEND") {
        const res = await suspendTradeAccount(selectedAccount.id, actionReason);
        if (res.success) {
          toast.success(res.message);
          setAccounts((prev) =>
            prev.map((a) => (a.id === selectedAccount.id ? { ...a, tradeStatus: "SUSPENDED" } : a))
          );
        } else {
          toast.error(res.message);
        }
      } else if (actionType === "REACTIVATE") {
        const res = await reactivateTradeAccount(selectedAccount.id);
        if (res.success) {
          toast.success(res.message);
          setAccounts((prev) =>
            prev.map((a) => (a.id === selectedAccount.id ? { ...a, tradeStatus: "APPROVED" } : a))
          );
        } else {
          toast.error(res.message);
        }
      } else if (actionType === "REVOKE") {
        const res = await revokeTradeAccount(selectedAccount.id, actionReason);
        if (res.success) {
          toast.success(res.message);
          setAccounts((prev) =>
            prev.map((a) => (a.id === selectedAccount.id ? { ...a, tradeStatus: "REJECTED" } : a))
          );
        } else {
          toast.error(res.message);
        }
      }
      setIsActionModalOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Action failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendInvite = async (acc: TradeAccountItem) => {
    if (!acc.ownerEmail) {
      toast.error("No registered email found for this account.");
      return;
    }
    const toastId = toast.loading("Generating fresh single-use invitation...");
    try {
      const res = await resendTradeInvite(acc.id, acc.ownerEmail);
      if (res.success) {
        toast.success(res.message, { id: toastId });
      } else {
        toast.error(res.message, { id: toastId });
      }
    } catch {
      toast.error("Failed to resend invitation.", { id: toastId });
    }
  };

  const handleImpersonate = async (acc: TradeAccountItem) => {
    try {
      const res = await impersonateTradeAccount(acc.id);
      if (res.success && res.viewUrl) {
        toast.success(res.message);
        window.open(res.viewUrl, "_blank");
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Could not launch simulated session.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="bg-white border border-stone-200 rounded-lg p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-400" />
          <Input
            type="text"
            placeholder="Search company, email, country, tax ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="text-xs border border-stone-200 rounded-md bg-white px-2.5 py-1.5 text-stone-700 h-9"
          >
            <option value="ALL">All Tracks</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="RETAIL">Retail Boutique</option>
            <option value="DESIGNER">Interior Designer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-stone-200 rounded-md bg-white px-2.5 py-1.5 text-stone-700 h-9"
          >
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Active (Approved)</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="REJECTED">Revoked</option>
          </select>
        </div>
      </div>

      {/* Accounts Table */}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase tracking-wider font-semibold text-[10px]">
              <tr>
                <th className="py-3 px-4">Company & Location</th>
                <th className="py-3 px-4">Track & Tier</th>
                <th className="py-3 px-4">Commercial Terms</th>
                <th className="py-3 px-4">Owner / Contact</th>
                <th className="py-3 px-4">Activity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400 italic">
                    No trade accounts found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-stone-900">{acc.companyName}</div>
                      <div className="text-[11px] text-stone-500">
                        {acc.city}, {acc.country}
                        {acc.taxId ? ` &bull; Tax: ${acc.taxId}` : ""}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                        {acc.track}
                      </span>
                      {acc.tierName && (
                        <div className="text-[11px] text-stone-500 mt-0.5">{acc.tierName}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <div className="font-semibold text-stone-900">
                        {acc.discountPercent.toFixed(1)}% ({acc.currency})
                      </div>
                      <div className="text-[10px] text-stone-500 font-sans">
                        {acc.paymentTermsText || "Proforma"}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-stone-800 truncate max-w-[160px]">{acc.ownerName || "Primary Owner"}</div>
                      <div className="text-[10px] text-stone-400 truncate max-w-[160px]">{acc.ownerEmail}</div>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-stone-600">
                      <div>{acc.quotesCount} Quote(s)</div>
                      <div className="text-[10px] text-stone-400">{acc.ordersCount} Order(s)</div>
                    </td>
                    <td className="py-3 px-4">
                      {acc.tradeStatus === "APPROVED" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Active</span>
                        </span>
                      )}
                      {acc.tradeStatus === "SUSPENDED" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-50 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Suspended</span>
                        </span>
                      )}
                      {acc.tradeStatus === "REJECTED" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-rose-50 text-rose-800 border border-rose-200">
                          <XCircle className="w-3 h-3 text-rose-600" />
                          <span>Revoked</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="w-4 h-4 text-stone-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 text-xs">
                          <DropdownMenuLabel className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                            Account Actions
                          </DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleOpenEditTerms(acc)}>
                            <Edit className="w-3.5 h-3.5 mr-2 text-stone-500" />
                            <span>Edit Terms & Tier</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleResendInvite(acc)}>
                            <Send className="w-3.5 h-3.5 mr-2 text-blue-600" />
                            <span>Resend Onboarding Invite</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleImpersonate(acc)}>
                            <Eye className="w-3.5 h-3.5 mr-2 text-amber-600" />
                            <span>View Portal (Buyer View)</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {acc.tradeStatus === "APPROVED" ? (
                            <DropdownMenuItem
                              onClick={() => handleOpenAccountAction(acc, "SUSPEND")}
                              className="text-amber-700"
                            >
                              <Ban className="w-3.5 h-3.5 mr-2" />
                              <span>Suspend Account</span>
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() => handleOpenAccountAction(acc, "REACTIVATE")}
                              className="text-emerald-700"
                            >
                              <RotateCcw className="w-3.5 h-3.5 mr-2" />
                              <span>Reactivate Account</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleOpenAccountAction(acc, "REVOKE")}
                            className="text-rose-700"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            <span>Revoke Access</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Terms Dialog */}
      <Dialog open={isEditTermsOpen} onOpenChange={setIsEditTermsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              Edit Commercial Terms: {selectedAccount?.companyName}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Adjust wholesale discount tier, currency, credit limit, and payment terms. All changes are audited.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Partner Track</Label>
                <select
                  value={editTrack}
                  onChange={(e) => setEditTrack(e.target.value as any)}
                  className="w-full border border-stone-200 rounded-md p-2 text-xs bg-white"
                >
                  <option value="WHOLESALE">Wholesale</option>
                  <option value="RETAIL">Retail Boutique</option>
                  <option value="DESIGNER">Interior Designer</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Assigned Tier</Label>
                <select
                  value={editTierId}
                  onChange={(e) => {
                    setEditTierId(e.target.value);
                    const matched = tiers.find((t) => t.id === e.target.value);
                    if (matched) setEditDiscount(Number(matched.discountPercent));
                  }}
                  className="w-full border border-stone-200 rounded-md p-2 text-xs bg-white"
                >
                  <option value="">Custom Tier</option>
                  {tiers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({Number(t.discountPercent)}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Discount Percentage (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={editDiscount}
                  onChange={(e) => setEditDiscount(parseFloat(e.target.value) || 0)}
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Settlement Currency</Label>
                <select
                  value={editCurrency}
                  onChange={(e) => setEditCurrency(e.target.value)}
                  className="w-full border border-stone-200 rounded-md p-2 text-xs bg-white"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AED">AED (AED)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Payment Terms</Label>
                <Input
                  type="text"
                  placeholder="e.g. Proforma, Net 30, 50% Deposit"
                  value={editPaymentTerms}
                  onChange={(e) => setEditPaymentTerms(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Credit Limit (0 or blank for None)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 50000"
                  value={editCreditLimit}
                  onChange={(e) => setEditCreditLimit(e.target.value ? parseFloat(e.target.value) : "")}
                  className="text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Minimum Order (MOQ)</Label>
                <Input
                  type="text"
                  placeholder="e.g. 1 Custom Rug, $5,000"
                  value={editMoq}
                  onChange={(e) => setEditMoq(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Dedicated Account Concierge</Label>
                <Input
                  type="text"
                  placeholder="Concierge Name"
                  value={editManager}
                  onChange={(e) => setEditManager(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Internal Audit Notes</Label>
              <Textarea
                rows={2}
                placeholder="Rationale for adjustment..."
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsEditTermsOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveTerms} disabled={isSubmitting} className="bg-stone-900 text-white">
              {isSubmitting ? "Saving..." : "Save Updated Terms"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspend / Reactivate / Revoke Confirmation Dialog */}
      <Dialog open={isActionModalOpen} onOpenChange={setIsActionModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              {actionType === "SUSPEND"
                ? `Suspend Account: ${selectedAccount?.companyName}`
                : actionType === "REACTIVATE"
                ? `Reactivate Account: ${selectedAccount?.companyName}`
                : `Revoke Account: ${selectedAccount?.companyName}`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {actionType === "SUSPEND"
                ? "Suspension halts portal privileges and prevents placing new RFQs or orders immediately."
                : actionType === "REACTIVATE"
                ? "Reactivating will restore wholesale access and portal privileges."
                : "Revoking access permanently closes the trade partnership and disables all member credentials."}
            </DialogDescription>
          </DialogHeader>

          {actionType !== "REACTIVATE" && (
            <div className="space-y-1.5 py-2">
              <Label className="text-xs font-medium">Reason for {actionType.toLowerCase()} (Sent to partner)</Label>
              <Textarea
                rows={3}
                placeholder="Explain reason..."
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                className="text-xs"
                required
              />
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsActionModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmAccountAction}
              disabled={isSubmitting || (actionType !== "REACTIVATE" && !actionReason.trim())}
              className={
                actionType === "REVOKE"
                  ? "bg-rose-700 hover:bg-rose-800 text-white"
                  : actionType === "SUSPEND"
                  ? "bg-amber-700 hover:bg-amber-800 text-white"
                  : "bg-emerald-700 hover:bg-emerald-800 text-white"
              }
            >
              {isSubmitting ? "Processing..." : `Confirm ${actionType}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
