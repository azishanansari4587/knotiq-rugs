"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Mail,
  Calendar,
  Trash2,
  UserPlus,
  Upload,
  Download,
  CheckCircle2,
  Clock,
  Ban,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Search,
  Filter,
  Eye,
  Edit2,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import Papa from "papaparse";

import { PageHeader } from "@/components/admin/ui/PageHeader";
import { DataTable, DataTableRowActions, DataTableRowActionItem } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  deleteSubscriberAdmin,
  deleteSubscribersBulkAdmin,
  createManualSubscriberAdmin,
  updateSubscriberAdmin,
  importSubscribersCsvAdmin,
  resendConfirmationEmailAdmin,
} from "@/actions/admin-newsletter";

export interface SubscriberRow {
  id: string;
  email: string;
  name: string | null;
  status: "PENDING_CONFIRMATION" | "SUBSCRIBED" | "UNSUBSCRIBED" | "BOUNCED" | "COMPLAINED";
  type: "RETAIL" | "TRADE" | "DESIGNER" | "UNKNOWN";
  locale: string;
  country: string | null;
  engagementScore: number;
  tags: string[];
  createdAt: string;
  confirmedAt: string | null;
  consentLogs: Array<{
    action: string;
    source: string | null;
    createdAt: string;
    userAgent: string | null;
  }>;
}

interface Props {
  initialSubscribers: SubscriberRow[];
  counts: {
    total: number;
    confirmed: number;
    pending: number;
    unsubscribed: number;
  };
}

export default function NewsletterSubscribersClient({
  initialSubscribers,
  counts,
}: Props) {
  const router = useRouter();
  const [data, setData] = useState<SubscriberRow[]>(initialSubscribers);
  const [isPending, startTransition] = useTransition();

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [localeFilter, setLocaleFilter] = useState("ALL");

  // Modals
  const [deleteTarget, setDeleteTarget] = useState<SubscriberRow | null>(null);
  const [inspectTarget, setInspectTarget] = useState<SubscriberRow | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Manual Add Form State
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newLocale, setNewLocale] = useState("en");
  const [newType, setNewType] = useState<"RETAIL" | "TRADE" | "DESIGNER">("RETAIL");
  const [newStatus, setNewStatus] = useState<"SUBSCRIBED" | "PENDING_CONFIRMATION">("SUBSCRIBED");
  const [newTags, setNewTags] = useState("");

  // CSV Import State
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);
  const [consentProof, setConsentProof] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  // Filtered dataset
  const filteredData = useMemo(() => {
    return data.filter((sub) => {
      const matchSearch =
        !search ||
        sub.email.toLowerCase().includes(search.toLowerCase()) ||
        (sub.name && sub.name.toLowerCase().includes(search.toLowerCase()));

      const matchStatus = statusFilter === "ALL" || sub.status === statusFilter;
      const matchType = typeFilter === "ALL" || sub.type === typeFilter;
      const matchLocale = localeFilter === "ALL" || sub.locale === localeFilter;

      return matchSearch && matchStatus && matchType && matchLocale;
    });
  }, [data, search, statusFilter, typeFilter, localeFilter]);

  // Handle Delete Single
  const handleDelete = (sub: SubscriberRow) => {
    startTransition(async () => {
      const res = await deleteSubscriberAdmin(sub.id);
      if (res.success) {
        toast.success(res.message);
        setData((prev) => prev.filter((item) => item.id !== sub.id));
        setDeleteTarget(null);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  // Handle Resend Confirmation
  const handleResendConfirm = (sub: SubscriberRow) => {
    startTransition(async () => {
      const res = await resendConfirmationEmailAdmin(sub.id);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  };

  // Handle Manual Add Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const tagsArray = newTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await createManualSubscriberAdmin({
        email: newEmail,
        name: newName || undefined,
        locale: newLocale,
        type: newType,
        status: newStatus,
        tags: tagsArray,
      });

      if (res.success) {
        toast.success(res.message);
        setShowAddModal(false);
        setNewEmail("");
        setNewName("");
        setNewTags("");
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  // Handle CSV file selection
  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setCsvPreview(results.data.slice(0, 5));
      },
    });
  };

  // Handle CSV Import
  const handleCsvImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) {
      toast.error("Please select a CSV file");
      return;
    }
    if (!consentProof.trim()) {
      toast.error("Audit / consent proof is required for compliance");
      return;
    }

    setIsImporting(true);
    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const rows = (results.data as any[]).map((row) => ({
            email: row.email || row.Email || row["E-mail"] || "",
            name: row.name || row.Name || row["Full Name"] || undefined,
            locale: row.locale || row.Locale || row.language || "en",
            country: row.country || row.Country || undefined,
            type: (row.type?.toUpperCase() as any) || "RETAIL",
            tags: row.tags || row.Tags || undefined,
          }));

          const res = await importSubscribersCsvAdmin(rows, consentProof);
          if (res.success) {
            toast.success(res.message);
            setShowImportModal(false);
            setCsvFile(null);
            setCsvPreview([]);
            setConsentProof("");
            router.refresh();
          } else {
            toast.error(res.message);
          }
        } catch (err: any) {
          toast.error(err?.message || "Failed to parse and import CSV");
        } finally {
          setIsImporting(false);
        }
      },
    });
  };

  // Export CSV
  const handleExportCsv = () => {
    const exportRows = filteredData.map((s) => ({
      ID: s.id,
      Email: s.email,
      Name: s.name || "",
      Status: s.status,
      Type: s.type,
      Locale: s.locale,
      Country: s.country || "",
      "Engagement Score": s.engagementScore,
      "Joined Date": s.createdAt,
      "Confirmed Date": s.confirmedAt || "",
      Tags: (s.tags || []).join(", "),
    }));

    const csvString = Papa.unparse(exportRows);
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `knotiq_subscribers_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${exportRows.length} subscribers to CSV.`);
  };

  // Status Badge Helper
  const renderStatusBadge = (status: SubscriberRow["status"]) => {
    switch (status) {
      case "SUBSCRIBED":
        return (
          <Badge className="bg-[#EBF4EE] text-[#2C6E49] border-[#C5E0D0] hover:bg-[#EBF4EE]">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Subscribed
          </Badge>
        );
      case "PENDING_CONFIRMATION":
        return (
          <Badge className="bg-[#FFF8E6] text-[#A88A4E] border-[#E8D8B0] hover:bg-[#FFF8E6]">
            <Clock className="w-3 h-3 mr-1" /> Pending Confirm
          </Badge>
        );
      case "UNSUBSCRIBED":
        return (
          <Badge variant="outline" className="text-stone-500 border-stone-300">
            <Ban className="w-3 h-3 mr-1" /> Unsubscribed
          </Badge>
        );
      case "BOUNCED":
        return (
          <Badge className="bg-[#FDF2F2] text-[#902A2A] border-[#F8D7DA]">
            <AlertTriangle className="w-3 h-3 mr-1" /> Bounced
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const columns = useMemo<ColumnDef<SubscriberRow>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(val) => table.toggleAllPageRowsSelected(!!val)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(val) => row.toggleSelected(!!val)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "email",
        header: "Subscriber",
        cell: ({ row }) => (
          <div className="flex flex-col min-w-[200px]">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#5F574D]" />
              <span className="font-medium text-[#1F1B16] truncate">
                {row.original.email}
              </span>
            </div>
            {row.original.name && (
              <span className="text-xs text-[#5F574D] ml-5">
                {row.original.name}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => renderStatusBadge(row.original.status),
      },
      {
        accessorKey: "type",
        header: "Segment",
        cell: ({ row }) => (
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5F574D]">
            {row.original.type}
          </span>
        ),
      },
      {
        accessorKey: "locale",
        header: "Lang",
        cell: ({ row }) => (
          <span className="text-xs uppercase bg-[#FAF7F2] border border-[#E2D9CB] px-1.5 py-0.5 rounded font-mono">
            {row.original.locale}
          </span>
        ),
      },
      {
        accessorKey: "engagementScore",
        header: "Score",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <div className="w-12 h-1.5 bg-stone-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B2A41]"
                style={{ width: `${Math.min(100, row.original.engagementScore)}%` }}
              />
            </div>
            <span className="text-xs text-[#5F574D] font-mono">
              {row.original.engagementScore}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
        cell: ({ row }) => (
          <div className="text-xs text-[#5F574D] whitespace-nowrap">
            {row.original.createdAt}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const sub = row.original;
          const actionsList: DataTableRowActionItem[] = [
            {
              label: "Inspect Consent Trail",
              onClick: () => setInspectTarget(sub),
              icon: <ShieldCheck className="h-4 w-4 mr-2 text-[#A88A4E]" />,
            },
          ];

          if (sub.status === "PENDING_CONFIRMATION") {
            actionsList.push({
              label: "Resend Opt-In Email",
              onClick: () => handleResendConfirm(sub),
              icon: <RotateCcw className="h-4 w-4 mr-2 text-[#1B2A41]" />,
            });
          }

          actionsList.push({
            label: "Remove Subscriber",
            onClick: () => setDeleteTarget(sub),
            variant: "destructive" as const,
            icon: <Trash2 className="h-4 w-4 mr-2" />,
          });

          return <DataTableRowActions actions={actionsList} />;
        },
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {/* Header & Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Newsletter Subscribers"
          description="Manage double opt-in subscribers, consent records, and deliverability lists"
        />
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowImportModal(true)}
            className="border-[#E2D9CB] text-xs font-medium"
          >
            <Upload className="w-3.5 h-3.5 mr-1.5" /> Import CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="border-[#E2D9CB] text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => setShowAddModal(true)}
            className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium"
          >
            <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Add Subscriber
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#E2D9CB] shadow-xs">
          <span className="text-xs uppercase tracking-wider text-[#5F574D]">Total Enrolled</span>
          <p className="font-serif text-2xl font-medium text-[#1F1B16] mt-1">{counts.total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E2D9CB] shadow-xs">
          <span className="text-xs uppercase tracking-wider text-[#2C6E49]">Confirmed Opt-in</span>
          <p className="font-serif text-2xl font-medium text-[#2C6E49] mt-1">{counts.confirmed}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E2D9CB] shadow-xs">
          <span className="text-xs uppercase tracking-wider text-[#A88A4E]">Pending Confirm</span>
          <p className="font-serif text-2xl font-medium text-[#A88A4E] mt-1">{counts.pending}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E2D9CB] shadow-xs">
          <span className="text-xs uppercase tracking-wider text-stone-500">Unsubscribed</span>
          <p className="font-serif text-2xl font-medium text-stone-600 mt-1">{counts.unsubscribed}</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-[#E2D9CB] flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5F574D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email or name..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs border border-[#E2D9CB] rounded-md px-3 py-2 bg-white text-[#1F1B16] focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBSCRIBED">Subscribed</option>
          <option value="PENDING_CONFIRMATION">Pending Confirm</option>
          <option value="UNSUBSCRIBED">Unsubscribed</option>
          <option value="BOUNCED">Bounced</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="text-xs border border-[#E2D9CB] rounded-md px-3 py-2 bg-white text-[#1F1B16] focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
        >
          <option value="ALL">All Segments</option>
          <option value="RETAIL">Retail</option>
          <option value="TRADE">Trade</option>
          <option value="DESIGNER">Designer</option>
        </select>

        <select
          value={localeFilter}
          onChange={(e) => setLocaleFilter(e.target.value)}
          className="text-xs border border-[#E2D9CB] rounded-md px-3 py-2 bg-white text-[#1F1B16] focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
        >
          <option value="ALL">All Locales</option>
          <option value="en">English (en)</option>
          <option value="ar">Arabic (ar)</option>
        </select>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={filteredData}
        searchKey="email"
        searchPlaceholder="Filter listed records..."
        bulkActions={[
          {
            label: "Delete Selected",
            variant: "destructive",
            icon: <Trash2 className="h-4 w-4" />,
            requiresConfirmation: true,
            confirmTitle: "Delete Selected Subscribers?",
            confirmDescription:
              "Are you sure you want to permanently delete the selected subscribers and their audit records? This cannot be undone.",
            onClick: async (selectedRows) => {
              const ids = selectedRows.map((r) => r.id);
              const res = await deleteSubscribersBulkAdmin(ids);
              if (res.success) {
                toast.success(res.message);
                setData((prev) => prev.filter((item) => !ids.includes(item.id)));
                router.refresh();
              } else {
                toast.error(res.message);
              }
            },
          },
        ]}
      />

      {/* Inspect Consent Modal */}
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-lg w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#A88A4E]" />
                <h3 className="font-serif text-lg font-medium text-[#1F1B16]">
                  Consent & Audit Trail
                </h3>
              </div>
              <button
                onClick={() => setInspectTarget(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-2 bg-[#FAF7F2] p-3 rounded-lg border border-[#E2D9CB]">
              <div>
                <span className="font-medium text-[#1F1B16]">Email: </span>
                <span className="font-mono">{inspectTarget.email}</span>
              </div>
              <div>
                <span className="font-medium text-[#1F1B16]">Status: </span>
                <span>{inspectTarget.status}</span>
              </div>
              <div>
                <span className="font-medium text-[#1F1B16]">Joined: </span>
                <span>{inspectTarget.createdAt}</span>
              </div>
              {inspectTarget.confirmedAt && (
                <div>
                  <span className="font-medium text-[#1F1B16]">Confirmed At: </span>
                  <span>{inspectTarget.confirmedAt}</span>
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#5F574D] mb-2">
                Consent Event Log (GDPR Art. 7)
              </h4>
              {inspectTarget.consentLogs && inspectTarget.consentLogs.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {inspectTarget.consentLogs.map((log, idx) => (
                    <div
                      key={idx}
                      className="border border-[#E2D9CB] p-2.5 rounded text-xs space-y-1 bg-white"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-[#1F1B16]">{log.action}</span>
                        <span className="text-stone-400 text-[10px]">{log.createdAt}</span>
                      </div>
                      <div className="text-stone-500 text-[11px]">Source: {log.source || "Web"}</div>
                      {log.userAgent && (
                        <div className="text-stone-400 text-[10px] truncate">
                          UA/Agent: {log.userAgent}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-400">No consent history records found.</p>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInspectTarget(null)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Add Subscriber Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-md w-full space-y-4 shadow-xl text-[#1F1B16]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-medium">Add Subscriber</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="client@atelier.com"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Full Name (Optional)
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Eleanor Vance"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                  Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md bg-white focus:outline-none"
                >
                  <option value="SUBSCRIBED">Subscribed (Confirmed)</option>
                  <option value="PENDING_CONFIRMATION">Pending Confirmation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                  Segment Type
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md bg-white focus:outline-none"
                >
                  <option value="RETAIL">Retail</option>
                  <option value="TRADE">Trade</option>
                  <option value="DESIGNER">Designer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="vip, dubai_fair, silk_collector"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddModal(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending || !newEmail}
                className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs"
              >
                {isPending ? "Adding..." : "Add to List"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCsvImportSubmit}
            className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-lg w-full space-y-4 shadow-xl text-[#1F1B16]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#A88A4E]" />
                <h3 className="font-serif text-lg font-medium">Import Subscribers via CSV</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#5F574D] leading-relaxed">
              Upload an RFC 4180 CSV file containing columns: <code className="text-[#1F1B16] font-mono">email</code> (required), <code className="text-[#1F1B16] font-mono">name</code>, <code className="text-[#1F1B16] font-mono">locale</code>, <code className="text-[#1F1B16] font-mono">type</code>.
            </p>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Select CSV File *
              </label>
              <input
                type="file"
                accept=".csv"
                required
                onChange={handleCsvChange}
                className="w-full text-xs p-2 border border-[#E2D9CB] rounded-md file:mr-3 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-[#1B2A41] file:text-white"
              />
            </div>

            {csvPreview.length > 0 && (
              <div className="bg-[#FAF7F2] p-3 rounded-lg border border-[#E2D9CB] text-xs">
                <span className="font-semibold block mb-1 text-[#1F1B16]">
                  CSV Preview (First {csvPreview.length} rows):
                </span>
                <div className="space-y-1 font-mono text-[11px] text-[#5F574D] max-h-24 overflow-y-auto">
                  {csvPreview.map((row, i) => (
                    <div key={i} className="truncate">
                      {row.email || row.Email || JSON.stringify(row)}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                GDPR / Legal Consent Audit Proof *
              </label>
              <textarea
                required
                value={consentProof}
                onChange={(e) => setConsentProof(e.target.value)}
                placeholder="e.g. Registered at Index Dubai 2025 Booth with physical consent checkbox"
                rows={2}
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
              <span className="text-[10px] text-stone-500">
                Required by GDPR Art. 7 to prove audit accountability for bulk entries.
              </span>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowImportModal(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isImporting || !csvFile || !consentProof.trim()}
                className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs"
              >
                {isImporting ? "Processing CSV..." : "Confirm & Import"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Subscriber</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <strong className="text-foreground">{deleteTarget?.email}</strong>?
              This will erase their profile and consent logs from active lists.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? "Removing..." : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
