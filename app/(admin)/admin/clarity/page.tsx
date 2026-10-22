import {
    ExternalLink,
    MousePointerClick,
    Eye,
    Layers,
    Gauge,
    ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function ClarityPage() {
    const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "z1lp1q9x3h";

    const features = [
        {
            icon: MousePointerClick,
            title: "Session Recordings",
            desc: "Watch real user sessions to understand behavior patterns and pain points.",
            gradient: "from-violet-500 to-purple-600",
        },
        {
            icon: Eye,
            title: "Heatmaps",
            desc: "Visualize where users click, scroll, and spend the most time on each page.",
            gradient: "from-rose-500 to-pink-600",
        },
        {
            icon: Layers,
            title: "Scroll Maps",
            desc: "See how far users scroll on your pages and where they drop off.",
            gradient: "from-amber-500 to-orange-600",
        },
        {
            icon: Gauge,
            title: "Performance Insights",
            desc: "Identify slow-loading pages, JavaScript errors, and user frustration signals.",
            gradient: "from-emerald-500 to-teal-600",
        },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex items-end justify-between">
                <div>
                    <h2 className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
                        Microsoft Clarity
                    </h2>
                    <p className="text-stone-500 mt-1 text-sm">
                        User behavior analytics — heatmaps, session recordings & insights
                    </p>
                </div>
            </div>

            {/* Status Card */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-violet-500 to-indigo-600" />
                <div className="p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
                    <div className="p-4 rounded-2xl bg-violet-500/10">
                        <svg className="w-8 h-8 text-violet-600" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-stone-900">
                                {clarityProjectId ? "Clarity is Active" : "Clarity Setup Required"}
                            </h3>
                            {clarityProjectId ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Connected
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-bold rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200/60">
                                    Not Connected
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-stone-500 max-w-xl">
                            {clarityProjectId
                                ? `Project ID: ${clarityProjectId} — Clarity is tracking user sessions on your website.`
                                : "Add your Clarity Project ID to the .env file as NEXT_PUBLIC_CLARITY_PROJECT_ID to start tracking."}
                        </p>
                    </div>
                    <Link
                        href={
                            clarityProjectId
                                ? `https://clarity.microsoft.com/projects/view/${clarityProjectId}/dashboard`
                                : "https://clarity.microsoft.com"
                        }
                        target="_blank"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-xl hover:bg-stone-800 transition-colors shadow-sm shrink-0"
                    >
                        Open Clarity Dashboard
                        <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>

            {/* Features Grid */}
            <div className="grid gap-5 sm:grid-cols-2">
                {features.map((feat, i) => {
                    const Icon = feat.icon;
                    return (
                        <div key={i} className="group bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                            <div className={`h-1 w-full bg-gradient-to-r ${feat.gradient}`} />
                            <div className="p-6">
                                <div className="p-2.5 rounded-xl bg-stone-50 w-fit mb-4">
                                    <Icon className="w-5 h-5 text-stone-600" />
                                </div>
                                <h3 className="font-semibold text-stone-900 text-base mb-1.5">{feat.title}</h3>
                                <p className="text-sm text-stone-500 leading-relaxed">{feat.desc}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* How to Access */}
            <div className="bg-stone-50 rounded-2xl border border-stone-200 p-6">
                <h3 className="font-serif text-base font-semibold text-stone-800 mb-4">How to view Clarity data</h3>
                <div className="space-y-3 text-sm text-stone-600">
                    <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-stone-200 text-stone-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                        <p>Go to <Link href="https://clarity.microsoft.com" target="_blank" className="text-indigo-600 hover:underline">clarity.microsoft.com</Link> and sign in</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-stone-200 text-stone-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                        <p>Create a project for your website and copy the <strong>Project ID</strong></p>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-stone-200 text-stone-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                        <p>Paste in your <code className="px-1.5 py-0.5 bg-stone-200 rounded text-xs font-mono">.env</code> file as <code className="px-1.5 py-0.5 bg-stone-200 rounded text-xs font-mono">NEXT_PUBLIC_CLARITY_PROJECT_ID=your_project_id</code></p>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-stone-200 text-stone-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">4</span>
                        <p>View heatmaps, recordings, and insights directly from the Clarity dashboard</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
