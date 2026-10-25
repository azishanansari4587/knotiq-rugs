"use client";

import React, { useState, useTransition } from "react";
import {
  updateTradeAccountProfile,
  createTradeAddress,
  deleteTradeAddress,
  inviteTradeMember,
  updateTradeMemberStatus,
} from "@/actions/trade-portal";
import {
  exportTradeAccountData,
  requestTradeAccountDeletion,
} from "@/actions/trade-privacy";
import { acceptTradeAgreement } from "@/actions/trade-compliance";
import {
  setupTradeTwoFactor,
  enableTradeTwoFactor,
  disableTradeTwoFactor,
  revokeAllOtherTradeSessions,
} from "@/actions/trade-security";
import { tradeConfig } from "@/lib/tradeConfig";
import { INCOTERMS_REGISTRY } from "@/lib/incoterms";
import { OWNER_SUPPLIED_HS_CODES } from "@/lib/trade-customs";
import { MASTER_TRADE_AGREEMENT_CONTENT } from "@/lib/trade-compliance-text";
import {
  Building2,
  MapPin,
  Users,
  ShieldCheck,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Phone,
  Lock,
  Globe,
  Loader2,
  X,
  CreditCard,
  DownloadCloud,
  FileCheck,
  KeyRound,
  ShieldAlert,
  Laptop,
  RefreshCw,
  FileSpreadsheet,
  Copy,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface AccountClientProps {
  account: {
    id: string;
    companyName: string;
    tradingName: string | null;
    businessType: string;
    track: string;
    currency: string;
    taxId: string | null;
    taxIds?: any;
    website: string | null;
    country: string;
    city: string;
    discountPercent: number;
    creditLimit: number | null;
    paymentTermsText: string | null;
    billingAddress: any;
    agreementAcceptedAt: string | null;
    agreementVersionAccepted?: string | null;
  };
  addresses: Array<{
    id: string;
    label: string;
    recipientName: string;
    companyName: string | null;
    streetAddress: string;
    apartment: string | null;
    city: string;
    state: string | null;
    postalCode: string;
    country: string;
    phone: string;
    isDefault: boolean;
    deliveryNotes: string | null;
  }>;
  members: Array<{
    id: string;
    name: string;
    email: string;
    role: "OWNER" | "BUYER" | "FINANCE" | "VIEWER";
    status: string;
    title: string | null;
    phone: string | null;
    canApproveOrders: boolean;
    spendingLimit: number | null;
    createdAt: string;
  }>;
}

export function AccountClient({ account, addresses, members }: AccountClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "profile" | "addresses" | "team" | "preferences" | "compliance" | "privacy" | "security"
  >("profile");

  // Profile Form State
  const [companyName, setCompanyName] = useState(account.companyName);
  const [tradingName, setTradingName] = useState(account.tradingName || "");
  const [website, setWebsite] = useState(account.website || "");
  const [taxId, setTaxId] = useState(account.taxId || "");

  // Address Modal State
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [addressData, setAddressData] = useState({
    label: "Main Atelier / Warehouse",
    recipientName: "",
    companyName: account.companyName,
    streetAddress: "",
    apartment: "",
    city: account.city || "",
    state: "",
    postalCode: "",
    country: account.country || "",
    phone: "",
    isDefault: false,
    deliveryNotes: "",
  });

  // Team Invite Modal State
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteData, setInviteData] = useState<{
    name: string;
    email: string;
    role: "BUYER" | "FINANCE" | "VIEWER";
    title: string;
    phone: string;
    spendingLimit: number;
  }>({
    name: "",
    email: "",
    role: "BUYER",
    title: "Senior Procurement Specialist",
    phone: "",
    spendingLimit: 50000,
  });

  // Privacy & Compliance States
  const [isExportingData, setIsExportingData] = useState(false);
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState(false);
  const [deletionReason, setDeletionReason] = useState("");
  const [deletionConfirmText, setDeletionConfirmText] = useState("");
  const [isAgreementModalOpen, setIsAgreementModalOpen] = useState(false);

  // Security & 2FA States
  const [is2FaModalOpen, setIs2FaModalOpen] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState<string | null>(null);
  const [twoFactorUri, setTwoFactorUri] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [isRevokingSessions, setIsRevokingSessions] = useState(false);

  const [isPending, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      try {
        await updateTradeAccountProfile({
          companyName,
          tradingName,
          website,
          taxId,
        });
        setSuccessMsg("Company profile updated successfully.");
        router.refresh();
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to update profile.");
      }
    });
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressData.recipientName || !addressData.streetAddress || !addressData.city || !addressData.country) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await createTradeAddress(addressData);
        setIsAddressModalOpen(false);
        router.refresh();
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to add address.");
      }
    });
  };

  const handleDeleteAddress = (id: string) => {
    if (!confirm("Delete this delivery destination address?")) return;
    startTransition(async () => {
      try {
        await deleteTradeAddress(id);
        router.refresh();
      } catch (err: any) {
        alert(err.message || "Failed to delete address.");
      }
    });
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteData.name || !inviteData.email) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await inviteTradeMember({
          ...inviteData,
          spendingLimit: inviteData.spendingLimit > 0 ? inviteData.spendingLimit : undefined,
        });
        setIsInviteModalOpen(false);
        alert(`Invitation sent to ${inviteData.email}`);
        router.refresh();
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to invite member.");
      }
    });
  };

  const handleToggleMemberStatus = (memberId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "DISABLED" : "ACTIVE";
    startTransition(async () => {
      try {
        await updateTradeMemberStatus({ memberId, status: nextStatus });
        router.refresh();
      } catch (err: any) {
        alert(err.message || "Failed to update member status.");
      }
    });
  };
  const handleExportData = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsExportingData(true);
    try {
      const data = await exportTradeAccountData(account.id);
      const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonStr);
      downloadAnchor.setAttribute("download", `knotiq-trade-takeout-${account.id}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setSuccessMsg("GDPR/CCPA Data Takeout archive downloaded successfully.");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to export account data.");
    } finally {
      setIsExportingData(false);
    }
  };

  const handleDeletionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletionReason.trim()) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    startTransition(async () => {
      try {
        const res = await requestTradeAccountDeletion({
          reason: deletionReason,
          confirmationPhrase: deletionConfirmText,
        });
        if (res.success) {
          setIsDeletionModalOpen(false);
          setSuccessMsg(res.message);
        } else {
          setErrorMsg(res.message);
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to submit erasure request.");
      }
    });
  };

  const handleAcceptAgreement = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    startTransition(async () => {
      try {
        const res = await acceptTradeAgreement({ agreementVersion: tradeConfig.agreementVersion });
        if (res.success) {
          setSuccessMsg(`Master Trade Agreement ${res.version} accepted.`);
          setIsAgreementModalOpen(false);
          router.refresh();
        } else {
          setErrorMsg(res.message);
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to accept trade agreement.");
      }
    });
  };

  const handleSetup2Fa = async () => {
    setErrorMsg(null);
    try {
      const res = await setupTradeTwoFactor();
      if (res.success && res.secret) {
        setTwoFactorSecret(res.secret);
        setTwoFactorUri(res.otpauthUri || null);
        setIs2FaModalOpen(true);
      } else {
        setErrorMsg(res.message || "Could not generate 2FA key.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error starting 2FA setup.");
    }
  };

  const handleEnable2Fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorCode || twoFactorCode.length !== 6) return;
    setErrorMsg(null);
    startTransition(async () => {
      try {
        const res = await enableTradeTwoFactor(twoFactorCode);
        if (res.success) {
          setSuccessMsg(res.message);
          setIs2FaModalOpen(false);
          setTwoFactorCode("");
          router.refresh();
        } else {
          setErrorMsg(res.message);
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to activate 2FA.");
      }
    });
  };

  const handleRevokeSessions = async () => {
    if (!confirm("Are you sure you want to log out all other active browser sessions?")) return;
    setIsRevokingSessions(true);
    setErrorMsg(null);
    try {
      const res = await revokeAllOtherTradeSessions();
      if (res.success) {
        setSuccessMsg(res.message);
        router.refresh();
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to revoke sessions.");
    } finally {
      setIsRevokingSessions(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>B2B Entity Administration</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Account & Compliance Management
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
          Manage corporate credentials, international Incoterms, customs classifications, GDPR data takeout, and 2FA access control.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 dark:border-stone-800 gap-2 sm:gap-6 overflow-x-auto pb-1 text-xs font-semibold uppercase tracking-wider">
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "profile"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Company Profile
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("addresses")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "addresses"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Delivery Addresses ({addresses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("team")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "team"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Team & Permissions ({members.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("preferences")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "preferences"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Incoterms & FX
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("compliance")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "compliance"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Compliance & Customs
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("privacy")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "privacy"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Privacy & Takeout
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`pb-3 whitespace-nowrap transition-colors border-b-2 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
            activeTab === "security"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Security & 2FA
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: Profile */}
      {activeTab === "profile" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
          <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
            Corporate Profile & Legal Registration
          </h3>

          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Legal Registered Entity Name *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Trading Name / Brand Name
                </label>
                <input
                  type="text"
                  value={tradingName}
                  onChange={(e) => setTradingName(e.target.value)}
                  placeholder="e.g. Studio Luxe Design"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Tax Identification Number (VAT / GST / TRN / EIN)
                </label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="e.g. 100234567800003"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 font-mono"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Website / Portfolio URL
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors shadow-xs"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: Multiple Shipping Addresses */}
      {activeTab === "addresses" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              Saved Delivery Addresses ({addresses.length})
            </h3>
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider"
            >
              <Plus className="w-4 h-4" />
              <span>Add Destination</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900 dark:text-stone-100">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-stone-700 dark:text-stone-300 font-medium">
                    {addr.recipientName} {addr.companyName ? `(${addr.companyName})` : ""}
                  </p>
                  <p className="text-stone-500">
                    {addr.streetAddress} {addr.apartment || ""}
                  </p>
                  <p className="text-stone-500">
                    {addr.city}, {addr.state || ""} {addr.postalCode}, {addr.country}
                  </p>
                  <p className="text-stone-400 font-mono text-[11px] pt-1">
                    Phone: {addr.phone}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-stone-400 hover:text-rose-600 text-xs font-medium transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Team & Permissions */}
      {activeTab === "team" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Authorized Team Members ({members.length})
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Assign roles (OWNER, BUYER, FINANCE, VIEWER) to control ordering, quote approvals, and invoice management.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Invite Member</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 uppercase font-semibold text-[10px] tracking-wider">
                  <th className="py-2.5 px-2">Member</th>
                  <th className="py-2.5 px-2">Role</th>
                  <th className="py-2.5 px-2">Spending Limit</th>
                  <th className="py-2.5 px-2 text-center">Status</th>
                  <th className="py-2.5 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3.5 px-2">
                      <span className="font-semibold text-stone-900 dark:text-stone-100 block">
                        {m.name}
                      </span>
                      <span className="text-[11px] text-stone-400 block font-mono">
                        {m.email} &bull; {m.title || "Staff"}
                      </span>
                    </td>
                    <td className="py-3.5 px-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200">
                        {m.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 font-mono">
                      {m.spendingLimit ? `${account.currency} ${m.spendingLimit.toLocaleString()}` : "Unlimited / Owner"}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${m.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-right">
                      {m.role !== "OWNER" && (
                        <button
                          type="button"
                          onClick={() => handleToggleMemberStatus(m.id, m.status)}
                          className="text-xs text-amber-600 hover:underline font-medium"
                        >
                          {m.status === "ACTIVE" ? "Disable" : "Enable"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Incoterms & FX Currency */}
      {activeTab === "preferences" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
          <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              International Commercial Terms & FX Currency Policy
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Commercial invoicing parameters, non-silent indicative exchange rates, and Incoterms 2020 definitions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-stone-200 dark:border-stone-800 space-y-2">
              <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400 block tracking-wider">
                Official Account Currency
              </span>
              <span className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 block">
                {account.currency}
              </span>
              <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
                All catalog trade prices, binding quotations, and commercial invoices are issued exclusively in {account.currency}.
              </p>
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-[11px] text-amber-900 dark:text-amber-300">
                <strong>No Silent Conversion Policy:</strong> If prices are ever converted from base currencies, they are strictly labeled "indicative" with benchmark rates from the European Central Bank (ECB) and Reserve Bank of India (RBI).
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-stone-200 dark:border-stone-800 space-y-2">
              <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                Approved Trade Track
              </span>
              <span className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 block">
                {account.track} Partner
              </span>
              <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
                Tier discount of {account.discountPercent}% applied automatically across all standard product variants.
              </p>
              {account.creditLimit && (
                <span className="inline-block text-[11px] font-mono text-emerald-600 font-semibold">
                  Approved Credit Limit: {account.currency} {account.creditLimit.toLocaleString()}
                </span>
              )}
            </div>
          </div>

          {/* Incoterms Reference Grid */}
          <div className="space-y-3 pt-4 border-t border-stone-100 dark:border-stone-800">
            <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
              Supported Incoterms (Incoterms 2020)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {(["FOB", "CIF", "CFR", "DDP"] as const).map((incotermKey) => {
                const spec = INCOTERMS_REGISTRY[incotermKey];
                return (
                  <div key={spec.code} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100 text-sm">
                        {spec.code} — {spec.name}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                        Freight: {spec.freightCoveredBy}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 leading-snug">
                      {spec.shortDescription}
                    </p>
                    <div className="text-[11px] font-medium text-stone-800 dark:text-stone-200 pt-1">
                      <span className="text-amber-700 dark:text-amber-400 font-bold">Duties & Taxes: </span>
                      {spec.dutiesAndTaxesWording}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Compliance & Customs */}
      {activeTab === "compliance" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
          <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              Customs, HS Classification & Master Trade Agreement
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Legally certified Harmonized System (HS) codes, Country of Origin, and versioned commercial agreement status.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Agreement Version Status */}
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-stone-200 dark:border-stone-800 space-y-3">
              <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                Master Trade Agreement Status
              </span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-stone-900 dark:text-stone-100">
                  Version: {account.agreementVersionAccepted || tradeConfig.agreementVersion}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                  Accepted
                </span>
              </div>
              <p className="text-stone-500 text-[11px]">
                Acceptance logged with timestamp, cryptographic session signature, and authenticated IP address.
              </p>
              <button
                type="button"
                onClick={() => setIsAgreementModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Review / Re-Accept ({tradeConfig.agreementVersion})</span>
              </button>
            </div>

            {/* Customs & Origin */}
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-stone-200 dark:border-stone-800 space-y-3">
              <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                Country of Origin & Customs Details
              </span>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Country of Origin:</span>
                  <strong className="text-stone-900 dark:text-stone-100 font-medium">India (Bhadohi Atelier)</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Hand-Knotted Wool HS Code:</span>
                  <strong className="font-mono text-stone-900 dark:text-stone-100">{OWNER_SUPPLIED_HS_CODES.HAND_KNOTTED_WOOL.code}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Hand-Tufted / Flatweave HS Code:</span>
                  <strong className="font-mono text-stone-900 dark:text-stone-100">{OWNER_SUPPLIED_HS_CODES.HAND_TUFTED_WOOL.code}</strong>
                </div>
              </div>
              <p className="text-[10px] text-stone-400">
                Harmonized System Chapter 57 classification verified and supplied directly by the brand atelier.
              </p>
            </div>
          </div>

          {/* Tax Identifiers Summary */}
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 space-y-2 text-xs">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              Registered Tax Numbers (VAT / GST / EIN / Resale)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800/40">
                <span className="text-stone-400 block text-[9px] uppercase font-bold">Primary Tax ID</span>
                <span className="font-mono font-medium text-stone-900 dark:text-stone-100">{account.taxId || "Not Registered"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800/40">
                <span className="text-stone-400 block text-[9px] uppercase font-bold">EU VAT / VIES</span>
                <span className="font-mono font-medium text-stone-900 dark:text-stone-100">{account.taxIds?.vat || account.taxId || "—"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800/40">
                <span className="text-stone-400 block text-[9px] uppercase font-bold">US EIN</span>
                <span className="font-mono font-medium text-stone-900 dark:text-stone-100">{account.taxIds?.ein || "—"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800/40">
                <span className="text-stone-400 block text-[9px] uppercase font-bold">Resale Certificate</span>
                <span className="font-mono font-medium text-stone-900 dark:text-stone-100">{account.taxIds?.resaleCert || "—"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Privacy & Data Takeout */}
      {activeTab === "privacy" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
          <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              Privacy, GDPR / CCPA Data Takeout & Erasure
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Download complete digital archives of your commercial records or request account erasure.
            </p>
          </div>

          {/* Retention Note from tradeConfig */}
          <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-1.5 text-xs text-amber-950 dark:text-amber-200">
            <span className="font-bold uppercase tracking-wider text-[10px] text-amber-800 dark:text-amber-400 block">
              Official Data Retention Notice
            </span>
            <p className="leading-relaxed">
              {tradeConfig.dataRetentionNote}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Export Takeout */}
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center gap-2">
                <DownloadCloud className="w-5 h-5 text-stone-700 dark:text-stone-300" />
                <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Data Takeout (JSON Archive)
                </h4>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Download all corporate profile data, saved addresses, quotes, order histories, milestone tracking, and compliance logs in machine-readable JSON format.
              </p>
              <button
                type="button"
                onClick={handleExportData}
                disabled={isExportingData}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold uppercase tracking-wider text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              >
                {isExportingData ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Preparing Archive...</span>
                  </>
                ) : (
                  <>
                    <DownloadCloud className="w-3.5 h-3.5" />
                    <span>Download JSON Takeout</span>
                  </>
                )}
              </button>
            </div>

            {/* Account Erasure */}
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Request Account Erasure
                </h4>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Submit a formal erasure request. In accordance with statutory tax and commercial accounting regulations, transactional invoices are retained for audit compliance.
              </p>
              <button
                type="button"
                onClick={() => setIsDeletionModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold uppercase tracking-wider text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Submit Deletion Request</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: Security & 2FA */}
      {activeTab === "security" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
          <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              Security, Two-Factor Authentication & Session Access
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Configure hardware/app-based multi-factor authentication and view active device sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* 2FA Card */}
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-amber-600" />
                  <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                    Two-Factor Authentication (TOTP)
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                  Optional / Owner Protected
                </span>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Add an extra layer of protection using Google Authenticator, Microsoft Authenticator, or 1Password. Required for OWNER accounts if security enforcement is active.
              </p>
              <button
                type="button"
                onClick={handleSetup2Fa}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold uppercase tracking-wider text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Configure 2FA Authenticator</span>
              </button>
            </div>

            {/* Active Sessions Card */}
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Laptop className="w-5 h-5 text-stone-700 dark:text-stone-300" />
                  <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                    Active Login Sessions
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  1 Active
                </span>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Your trade session is signed using HMAC-SHA256 tokens with idle timeouts and rate limiting defenses against credential stuffing.
              </p>
              <button
                type="button"
                onClick={handleRevokeSessions}
                disabled={isRevokingSessions}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 font-semibold uppercase tracking-wider text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              >
                {isRevokingSessions ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>Revoke All Other Sessions</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Address */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Add Delivery Destination
              </h3>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                aria-label="Close address dialog"
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded-lg p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAddress} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Address Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressData.label}
                    onChange={(e) => setAddressData({ ...addressData, label: e.target.value })}
                    placeholder="e.g. Dubai Marina Showroom"
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Contact Recipient *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressData.recipientName}
                    onChange={(e) => setAddressData({ ...addressData, recipientName: e.target.value })}
                    placeholder="e.g. John Doe / Warehouse Manager"
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={addressData.streetAddress}
                  onChange={(e) => setAddressData({ ...addressData, streetAddress: e.target.value })}
                  placeholder="Street, Building, Unit Number"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={addressData.city}
                    onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={addressData.postalCode}
                    onChange={(e) => setAddressData({ ...addressData, postalCode: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">Country *</label>
                  <input
                    type="text"
                    required
                    value={addressData.country}
                    onChange={(e) => setAddressData({ ...addressData, country: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={addressData.phone}
                    onChange={(e) => setAddressData({ ...addressData, phone: e.target.value })}
                    placeholder="+971..."
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addressData.isDefault}
                      onChange={(e) => setAddressData({ ...addressData, isDefault: e.target.checked })}
                      className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                    />
                    <span className="font-medium">Set as primary default destination</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold uppercase tracking-wider"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Invite Member */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Invite Staff Member
              </h3>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                aria-label="Close invite dialog"
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded-lg p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={inviteData.name}
                  onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={inviteData.email}
                  onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                  placeholder="sarah@company.com"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Role & Permissions
                  </label>
                  <select
                    value={inviteData.role}
                    onChange={(e: any) => setInviteData({ ...inviteData, role: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  >
                    <option value="BUYER">BUYER (Place orders & RFQs)</option>
                    <option value="FINANCE">FINANCE (View invoices & payments)</option>
                    <option value="VIEWER">VIEWER (Read-only catalog & specs)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Monthly Limit ({account.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inviteData.spendingLimit}
                    onChange={(e) => setInviteData({ ...inviteData, spendingLimit: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold uppercase tracking-wider"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal: Master Trade Agreement */}
      {isAgreementModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="agreement-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800 shrink-0">
              <h3 id="agreement-modal-title" className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Master Trade Agreement ({tradeConfig.agreementVersion})
              </h3>
              <button
                type="button"
                onClick={() => setIsAgreementModalOpen(false)}
                aria-label="Close agreement dialog"
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded-lg p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 text-xs font-mono whitespace-pre-wrap leading-relaxed text-stone-700 dark:text-stone-300">
              {MASTER_TRADE_AGREEMENT_CONTENT}
            </div>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-200">
              <strong>Audit Notice:</strong> Re-accepting this agreement will record your authenticated corporate user identity, current IP address, and timestamp in the compliance ledger.
            </div>

            <div className="flex justify-end gap-2 pt-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsAgreementModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 font-semibold text-xs focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleAcceptAgreement}
                disabled={isPending}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold uppercase tracking-wider text-xs focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Accept & Re-Certify Terms</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Request Account Erasure */}
      {isDeletionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="deletion-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 id="deletion-modal-title" className="font-serif text-lg font-semibold text-rose-600">
                Request Account Erasure & Data Deletion
              </h3>
              <button
                type="button"
                onClick={() => setIsDeletionModalOpen(false)}
                aria-label="Close deletion dialog"
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none rounded-lg p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
              <strong>Statutory Accounting Notice:</strong> Personal profile and saved address data will be queued for permanent erasure. Under statutory international tax and commercial laws, past invoiced transactions must be preserved for audit retention ({tradeConfig.dataRetentionNote}).
            </div>

            <form onSubmit={handleDeletionSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Reason for Account Closure *
                </label>
                <textarea
                  required
                  rows={3}
                  value={deletionReason}
                  onChange={(e) => setDeletionReason(e.target.value)}
                  placeholder="Please state the commercial reason for account termination..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Type <span className="font-mono text-rose-600 font-black">DELETE</span> to confirm *
                </label>
                <input
                  type="text"
                  required
                  value={deletionConfirmText}
                  onChange={(e) => setDeletionConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 font-mono text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeletionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 font-semibold focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || deletionConfirmText !== "DELETE"}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Submit Erasure Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Two-Factor Authentication Setup */}
      {is2FaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="twofa-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 id="twofa-modal-title" className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Configure Two-Factor Authenticator
              </h3>
              <button
                type="button"
                onClick={() => setIs2FaModalOpen(false)}
                aria-label="Close 2FA dialog"
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded-lg p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                Add this account to your authenticator app (e.g. Google Authenticator, 1Password, Microsoft Authenticator) using the secret key below.
              </p>

              {twoFactorSecret && (
                <div className="p-3.5 rounded-xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                      Manual Setup Key (Base32)
                    </span>
                    <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tracking-wider">
                      {twoFactorSecret}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(twoFactorSecret);
                      alert("Secret key copied to clipboard!");
                    }}
                    aria-label="Copy 2FA secret key"
                    className="p-2 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form onSubmit={handleEnable2Fa} className="space-y-4">
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Enter 6-Digit Authenticator Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 font-mono text-center text-lg tracking-widest text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIs2FaModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 font-semibold focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:outline-none"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending || twoFactorCode.length !== 6}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                  >
                    {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Verify & Activate 2FA</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
