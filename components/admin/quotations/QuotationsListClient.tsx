"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  FileText,
  Plus,
  Download,
  Search,
  Filter,
  Eye,
  Copy,
  ExternalLink,
  MoreHorizontal,
  Mail,
  Send,
  RefreshCw,
  CheckCircle,
  XCircle,
  ShoppingCart,
  Clock,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import {
  duplicateQuotationAction,
  createQuotationRevisionAction,
  updateQuotationStatusAdmin,
  convertQuotationToOrderAction,
  exportQuotationsCsvAction,
} from "@/actions/admin-quotations";

interface QuotationsListClientProps {
  initialQuotes: any[];
  kpi: {
    openValue: number;
    openCount: number;
    sentThisMonth: number;
    winRate: number;
    expiringSoonCount: number;
  };
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
  filters: {
    status?: string;
    currency?: string;
    buyerType?: string;
    search?: string;
  };
}

export default function QuotationsListClient({
  initialQuotes,
  kpi,
  pagination,
  filters,
}: QuotationsListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState(filters.search || "");
  const [statusFilter, setStatusFilter] = useState(filters.status || "ALL");
  const [currencyFilter, setCurrencyFilter] = useState(filters.currency || "ALL");
  const [buyerTypeFilter, setBuyerTypeFilter] = useState(filters.buyerType || "ALL");
  const [isExporting, setIsExporting] = useState(false);

  // Apply filters to URL
  const applyFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1"); // reset to page 1

    Object.entries(updates).forEach(([key, value]) => {
      if (value && value !== "ALL") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    startTransition(() => {
      router.push(`/admin/quotations?${params.toString()}`);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ search: searchTerm.trim() || null });
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    startTransition(() => {
      router.push(`/admin/quotations?${params.toString()}`);
    });
  };

  // Quick Action Handlers
  const handleCopyPublicLink = (token: string, quoteNumber: string) => {
    const url = `${window.location.origin}/q/${token}`;
    navigator.clipboard.writeText(url);
    toast.success(`Copied public link for ${quoteNumber}`);
  };

  const handleDuplicate = async (quoteId: string) => {
    const promise = duplicateQuotationAction(quoteId);
    toast.promise(promise, {
      loading: "Cloning quotation...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        const q = (res as any).quote;
        router.push(`/admin/quotations/${q?.id}/edit`);
        return `Created clone ${q?.quoteNumber}`;
      },
      error: (err) => err.message || "Failed to duplicate quote",
    });
  };

  const handleRevise = async (quoteId: string, quoteNumber: string) => {
    const reason = prompt(`Enter reason for revising ${quoteNumber} (e.g. "Buyer asked for 10% discount on 2 rugs"):`);
    if (reason === null) return;

    const promise = createQuotationRevisionAction(quoteId, reason || "Client requested changes");
    toast.promise(promise, {
      loading: "Generating revision...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        const q = (res as any).quote;
        router.push(`/admin/quotations/${q?.id}/edit`);
        return `Created revision ${q?.quoteNumber}`;
      },
      error: (err) => err.message || "Failed to create revision",
    });
  };

  const handleUpdateStatus = async (quoteId: string, status: any, label: string) => {
    const promise = updateQuotationStatusAdmin(quoteId, status);
    toast.promise(promise, {
      loading: `Updating to ${label}...`,
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        router.refresh();
        return `Quotation marked as ${label}`;
      },
      error: (err) => err.message || "Failed to update status",
    });
  };

  const handleConvertToOrder = async (quoteId: string) => {
    if (!confirm("Are you sure you want to convert this quotation into an active customer order?")) {
      return;
    }
    const promise = convertQuotationToOrderAction(quoteId);
    toast.promise(promise, {
      loading: "Creating order...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        router.push(`/admin/orders/${res.orderId}`);
        return `Converted to Order #${res.orderNumber}`;
      },
      error: (err) => err.message || "Failed to convert",
    });
  };

  const handleExportCsv = async () => {
    try {
      setIsExporting(true);
      const csvString = await exportQuotationsCsvAction({
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        currency: currencyFilter !== "ALL" ? currencyFilter : undefined,
        buyerType: buyerTypeFilter !== "ALL" ? buyerTypeFilter : undefined,
        search: searchTerm || undefined,
      });

      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `knotiq-quotations-${format(new Date(), "yyyy-MM-dd")}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Quotations CSV exported successfully");
    } catch (e: any) {
      toast.error(e.message || "CSV export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <FileText className="h-6 w-6 text-primary" />
            Quotations & Proformas
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Bespoke pricing, international trade proposals, and proforma invoices for high-value clients
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={isExporting}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
          <Link href="/admin/quotations/new">
            <Button size="sm" className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="h-4 w-4" />
              New Quotation
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Open Pipeline
            </span>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-foreground num">
              ${kpi.openValue.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              ({kpi.openCount} open)
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Draft, Sent, or Viewed proposals</p>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Sent This Month
            </span>
            <Send className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-foreground num">
              {kpi.sentThisMonth}
            </span>
            <span className="text-xs text-emerald-600 font-medium">Dispatched</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Proposals shared with buyers</p>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Win Rate
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-foreground num">
              {kpi.winRate}%
            </span>
            <span className="text-xs text-muted-foreground font-medium">Conversion</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Ratio of accepted vs closed quotes</p>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Expiring Soon
            </span>
            <Clock className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold tracking-tight num ${
                kpi.expiringSoonCount > 0 ? "text-rose-600" : "text-foreground"
              }`}
            >
              {kpi.expiringSoonCount}
            </span>
            <span className="text-xs text-muted-foreground font-medium">Within 3 days</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Needs follow-up action</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-lg border bg-card p-4 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search quote #, buyer name, email, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                applyFilters({ status: val });
              }}
            >
              <SelectTrigger className="w-[140px] text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="SENT">Sent</SelectItem>
                <SelectItem value="VIEWED">Viewed</SelectItem>
                <SelectItem value="REVISION_REQUESTED">Revision Req.</SelectItem>
                <SelectItem value="ACCEPTED">Accepted</SelectItem>
                <SelectItem value="DECLINED">Declined</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            {/* Currency Filter */}
            <Select
              value={currencyFilter}
              onValueChange={(val) => {
                setCurrencyFilter(val);
                applyFilters({ currency: val });
              }}
            >
              <SelectTrigger className="w-[110px] text-xs">
                <SelectValue placeholder="Currency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Currencies</SelectItem>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
                <SelectItem value="GBP">GBP (£)</SelectItem>
                <SelectItem value="AED">AED (AED)</SelectItem>
                <SelectItem value="INR">INR (₹)</SelectItem>
              </SelectContent>
            </Select>

            {/* Buyer Type */}
            <Select
              value={buyerTypeFilter}
              onValueChange={(val) => {
                setBuyerTypeFilter(val);
                applyFilters({ buyerType: val });
              }}
            >
              <SelectTrigger className="w-[140px] text-xs">
                <SelectValue placeholder="Buyer Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Buyer Types</SelectItem>
                <SelectItem value="RETAIL">Retail</SelectItem>
                <SelectItem value="INTERIOR_DESIGNER">Interior Designer</SelectItem>
                <SelectItem value="WHOLESALE">Wholesale</SelectItem>
                <SelectItem value="HOSPITALITY">Hospitality</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" variant="secondary" size="sm" className="text-xs">
              Apply
            </Button>

            {(statusFilter !== "ALL" || currencyFilter !== "ALL" || buyerTypeFilter !== "ALL" || searchTerm) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                  setCurrencyFilter("ALL");
                  setBuyerTypeFilter("ALL");
                  applyFilters({ status: null, currency: null, buyerType: null, search: null });
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </div>

      {/* Quotations Table */}
      <div className="rounded-lg border bg-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Quote #</th>
                <th className="py-3 px-4">Buyer & Client</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Issued</th>
                <th className="py-3 px-4">Valid Until</th>
                <th className="py-3 px-4 text-center">Viewed</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {initialQuotes.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-muted-foreground">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">No quotations found</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Create your first quotation or adjust filter criteria.
                    </p>
                    <Link href="/admin/quotations/new" className="inline-block mt-4">
                      <Button size="sm" variant="outline">
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Create New Quotation
                      </Button>
                    </Link>
                  </td>
                </tr>
              ) : (
                initialQuotes.map((q) => {
                  const isExpiring = q.isExpiringSoon;
                  const isExpired = q.isExpired;

                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      {/* Quote Number */}
                      <td className="py-3 px-4">
                        <Link
                          href={`/admin/quotations/${q.id}`}
                          className="font-semibold text-primary hover:underline flex items-center gap-1.5 num"
                        >
                          {q.quoteNumber}
                          {q.version > 1 && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground font-mono">
                              v{q.version}
                            </span>
                          )}
                        </Link>
                        {q.projectName && (
                          <p className="text-[11px] text-muted-foreground truncate max-w-[150px]">
                            {q.projectName}
                          </p>
                        )}
                      </td>

                      {/* Buyer */}
                      <td className="py-3 px-4">
                        <div className="min-w-0 max-w-[200px]">
                          <p className="font-medium text-foreground truncate">
                            {q.buyerName || "—"}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {q.buyerCompany ? `${q.buyerCompany} · ` : ""}
                            {q.buyerEmail}
                          </p>
                          {q.buyerCountry && (
                            <span className="inline-block text-[10px] font-mono px-1 py-0.2 bg-muted/60 rounded text-muted-foreground mt-0.5">
                              {q.buyerCountry}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Buyer Type */}
                      <td className="py-3 px-4">
                        <span className="inline-block text-[11px] text-muted-foreground">
                          {q.buyerType ? q.buyerType.replace(/_/g, " ") : "RETAIL"}
                        </span>
                      </td>

                      {/* Total Amount */}
                      <td className="py-3 px-4 text-right">
                        <div className="font-semibold text-foreground num">
                          {q.currency} {Number(q.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          {q.items?.length || 0} item{(q.items?.length || 0) !== 1 ? "s" : ""}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        <StatusBadge status={q.status} />
                      </td>

                      {/* Issued */}
                      <td className="py-3 px-4 text-muted-foreground text-[11px] whitespace-nowrap num">
                        {q.issueDate
                          ? format(new Date(q.issueDate), "dd MMM yyyy")
                          : format(new Date(q.createdAt), "dd MMM yyyy")}
                      </td>

                      {/* Valid Until */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {q.validUntil ? (
                          <div
                            className={`text-[11px] flex items-center gap-1 num ${
                              isExpired
                                ? "text-rose-600 font-semibold"
                                : isExpiring
                                ? "text-amber-600 font-medium"
                                : "text-muted-foreground"
                            }`}
                          >
                            {isExpired && <AlertTriangle className="h-3 w-3 shrink-0" />}
                            {format(new Date(q.validUntil), "dd MMM yyyy")}
                            {isExpiring && !isExpired && (
                              <span className="text-[9px] px-1 bg-amber-100 text-amber-800 rounded">
                                Soon
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-[11px]">—</span>
                        )}
                      </td>

                      {/* Viewed */}
                      <td className="py-3 px-4 text-center">
                        {q.viewCount > 0 ? (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium"
                            title={`Viewed ${q.viewCount} time(s). Last: ${q.viewedAt ? format(new Date(q.viewedAt), "dd MMM HH:mm") : "N/A"}`}
                          >
                            <Eye className="h-3 w-3" />
                            {q.viewCount}
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted-foreground/60">—</span>
                        )}
                      </td>

                      {/* Row Actions Dropdown */}
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 text-xs">
                            <DropdownMenuLabel>Quotation Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/quotations/${q.id}`} className="cursor-pointer">
                                <FileText className="h-3.5 w-3.5 mr-2" />
                                View Details & Stepper
                              </Link>
                            </DropdownMenuItem>

                            {["DRAFT", "REVISION_REQUESTED"].includes(q.status) && (
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/quotations/${q.id}/edit`} className="cursor-pointer">
                                  <RefreshCw className="h-3.5 w-3.5 mr-2" />
                                  Edit in Composer
                                </Link>
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuItem
                              onClick={() => handleCopyPublicLink(q.publicToken, q.quoteNumber)}
                              className="cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5 mr-2" />
                              Copy Buyer Link
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild>
                              <a
                                href={`/api/admin/quotations/${q.id}/pdf`}
                                target="_blank"
                                rel="noreferrer"
                                className="cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5 mr-2" />
                                View / Print A4 PDF
                              </a>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => handleRevise(q.id, q.quoteNumber)}
                              className="cursor-pointer"
                            >
                              <Layers className="h-3.5 w-3.5 mr-2" />
                              Revise (-R2)
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => handleDuplicate(q.id)}
                              className="cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5 mr-2" />
                              Duplicate Quote
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            {q.status !== "ACCEPTED" && (
                              <DropdownMenuItem
                                onClick={() => handleUpdateStatus(q.id, "ACCEPTED", "Accepted")}
                                className="cursor-pointer text-emerald-600 focus:text-emerald-600"
                              >
                                <CheckCircle className="h-3.5 w-3.5 mr-2" />
                                Mark Accepted
                              </DropdownMenuItem>
                            )}

                            {q.status !== "DECLINED" && q.status !== "CANCELLED" && (
                              <DropdownMenuItem
                                onClick={() => handleUpdateStatus(q.id, "DECLINED", "Declined")}
                                className="cursor-pointer text-amber-600 focus:text-amber-600"
                              >
                                <XCircle className="h-3.5 w-3.5 mr-2" />
                                Mark Declined
                              </DropdownMenuItem>
                            )}

                            {q.status === "ACCEPTED" && (
                              <DropdownMenuItem
                                onClick={() => handleConvertToOrder(q.id)}
                                className="cursor-pointer font-semibold text-primary focus:text-primary"
                              >
                                <ShoppingCart className="h-3.5 w-3.5 mr-2" />
                                Convert to Order
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/20 text-xs text-muted-foreground">
            <div>
              Showing page <span className="font-medium text-foreground">{pagination.page}</span> of{" "}
              <span className="font-medium text-foreground">{pagination.totalPages}</span> (
              {pagination.totalCount} total quotations)
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => handlePageChange(pagination.page - 1)}
                className="h-7 px-2"
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
                className="h-7 px-2"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
