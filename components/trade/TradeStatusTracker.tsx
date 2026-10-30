"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Upload,
  ArrowRight,
  ShieldCheck,
  Building2,
  Mail,
  HelpCircle,
  Sparkles,
  ExternalLink,
  Lock,
  MessageSquare,
  Check,
  XCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitApplicantInfoResponse, getPublicApplicationStatus } from "@/actions/trade-application";
import { toast } from "sonner";

interface DocumentItem {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  status: string;
  uploadedAt: string;
}

interface ApplicationData {
  applicationNumber: string;
  companyName: string;
  track: string;
  status: string;
  createdAt: string;
  emailVerifiedAt: string | null;
  reviewedAt: string | null;
  adminNotes: string | null;
  documents: DocumentItem[];
}

interface TradeStatusTrackerProps {
  initialRef?: string;
  initialToken?: string;
  initialApplication?: ApplicationData | null;
  initialError?: string | null;
}

export function TradeStatusTracker({
  initialRef = "",
  initialToken = "",
  initialApplication = null,
  initialError = null,
}: TradeStatusTrackerProps) {
  const router = useRouter();
  const [appRef, setAppRef] = useState(initialRef);
  const [token, setToken] = useState(initialToken);
  const [application, setApplication] = useState<ApplicationData | null>(initialApplication);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [isSearching, setIsSearching] = useState(false);

  // Response form state (for INFO_REQUESTED)
  const [isPending, startTransition] = useTransition();
  const [responseNotes, setResponseNotes] = useState("");
  const [uploadedDocs, setUploadedDocs] = useState<
    Array<{
      documentType: "BUSINESS_REGISTRATION" | "TAX_CERTIFICATE" | "RESALE_CERTIFICATE" | "TRADE_LICENSE" | "PORTFOLIO" | "OTHER";
      fileName: string;
      fileReference: string;
      fileSize: number;
      mimeType: string;
    }>
  >([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadDocType, setUploadDocType] = useState<
    "BUSINESS_REGISTRATION" | "TAX_CERTIFICATE" | "RESALE_CERTIFICATE" | "TRADE_LICENSE" | "PORTFOLIO" | "OTHER"
  >("BUSINESS_REGISTRATION");

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appRef.trim() || !token.trim()) {
      setErrorMessage("Please enter both your Application Reference (e.g. APP-2026-XXXX) and Security Token.");
      return;
    }

    setIsSearching(true);
    setErrorMessage(null);

    try {
      const res = await getPublicApplicationStatus(appRef.trim(), token.trim());
      if (res.success && res.application) {
        setApplication(res.application);
        // Update URL quietly without full reload
        router.push(`/trade/status?ref=${encodeURIComponent(appRef.trim())}&token=${encodeURIComponent(token.trim())}`);
      } else {
        setErrorMessage(res.message || "Invalid application reference or token.");
        setApplication(null);
      }
    } catch {
      setErrorMessage("Could not verify status. Please check your connection.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} exceeds the 10MB limit.`);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("documentType", uploadDocType);

        const res = await fetch("/api/trade/upload-doc", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (data.success) {
          setUploadedDocs((prev) => [
            ...prev,
            {
              documentType: uploadDocType,
              fileName: data.document.fileName,
              fileReference: data.document.fileReference,
              fileSize: data.document.fileSize,
              mimeType: data.document.mimeType,
            },
          ]);
          toast.success(`Attached ${file.name}`);
        } else {
          toast.error(data.message || `Failed to upload ${file.name}`);
        }
      }
    } catch {
      toast.error("Upload error. Please try again.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!responseNotes.trim() && uploadedDocs.length === 0) {
      toast.error("Please provide written clarification or attach supplementary documents.");
      return;
    }

    startTransition(async () => {
      const result = await submitApplicantInfoResponse(
        application?.applicationNumber || appRef,
        token,
        responseNotes,
        uploadedDocs
      );

      if (result.success) {
        toast.success("Response sent to the trade credential committee.");
        setResponseNotes("");
        setUploadedDocs([]);
        // Refresh application state
        const refreshed = await getPublicApplicationStatus(application?.applicationNumber || appRef, token);
        if (refreshed.success && refreshed.application) {
          setApplication(refreshed.application);
        }
      } else {
        toast.error(result.message || "Failed to submit information response.");
      }
    });
  };

  // Determine stage progression
  // Steps:
  // 1: Submitted
  // 2: Email Verified
  // 3: Under Review
  // 4: More info needed (conditional / flagged)
  // 5: Decision (Approved / Not Approved)
  const isEmailVerified = !!application?.emailVerifiedAt;
  const isInfoRequested = application?.status === "INFO_REQUESTED";
  const isApproved = application?.status === "APPROVED";
  const isRejected = application?.status === "REJECTED";
  const isUnderReview =
    application?.status === "PENDING" || application?.status === "UNDER_REVIEW";

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs text-stone-500 border-b border-stone-200 pb-4">
          <Link
            href="/trade"
            className="hover:text-stone-900 transition-colors flex items-center gap-1.5"
          >
            &larr; Back to B2B Trade Program
          </Link>
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-stone-400">
            <Lock className="w-3 h-3 text-emerald-600" />
            <span>Encrypted Tokenised Portal</span>
          </div>
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 font-semibold">
            Knotiq Rugs Atelier • Credentials Division
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif text-stone-900 font-normal">
            Application Status Tracker
          </h1>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">
            Live verification progress for wholesale partners, retail boutiques, and accredited interior designers.
          </p>
        </div>

        {/* Lookup Card if no application loaded */}
        {!application && (
          <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 shadow-xs max-w-xl mx-auto space-y-6">
            <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
              <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-700 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base text-stone-900">Look Up Your Application</h2>
                <p className="text-xs text-stone-500">
                  Enter the reference and secure token sent to your email upon submission.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLookup} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="appRef" className="text-xs font-medium text-stone-700">
                  Application Reference Number
                </Label>
                <Input
                  id="appRef"
                  type="text"
                  placeholder="e.g. APP-2026-9482"
                  value={appRef}
                  onChange={(e) => setAppRef(e.target.value.toUpperCase())}
                  className="font-mono text-sm tracking-wide"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="token" className="text-xs font-medium text-stone-700">
                  Security Token
                </Label>
                <Input
                  id="token"
                  type="text"
                  placeholder="Paste 64-character security token from email"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="font-mono text-xs"
                  required
                />
                <p className="text-[11px] text-stone-400">
                  Tip: Clicking the &ldquo;Track my application&rdquo; button in your confirmation email automatically loads both fields.
                </p>
              </div>

              <Button
                type="submit"
                disabled={isSearching}
                className="w-full bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-wider py-2.5 h-10"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                    Verifying Credentials...
                  </>
                ) : (
                  "Track Application"
                )}
              </Button>
            </form>
          </div>
        )}

        {/* Application Details & Timeline */}
        {application && (
          <div className="space-y-6">
            {/* Summary Banner */}
            <div className="bg-white border border-stone-200 rounded-lg p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-stone-900">
                    {application.applicationNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                    {application.track} Track
                  </span>
                </div>
                <p className="text-lg font-serif text-stone-800">{application.companyName}</p>
                <p className="text-xs text-stone-500">
                  Submitted on {new Date(application.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {isApproved && (
                  <div className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Approved & Verified</span>
                  </div>
                )}
                {isRejected && (
                  <div className="px-3.5 py-1.5 rounded-full bg-stone-100 border border-stone-300 text-stone-700 text-xs font-semibold flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-stone-500" />
                    <span>Application Closed</span>
                  </div>
                )}
                {isInfoRequested && (
                  <div className="px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-semibold flex items-center gap-1.5 animate-pulse">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Action Required: More Info Needed</span>
                  </div>
                )}
                {isUnderReview && (
                  <div className="px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-600 animate-spin" />
                    <span>Under Committee Review</span>
                  </div>
                )}
              </div>
            </div>

            {/* Visual Stepper Timeline */}
            <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-6">
                Verification Pipeline
              </h2>

              <div className="relative">
                {/* Horizontal progress bar for desktop */}
                <div
                  className="hidden md:block absolute top-5 left-8 right-8 h-0.5 bg-stone-200 -z-0"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
                  {/* Step 1: Submitted */}
                  <div className="flex md:flex-col items-start md:items-center text-left md:text-center gap-3 md:gap-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 ring-4 ring-emerald-50">
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-stone-900">1. Submitted</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {new Date(application.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Email Verified */}
                  <div className="flex md:flex-col items-start md:items-center text-left md:text-center gap-3 md:gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isEmailVerified
                          ? "bg-emerald-600 text-white ring-4 ring-emerald-50"
                          : "bg-stone-200 text-stone-400"
                      }`}
                    >
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-stone-900">2. Email Verified</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {application.emailVerifiedAt ? "Instant OTP" : "Pending"}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Under Review */}
                  <div className="flex md:flex-col items-start md:items-center text-left md:text-center gap-3 md:gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isApproved || isRejected
                          ? "bg-emerald-600 text-white ring-4 ring-emerald-50"
                          : isUnderReview
                          ? "bg-amber-500 text-white ring-4 ring-amber-100 animate-pulse"
                          : "bg-stone-200 text-stone-400"
                      }`}
                    >
                      {isApproved || isRejected ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-stone-900">3. Committee Review</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {isApproved || isRejected
                          ? "Completed"
                          : isUnderReview
                          ? "In Progress (24-48h)"
                          : "Queued"}
                      </div>
                    </div>
                  </div>

                  {/* Step 4: More Info Needed */}
                  <div className="flex md:flex-col items-start md:items-center text-left md:text-center gap-3 md:gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isInfoRequested
                          ? "bg-amber-600 text-white ring-4 ring-amber-100 animate-bounce"
                          : isApproved || isRejected
                          ? "bg-stone-100 text-stone-400 border border-stone-200"
                          : "bg-stone-100 text-stone-400 border border-stone-200"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-stone-900">4. Supplementary Info</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {isInfoRequested ? "Response Needed" : "Not Required"}
                      </div>
                    </div>
                  </div>

                  {/* Step 5: Final Decision */}
                  <div className="flex md:flex-col items-start md:items-center text-left md:text-center gap-3 md:gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isApproved
                          ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                          : isRejected
                          ? "bg-stone-700 text-white ring-4 ring-stone-200"
                          : "bg-stone-100 text-stone-400 border border-stone-200"
                      }`}
                    >
                      {isApproved ? (
                        <Sparkles className="w-5 h-5" />
                      ) : isRejected ? (
                        <XCircle className="w-5 h-5" />
                      ) : (
                        <ShieldCheck className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-stone-900">5. Determination</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {isApproved
                          ? "Approved & Active"
                          : isRejected
                          ? "Closed"
                          : "Pending Final Review"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION REQUIRED: Inquiry Response Form (Shown if INFO_REQUESTED) */}
            {isInfoRequested && (
              <div className="bg-amber-50/70 border-2 border-amber-300 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg text-stone-900">
                      Additional Information Requested by Review Committee
                    </h3>
                    <p className="text-xs text-stone-600">
                      Our trade credentials team reviewed your initial submission and requires the following clarification before completing verification.
                    </p>
                  </div>
                </div>

                {application.adminNotes && (
                  <div className="bg-white border border-amber-200 rounded-md p-4 text-xs text-stone-800 leading-relaxed font-sans shadow-xs">
                    <span className="font-semibold text-amber-900 block mb-1">
                      Message from Knotiq Credentials Committee:
                    </span>
                    <p className="whitespace-pre-wrap">{application.adminNotes}</p>
                  </div>
                )}

                <form onSubmit={handleInfoSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="responseNotes" className="text-xs font-semibold text-stone-800">
                      Your Response & Clarifications
                    </Label>
                    <Textarea
                      id="responseNotes"
                      rows={4}
                      placeholder="Explain requested details regarding your business registration, resale operations, or commercial portfolio..."
                      value={responseNotes}
                      onChange={(e) => setResponseNotes(e.target.value)}
                      className="bg-white text-xs leading-relaxed"
                    />
                  </div>

                  {/* Document Uploader */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-stone-800">
                      Attach Supplementary Documents (Optional)
                    </Label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={uploadDocType}
                        onChange={(e) => setUploadDocType(e.target.value as any)}
                        className="text-xs border border-stone-300 rounded-md bg-white px-3 py-2 text-stone-700"
                      >
                        <option value="BUSINESS_REGISTRATION">Business Registration (Trade License)</option>
                        <option value="TAX_CERTIFICATE">Tax / VAT / GST / EIN Certificate</option>
                        <option value="RESALE_CERTIFICATE">Resale Certificate (US)</option>
                        <option value="TRADE_LICENSE">Trade Chamber / Professional License</option>
                        <option value="PORTFOLIO">Design Portfolio / Lookbook</option>
                        <option value="OTHER">Other Supplementary Document</option>
                      </select>

                      <label className="cursor-pointer inline-flex items-center justify-center px-4 py-2 border border-stone-300 rounded-md shadow-xs text-xs font-medium text-stone-700 bg-white hover:bg-stone-50 transition-colors">
                        <Upload className="w-3.5 h-3.5 mr-2 text-stone-500" />
                        <span>{isUploading ? "Uploading..." : "Select Files (Max 10MB)"}</span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          className="sr-only"
                          onChange={handleFileUpload}
                          disabled={isUploading}
                        />
                      </label>
                    </div>

                    {uploadedDocs.length > 0 && (
                      <div className="space-y-1 pt-2">
                        {uploadedDocs.map((doc, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs bg-white px-3 py-1.5 rounded border border-stone-200"
                          >
                            <span className="truncate max-w-xs">{doc.fileName}</span>
                            <span className="text-[10px] text-stone-400">
                              {(doc.fileSize / 1024).toFixed(0)} KB &bull; {doc.documentType}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isPending || isUploading}
                    className="bg-amber-800 hover:bg-amber-900 text-white text-xs uppercase tracking-wider py-2.5 h-10 w-full sm:w-auto px-6"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                        Submitting Response...
                      </>
                    ) : (
                      "Submit Supplementary Information"
                    )}
                  </Button>
                </form>
              </div>
            )}

            {/* Approved Decision Card */}
            {isApproved && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 sm:p-8 space-y-4 text-emerald-950">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl text-stone-900">
                      Welcome to Knotiq Rugs Haute Loom Atelier
                    </h3>
                    <p className="text-xs text-stone-600">
                      Your trade credentials have been approved and your confidential partner pricing is unlocked.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-emerald-200 rounded-md p-4 text-xs text-stone-700 space-y-2">
                  <p>
                    Your trade activation invitation and login link have been dispatched to your verified business email. You may also access the portal directly using your registered credentials.
                  </p>
                  <div className="pt-2">
                    <Button size="sm" asChild className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5">
                      <Link href="/login">
                        <span>Access Trade Portal</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Uploaded Documents List */}
            <div className="bg-white border border-stone-200 rounded-lg p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Submitted Verification Documents ({application.documents.length})
              </h3>

              {application.documents.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No verification documents attached.</p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {application.documents.map((doc) => (
                    <div key={doc.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-stone-400 shrink-0" />
                        <div className="truncate">
                          <p className="font-medium text-stone-800 truncate">{doc.fileName}</p>
                          <p className="text-[10px] text-stone-400">
                            {doc.documentType.replace(/_/g, " ")} &bull;{" "}
                            {(doc.fileSize / 1024).toFixed(0)} KB &bull; Uploaded{" "}
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-stone-100 text-stone-600">
                        {doc.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Concierge Assistance Footer */}
            <div className="bg-stone-100 border border-stone-200 rounded-lg p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-600">
              <div>
                <p className="font-semibold text-stone-800">Need Immediate Assistance?</p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Connect with our Dubai & New York trade concierge team via WhatsApp or email.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href="https://wa.me/971544829117"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded bg-white border border-stone-300 text-stone-800 hover:bg-stone-50 transition-colors flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp Concierge</span>
                </a>
                <a
                  href="mailto:concierge@knotiqrugs.com"
                  className="px-3 py-1.5 rounded bg-white border border-stone-300 text-stone-800 hover:bg-stone-50 transition-colors flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-stone-600" />
                  <span>Email Committee</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
