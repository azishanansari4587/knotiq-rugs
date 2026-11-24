"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Loader2,
  X,
  Building,
  Inbox,
  Search,
  Filter,
  AlertCircle,
  FileText,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Send,
  UserCheck,
  Check,
  Sparkles,
  Download,
  AlertTriangle,
  MessageSquare,
  Ban,
} from "lucide-react";
import {
  approveTradeApplication,
  rejectTradeApplication,
  requestTradeApplicationInfo,
  waitlistTradeApplication,
  updateTradeReviewerChecklist,
  bulkAssignReviewer,
  ApproveTermsInput,
  ReviewerChecklist,
} from "@/actions/trade-admin";
import { toast } from "sonner";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface TradeAppDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  status: string;
  uploadedAt: string;
}

export interface TradeAppAdminItem {
  id: string;
  applicationNumber: string;
  track: string;
  status: string;
  appStatus: string;
  companyName: string;
  tradingName?: string | null;
  businessType: string;
  registrationNumber?: string | null;
  website?: string | null;
  instagram?: string | null;
  portfolioUrl?: string | null;
  country: string;
  city: string;
  streetAddress?: string | null;
  postalCode?: string | null;
  yearsInBusiness?: string | null;
  taxId?: string | null;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  categoriesOfInterest: string[];
  estimatedVolume: string;
  preferredStyles?: string[];
  customNeeds: boolean;
  targetMarkets?: string | null;
  hearAboutUs?: string | null;
  notes?: string | null;
  internalNotes?: string | null;
  adminNotes?: string | null;
  checklist?: ReviewerChecklist | null;
  assignedReviewerId?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  documents: TradeAppDocument[];
}

interface TradeApplicationsAdminClientProps {
  initialApplications: TradeAppAdminItem[];
  tiers: Array<{ id: string; name: string; track: string; discountPercent: any }>;
}

export function TradeApplicationsAdminClient({
  initialApplications,
  tiers,
}: TradeApplicationsAdminClientProps) {
  const [applications, setApplications] = useState<TradeAppAdminItem[]>(initialApplications);
  const [searchQuery, setSearchQuery] = useState("");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkReviewer, setBulkReviewer] = useState("");

  // Slide-over / Modal for application details
  const [selectedApp, setSelectedApp] = useState<TradeAppAdminItem | null>(null);

  // Reviewer Checklist state
  const [checklist, setChecklist] = useState<ReviewerChecklist>({
    businessVerified: false,
    websiteChecked: false,
    taxIdChecked: false,
    countryAllowed: true,
    notes: "",
  });
  const [internalNotes, setInternalNotes] = useState("");

  // Approve dialog state
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [approveTierId, setApproveTierId] = useState("");
  const [approveTrack, setApproveTrack] = useState<"WHOLESALE" | "RETAIL" | "DESIGNER">("WHOLESALE");
  const [approveDiscount, setApproveDiscount] = useState<number>(20);
  const [approveCurrency, setApproveCurrency] = useState("USD");
  const [approvePaymentTerms, setApprovePaymentTerms] = useState("Proforma / 100% Advance");
  const [approveCreditLimit, setApproveCreditLimit] = useState<number | "">("");
  const [approveMoq, setApproveMoq] = useState("1 Custom Rug");
  const [approveManager, setApproveManager] = useState("Bhadohi Master Atelier");
  const [approveWelcomeNote, setApproveWelcomeNote] = useState("");
  const [approveInternalNotes, setApproveInternalNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Request More Info dialog
  const [isRequestInfoOpen, setIsRequestInfoOpen] = useState(false);
  const [infoRequestMessage, setInfoRequestMessage] = useState("");

  // Rejection dialog
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Open detail view
  const handleOpenDetail = (app: TradeAppAdminItem) => {
    setSelectedApp(app);
    setChecklist({
      businessVerified: app.checklist?.businessVerified ?? false,
      websiteChecked: app.checklist?.websiteChecked ?? false,
      taxIdChecked: app.checklist?.taxIdChecked ?? false,
      countryAllowed: app.checklist?.countryAllowed ?? true,
      notes: app.checklist?.notes || "",
    });
    setInternalNotes(app.internalNotes || "");
  };

  // Open approve terms dialog
  const handleOpenApprove = (app: TradeAppAdminItem) => {
    setSelectedApp(app);
    setApproveTrack(
      app.track === "RETAIL" ? "RETAIL" : app.track === "DESIGNER" ? "DESIGNER" : "WHOLESALE"
    );
    const defaultTier = tiers.find((t) => t.track === app.track) || tiers[0];
    setApproveTierId(defaultTier?.id || "");
    setApproveDiscount(defaultTier ? Number(defaultTier.discountPercent) : app.track === "WHOLESALE" ? 25 : 20);
    setApproveCurrency("USD");
    setApprovePaymentTerms("Proforma / 100% Advance");
    setApproveCreditLimit("");
    setApproveMoq(app.track === "WHOLESALE" ? "5 Rugs" : "1 Custom Rug");
    setApproveManager("Bhadohi Master Atelier");
    setApproveWelcomeNote("Welcome to the Knotiq Rugs Haute Loom Atelier trade partnership program.");
    setApproveInternalNotes(app.adminNotes || "");
    setIsApproveOpen(true);
  };

  // Execute approval
  const handleConfirmApprove = async () => {
    if (!selectedApp) return;
    setIsProcessing(true);
    try {
      const res = await approveTradeApplication(selectedApp.id, {
        tierId: approveTierId || undefined,
        track: approveTrack,
        discountPercent: approveDiscount,
        currency: approveCurrency,
        paymentTermsText: approvePaymentTerms,
        creditLimit: approveCreditLimit !== "" ? Number(approveCreditLimit) : null,
        moq: approveMoq,
        assignedManager: approveManager,
        welcomeNote: approveWelcomeNote,
        notes: approveInternalNotes,
      });

      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) => (a.id === selectedApp.id ? { ...a, status: "APPROVED", appStatus: "APPROVED" } : a))
        );
        setIsApproveOpen(false);
        setSelectedApp(null);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to approve application.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Request Info
  const handleConfirmRequestInfo = async () => {
    if (!selectedApp || !infoRequestMessage.trim()) {
      toast.error("Please enter a message explaining what info is needed.");
      return;
    }
    setIsProcessing(true);
    try {
      const res = await requestTradeApplicationInfo(selectedApp.id, infoRequestMessage);
      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) =>
            a.id === selectedApp.id
              ? { ...a, appStatus: "INFO_REQUESTED", adminNotes: infoRequestMessage }
              : a
          )
        );
        setIsRequestInfoOpen(false);
        setInfoRequestMessage("");
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to send request.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Waitlist
  const handleWaitlist = async (app: TradeAppAdminItem) => {
    setIsProcessing(true);
    try {
      const res = await waitlistTradeApplication(app.id, "Waitlisted by review committee.");
      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) => (a.id === app.id ? { ...a, appStatus: "WAITLISTED" } : a))
        );
        if (selectedApp?.id === app.id) {
          setSelectedApp((prev) => (prev ? { ...prev, appStatus: "WAITLISTED" } : null));
        }
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Could not waitlist application.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Reject
  const handleConfirmReject = async () => {
    if (!selectedApp || !rejectionReason.trim()) {
      toast.error("Please specify a reason for rejection.");
      return;
    }
    setIsProcessing(true);
    try {
      const res = await rejectTradeApplication(selectedApp.id, rejectionReason);
      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) =>
            a.id === selectedApp.id
              ? { ...a, status: "REJECTED", appStatus: "REJECTED", adminNotes: rejectionReason }
              : a
          )
        );
        setIsRejectOpen(false);
        setSelectedApp(null);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err?.message || "Rejection failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Save checklist
  const handleSaveChecklist = async () => {
    if (!selectedApp) return;
    try {
      const res = await updateTradeReviewerChecklist(selectedApp.id, checklist, internalNotes);
      if (res.success) {
        toast.success("Checklist and internal notes updated.");
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Failed to save checklist.");
    }
  };

  // Bulk assign reviewer
  const handleBulkAssign = async () => {
    if (selectedIds.length === 0 || !bulkReviewer.trim()) return;
    try {
      const res = await bulkAssignReviewer(selectedIds, bulkReviewer);
      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) => (selectedIds.includes(a.id) ? { ...a, assignedReviewerId: bulkReviewer } : a))
        );
        setSelectedIds([]);
        setBulkReviewer("");
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Bulk assign failed.");
    }
  };

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    if (trackFilter !== "ALL" && app.track !== trackFilter) return false;
    if (statusFilter !== "ALL") {
      if (statusFilter === "PENDING" && app.status !== "PENDING") return false;
      if (statusFilter === "INFO_REQUESTED" && app.appStatus !== "INFO_REQUESTED") return false;
      if (statusFilter === "WAITLISTED" && app.appStatus !== "WAITLISTED") return false;
      if (statusFilter === "APPROVED" && app.status !== "APPROVED") return false;
      if (statusFilter === "REJECTED" && app.status !== "REJECTED") return false;
    }
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      const matchCompany = app.companyName.toLowerCase().includes(q);
      const matchEmail = app.contactEmail.toLowerCase().includes(q);
      const matchContact = app.contactName.toLowerCase().includes(q);
      const matchRef = app.applicationNumber.toLowerCase().includes(q);
      const matchTax = (app.taxId || "").toLowerCase().includes(q);
      if (!matchCompany && !matchEmail && !matchContact && !matchRef && !matchTax) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Filter and Search Bar */}
      <div className="bg-white border border-stone-200 rounded-lg p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-400" />
          <Input
            type="text"
            placeholder="Search reference, company, contact, tax ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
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
            <option value="PENDING">Pending Review</option>
            <option value="INFO_REQUESTED">Info Requested</option>
            <option value="WAITLISTED">Waitlisted</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Bulk Action Bar (when items selected) */}
      {selectedIds.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <span className="font-bold">{selectedIds.length} application(s) selected</span>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="text"
              placeholder="Reviewer Name"
              value={bulkReviewer}
              onChange={(e) => setBulkReviewer(e.target.value)}
              className="h-8 text-xs bg-white w-44"
            />
            <Button size="sm" onClick={handleBulkAssign} className="h-8 text-xs bg-stone-900 text-white">
              Assign Reviewer
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds([])}
              className="h-8 text-xs text-stone-600"
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Applications Queue Table */}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase tracking-wider font-semibold text-[10px]">
              <tr>
                <th className="py-3 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === filteredApps.length}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(filteredApps.map((a) => a.id));
                      else setSelectedIds([]);
                    }}
                    className="rounded border-stone-300"
                  />
                </th>
                <th className="py-3 px-3">Reference & Date</th>
                <th className="py-3 px-3">Company & Track</th>
                <th className="py-3 px-3">Contact & Email</th>
                <th className="py-3 px-3">Docs</th>
                <th className="py-3 px-3">SLA / Age</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-400 italic">
                    No applications match the specified criteria.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => {
                  const createdDate = new Date(app.createdAt);
                  const ageHours = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60 * 60));
                  const isSlaBreached = ageHours > 48 && app.status === "PENDING";
                  const isSelected = selectedIds.includes(app.id);

                  return (
                    <tr
                      key={app.id}
                      className={`hover:bg-stone-50/70 transition-colors ${isSelected ? "bg-amber-50/40" : ""}`}
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedIds((prev) => [...prev, app.id]);
                            else setSelectedIds((prev) => prev.filter((id) => id !== app.id));
                          }}
                          className="rounded border-stone-300"
                        />
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <div className="font-bold text-stone-900">{app.applicationNumber}</div>
                        <div className="text-[10px] text-stone-400 font-sans">
                          {createdDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-stone-900">{app.companyName}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase bg-amber-50 text-amber-800 border border-amber-200">
                            {app.track}
                          </span>
                          <span className="text-[10px] text-stone-500 truncate max-w-[120px]">
                            {app.city}, {app.country}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-stone-800">{app.contactName}</div>
                        <div className="text-[10px] text-stone-400 truncate max-w-[160px]">{app.contactEmail}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 text-[11px] text-stone-600">
                          <FileText className="w-3.5 h-3.5 text-stone-400" />
                          <span>{app.documents.length} file(s)</span>
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {isSlaBreached ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
                            <Clock className="w-3 h-3" />
                            <span>{ageHours}h (SLA Warn)</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-stone-500 font-mono">{ageHours}h ago</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {app.appStatus === "INFO_REQUESTED" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            <AlertCircle className="w-3 h-3 text-amber-600" />
                            <span>Info Requested</span>
                          </span>
                        ) : app.appStatus === "WAITLISTED" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                            <Clock className="w-3 h-3 text-blue-600" />
                            <span>Waitlisted</span>
                          </span>
                        ) : app.status === "APPROVED" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Approved</span>
                          </span>
                        ) : app.status === "REJECTED" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-300">
                            <span>Rejected</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDetail(app)}
                            className="h-8 px-2 text-xs gap-1"
                          >
                            <Eye className="w-3.5 h-3.5 text-stone-500" />
                            <span>Review</span>
                          </Button>
                          {app.status === "PENDING" && (
                            <Button
                              size="sm"
                              onClick={() => handleOpenApprove(app)}
                              className="h-8 px-2.5 text-xs bg-stone-900 text-white gap-1 hover:bg-stone-800"
                            >
                              <Sparkles className="w-3 h-3 text-amber-300" />
                              <span>Approve</span>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review & Detail Modal */}
      {selectedApp && (
        <Dialog open={!!selectedApp && !isApproveOpen && !isRequestInfoOpen && !isRejectOpen} onOpenChange={(open) => !open && setSelectedApp(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <DialogTitle className="font-serif text-xl text-stone-900">
                    Application #{selectedApp.applicationNumber}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-stone-500">
                    Submitted on {new Date(selectedApp.createdAt).toLocaleString()} &bull; Track: {selectedApp.track}
                  </DialogDescription>
                </div>
                <span className="px-2.5 py-1 rounded text-[10px] font-semibold uppercase bg-amber-50 text-amber-800 border border-amber-200">
                  {selectedApp.status}
                </span>
              </div>
            </DialogHeader>

            <div className="space-y-6 py-2 text-xs">
              {/* Business Overview Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 bg-stone-50 rounded-lg border border-stone-200">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Company Name</span>
                  <span className="font-semibold text-stone-900">{selectedApp.companyName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Business Type</span>
                  <span className="text-stone-800">{selectedApp.businessType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Tax / VAT ID</span>
                  <span className="font-mono text-stone-800">{selectedApp.taxId || "Not Provided"}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Location</span>
                  <span className="text-stone-800">{selectedApp.city}, {selectedApp.country}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Contact Person</span>
                  <span className="text-stone-800">{selectedApp.contactName} ({selectedApp.contactRole})</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Contact Email</span>
                  <a href={`mailto:${selectedApp.contactEmail}`} className="text-blue-600 hover:underline">
                    {selectedApp.contactEmail}
                  </a>
                </div>
              </div>

              {/* Web / Social Presence */}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {selectedApp.website && (
                  <a
                    href={selectedApp.website.startsWith("http") ? selectedApp.website : `https://${selectedApp.website}`}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                    <span>Website: {selectedApp.website}</span>
                  </a>
                )}
                {selectedApp.instagram && (
                  <a
                    href={selectedApp.instagram.startsWith("http") ? selectedApp.instagram : `https://instagram.com/${selectedApp.instagram.replace(/^@/, "")}`}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                    <span>Instagram: {selectedApp.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@")}</span>
                  </a>
                )}
                {selectedApp.portfolioUrl && (
                  <a
                    href={selectedApp.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-stone-500" />
                    <span>Portfolio</span>
                  </a>
                )}
              </div>

              {/* Verification Documents List */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Verification Documents ({selectedApp.documents.length})
                </h4>
                {selectedApp.documents.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">No verification documents attached.</p>
                ) : (
                  <div className="divide-y divide-stone-100 border border-stone-200 rounded-md overflow-hidden bg-white">
                    {selectedApp.documents.map((doc) => (
                      <div key={doc.id} className="p-3 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-stone-400 shrink-0" />
                          <div className="truncate">
                            <span className="font-semibold text-stone-800">{doc.fileName}</span>
                            <span className="text-[10px] text-stone-400 block">
                              {doc.documentType.replace(/_/g, " ")} &bull; {(doc.fileSize / 1024).toFixed(0)} KB
                            </span>
                          </div>
                        </div>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium inline-flex items-center gap-1 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>View Doc</span>
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reviewer Checklist & Internal Notes */}
              <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    Reviewer Verification Checklist
                  </h4>
                  <Button size="sm" variant="outline" onClick={handleSaveChecklist} className="h-7 text-xs bg-white">
                    Save Checklist
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.businessVerified}
                      onChange={(e) => setChecklist({ ...checklist, businessVerified: e.target.checked })}
                      className="rounded border-stone-300 text-amber-800"
                    />
                    <span>Legal business existence verified</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.taxIdChecked}
                      onChange={(e) => setChecklist({ ...checklist, taxIdChecked: e.target.checked })}
                      className="rounded border-stone-300 text-amber-800"
                    />
                    <span>Tax ID / VAT / Resale certificate valid</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.websiteChecked}
                      onChange={(e) => setChecklist({ ...checklist, websiteChecked: e.target.checked })}
                      className="rounded border-stone-300 text-amber-800"
                    />
                    <span>Website & social portfolio confirmed</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.countryAllowed}
                      onChange={(e) => setChecklist({ ...checklist, countryAllowed: e.target.checked })}
                      className="rounded border-stone-300 text-amber-800"
                    />
                    <span>Country & destination compliant</span>
                  </label>
                </div>

                <div className="pt-2">
                  <Label className="text-[11px] font-semibold text-stone-700">Internal Committee Notes</Label>
                  <Textarea
                    rows={2}
                    placeholder="Private notes visible only to admins..."
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    className="bg-white text-xs mt-1"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-stone-100 pt-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRequestInfoOpen(true)}
                  className="text-amber-800 border-amber-300 hover:bg-amber-50 text-xs gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Request More Info</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWaitlist(selectedApp)}
                  className="text-stone-700 text-xs"
                >
                  Waitlist
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setIsRejectOpen(true)}
                  className="text-xs bg-rose-700 hover:bg-rose-800 text-white"
                >
                  Reject
                </Button>
              </div>

              {selectedApp.status === "PENDING" && (
                <Button
                  size="sm"
                  onClick={() => handleOpenApprove(selectedApp)}
                  className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 px-4"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Approve & Send Invite</span>
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* APPROVE & INVITE DIALOG (NO DEFAULTS) */}
      <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              Approve Trade Partnership & Grant Access
            </DialogTitle>
            <DialogDescription className="text-xs">
              Establish commercial terms for {selectedApp?.companyName}. An encrypted single-use invite will be dispatched.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Partner Track</Label>
                <select
                  value={approveTrack}
                  onChange={(e) => setApproveTrack(e.target.value as any)}
                  className="w-full border border-stone-200 rounded-md p-2 text-xs bg-white"
                >
                  <option value="WHOLESALE">Wholesale Track</option>
                  <option value="RETAIL">Retail Boutique Track</option>
                  <option value="DESIGNER">Interior Designer Track</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Trade Tier</Label>
                <select
                  value={approveTierId}
                  onChange={(e) => {
                    setApproveTierId(e.target.value);
                    const matched = tiers.find((t) => t.id === e.target.value);
                    if (matched) setApproveDiscount(Number(matched.discountPercent));
                  }}
                  className="w-full border border-stone-200 rounded-md p-2 text-xs bg-white"
                >
                  <option value="">Select Tier...</option>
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
                <Label className="text-xs font-semibold">Trade Discount (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={approveDiscount}
                  onChange={(e) => setApproveDiscount(parseFloat(e.target.value) || 0)}
                  className="text-xs font-mono font-bold"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Settlement Currency</Label>
                <select
                  value={approveCurrency}
                  onChange={(e) => setApproveCurrency(e.target.value)}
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
                  placeholder="e.g. Proforma, Net 30"
                  value={approvePaymentTerms}
                  onChange={(e) => setApprovePaymentTerms(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Credit Limit (0 or blank for None)</Label>
                <Input
                  type="number"
                  placeholder="Optional limit"
                  value={approveCreditLimit}
                  onChange={(e) => setApproveCreditLimit(e.target.value ? parseFloat(e.target.value) : "")}
                  className="text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Minimum Order (MOQ)</Label>
                <Input
                  type="text"
                  placeholder="e.g. 1 Custom Rug"
                  value={approveMoq}
                  onChange={(e) => setApproveMoq(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Dedicated Concierge</Label>
                <Input
                  type="text"
                  placeholder="Concierge Name"
                  value={approveManager}
                  onChange={(e) => setApproveManager(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Personal Welcome Note (Included in invite email)</Label>
              <Textarea
                rows={2}
                placeholder="Personal message from the trade committee..."
                value={approveWelcomeNote}
                onChange={(e) => setApproveWelcomeNote(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsApproveOpen(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmApprove}
              disabled={isProcessing || approveDiscount <= 0}
              className="bg-stone-900 text-white"
            >
              {isProcessing ? "Confirming..." : "Approve & Dispatch Invite"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* REQUEST MORE INFO DIALOG */}
      <Dialog open={isRequestInfoOpen} onOpenChange={setIsRequestInfoOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">Request Additional Information</DialogTitle>
            <DialogDescription className="text-xs">
              Send a formal clarification request to {selectedApp?.contactEmail}. The status will change to INFO_REQUESTED.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label className="text-xs font-semibold">Message to Applicant</Label>
            <Textarea
              rows={4}
              placeholder="e.g. Please provide a copy of your current resale exemption certificate or state trade license..."
              value={infoRequestMessage}
              onChange={(e) => setInfoRequestMessage(e.target.value)}
              className="text-xs leading-relaxed"
              required
            />
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsRequestInfoOpen(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmRequestInfo}
              disabled={isProcessing || !infoRequestMessage.trim()}
              className="bg-amber-800 hover:bg-amber-900 text-white"
            >
              {isProcessing ? "Sending..." : "Dispatch Request Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* REJECT DIALOG */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg text-rose-900">
              Reject Trade Application
            </DialogTitle>
            <DialogDescription className="text-xs">
              A formal notice will be dispatched to {selectedApp?.contactEmail}. An explicit reason is required.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label className="text-xs font-semibold">Rejection Rationale</Label>
            <Textarea
              rows={3}
              placeholder="Explain rationale for committee records and notification..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="text-xs"
              required
            />
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsRejectOpen(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmReject}
              disabled={isProcessing || !rejectionReason.trim()}
              className="bg-rose-700 hover:bg-rose-800 text-white"
            >
              {isProcessing ? "Rejecting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
