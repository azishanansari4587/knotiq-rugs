"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
  Building,
  Mail,
  Phone,
  FileSpreadsheet,
  X,
  AlertCircle,
} from "lucide-react";
import {
  approveTradeApplication,
  rejectTradeApplication,
  exportTradeApplicationsCSV,
} from "@/actions/trade-admin";
import { toast } from "sonner";

export interface TradeAppAdminItem {
  id: string;
  track: string;
  status: string;
  companyName: string;
  businessType: string;
  website?: string | null;
  country: string;
  city: string;
  yearsInBusiness?: string | null;
  taxId?: string | null;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  categoriesOfInterest: string[];
  estimatedVolume: string;
  customNeeds: boolean;
  targetMarkets?: string | null;
  hearAboutUs?: string | null;
  notes?: string | null;
  adminNotes?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

interface TradeApplicationsAdminClientProps {
  initialApplications: TradeAppAdminItem[];
}

export function TradeApplicationsAdminClient({
  initialApplications,
}: TradeApplicationsAdminClientProps) {
  const [applications, setApplications] = useState<TradeAppAdminItem[]>(initialApplications);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [trackFilter, setTrackFilter] = useState("ALL");

  const [selectedApp, setSelectedApp] = useState<TradeAppAdminItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [discountPercent, setDiscountPercent] = useState<number>(20);
  const [assignedManager, setAssignedManager] = useState("Bhadohi Master Atelier");
  const [adminNotes, setAdminNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const filtered = applications.filter((app) => {
    const matchesSearch =
      app.companyName.toLowerCase().includes(search.toLowerCase()) ||
      app.contactName.toLowerCase().includes(search.toLowerCase()) ||
      app.contactEmail.toLowerCase().includes(search.toLowerCase()) ||
      app.country.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
    const matchesTrack = trackFilter === "ALL" || app.track === trackFilter;

    return matchesSearch && matchesStatus && matchesTrack;
  });

  const handleOpenModal = (app: TradeAppAdminItem) => {
    setSelectedApp(app);
    setDiscountPercent(app.track === "WHOLESALE" ? 25 : 20);
    setAdminNotes(app.adminNotes || "");
    setRejectionReason("");
  };

  const handleApprove = async () => {
    if (!selectedApp) return;
    setIsProcessing(true);
    try {
      const res = await approveTradeApplication(selectedApp.id, {
        discountPercent,
        assignedManager,
        notes: adminNotes,
      });

      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) => (a.id === selectedApp.id ? { ...a, status: "APPROVED" } : a))
        );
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

  const handleReject = async () => {
    if (!selectedApp) return;
    setIsProcessing(true);
    try {
      const res = await rejectTradeApplication(selectedApp.id, rejectionReason);
      if (res.success) {
        toast.success(res.message);
        setApplications((prev) =>
          prev.map((a) => (a.id === selectedApp.id ? { ...a, status: "REJECTED" } : a))
        );
        setSelectedApp(null);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to reject application.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const csv = await exportTradeApplicationsCSV();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `knotiq-trade-applications-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Trade applications CSV downloaded!");
    } catch (err) {
      toast.error("Failed to export CSV.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Search, Filter, and Export Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company, contact, email, or country..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs focus:outline-none"
          />
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${
                statusFilter === st
                  ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* CSV Export Button */}
        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors shrink-0"
        >
          <Download className="w-4 h-4 text-stone-500" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Applications Table */}
      <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-850 text-stone-500 uppercase tracking-wider font-semibold">
                <th className="p-4">Company</th>
                <th className="p-4">Track</th>
                <th className="p-4">Location</th>
                <th className="p-4">Primary Contact</th>
                <th className="p-4">Volume Tier</th>
                <th className="p-4">Status</th>
                <th className="p-4">Submitted</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-850/50 transition-colors">
                  <td className="p-4 font-medium text-stone-900 dark:text-stone-100">
                    <div className="font-semibold text-sm">{app.companyName}</div>
                    <div className="text-[11px] text-stone-400">{app.businessType}</div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                      {app.track}
                    </span>
                  </td>
                  <td className="p-4 text-stone-600 dark:text-stone-300">
                    {app.city}, {app.country}
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-stone-800 dark:text-stone-200">{app.contactName}</div>
                    <div className="text-stone-400 text-[11px]">{app.contactEmail}</div>
                  </td>
                  <td className="p-4 text-stone-600 dark:text-stone-300">{app.estimatedVolume}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        app.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : app.status === "REJECTED"
                          ? "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="p-4 text-stone-400">{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(app)}
                      className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors font-medium"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-stone-400">
                    No trade applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review & Approval Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800 mb-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-600">
                  {selectedApp.track} Application
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-medium text-stone-900 dark:text-stone-100">
                  {selectedApp.companyName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Application Details Summary */}
            <div className="space-y-4 mb-6 text-xs">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-stone-50 dark:bg-stone-850">
                <div>
                  <span className="text-stone-400 block">Classification:</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200">{selectedApp.businessType}</span>
                </div>
                <div>
                  <span className="text-stone-400 block">Location:</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200">
                    {selectedApp.city}, {selectedApp.country}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 block">Contact:</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200">
                    {selectedApp.contactName} ({selectedApp.contactRole})
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 block">Email &amp; Phone:</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200">
                    {selectedApp.contactEmail} &bull; {selectedApp.contactPhone}
                  </span>
                </div>
                {selectedApp.taxId && (
                  <div>
                    <span className="text-stone-400 block">Tax / VAT ID:</span>
                    <span className="font-mono font-medium">{selectedApp.taxId}</span>
                  </div>
                )}
                {selectedApp.website && (
                  <div>
                    <span className="text-stone-400 block">Website:</span>
                    <a href={selectedApp.website} target="_blank" className="text-amber-600 underline">
                      {selectedApp.website}
                    </a>
                  </div>
                )}
              </div>

              <div>
                <span className="text-stone-500 font-semibold block mb-1">Categories of Interest:</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedApp.categoriesOfInterest.map((cat, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-[11px]"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              {selectedApp.notes && (
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-850">
                  <span className="text-stone-400 block mb-1">Applicant Notes:</span>
                  <p className="text-stone-700 dark:text-stone-300 whitespace-pre-wrap">{selectedApp.notes}</p>
                </div>
              )}
            </div>

            {/* Approval Configuration Box */}
            {selectedApp.status !== "APPROVED" && (
              <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 mb-6 space-y-4">
                <h4 className="font-serif text-sm font-semibold text-amber-950 dark:text-amber-200">
                  Configure Approval Terms
                </h4>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-stone-600 dark:text-stone-300 font-medium mb-1">
                      Discount Percentage (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-600 dark:text-stone-300 font-medium mb-1">
                      Assigned Manager
                    </label>
                    <input
                      type="text"
                      value={assignedManager}
                      onChange={(e) => setAssignedManager(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-stone-600 dark:text-stone-300 font-medium mb-1 text-xs">
                    Admin Approval Notes / Pro-forma Guidelines (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Approved for container trial; standard credit terms applied"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900 text-xs"
                  />
                </div>
              </div>
            )}

            {/* Modal Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-stone-100 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300"
              >
                Close
              </button>

              {selectedApp.status !== "REJECTED" && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleReject}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  Reject Application
                </button>
              )}

              {selectedApp.status !== "APPROVED" && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleApprove}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Activating...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve &amp; Activate Trade Account</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
