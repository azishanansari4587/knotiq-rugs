"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  FileText,
  Package,
  CreditCard,
  PackageCheck,
  Clock,
  MessageSquare,
  Sparkles,
  ExternalLink,
  X,
} from "lucide-react";
import {
  getTradeNotifications,
  markTradeNotificationAsRead,
  markAllTradeNotificationsAsRead,
  TradeNotificationItem,
} from "@/actions/trade-notifications";
import { generateWhatsAppDeepLink } from "@/lib/trade-whatsapp";

interface TradeNotificationBellProps {
  companyName?: string;
  buyerName?: string;
}

export function TradeNotificationBell({
  companyName,
  buyerName,
}: TradeNotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<TradeNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const popoverRef = useRef<HTMLDivElement>(null);

  // Load notifications from server
  const fetchNotifications = async () => {
    try {
      const data = await getTradeNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 45s for updates while active in portal
    const interval = setInterval(fetchNotifications, 45000);
    return () => clearInterval(interval);
  }, []);

  // Handle outside click & escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      fetchNotifications();
    }
  };

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    await markTradeNotificationAsRead(id);
  };

  const handleMarkAllAsRead = async () => {
    setLoading(true);
    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      await markAllTradeNotificationsAsRead();
    } finally {
      setLoading(false);
    }
  };

  // Dedicated Account Manager WhatsApp Link
  const waInfo = generateWhatsAppDeepLink({
    companyName: companyName || "Knotiq Partner",
    buyerName: buyerName || "Trade Client",
    context: { type: "GENERAL" },
  });

  // Filter items
  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "UNREAD") return !n.isRead;
    if (activeFilter === "ORDERS") return ["ORDER", "QUOTE", "MILESTONE"].includes(n.category);
    if (activeFilter === "FINANCE") return ["INVOICE", "HOLD"].includes(n.category);
    if (activeFilter === "SAMPLES") return ["MEMO"].includes(n.category);
    return true;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "QUOTE":
        return <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "ORDER":
      case "MILESTONE":
        return <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "INVOICE":
        return <CreditCard className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case "MEMO":
        return <PackageCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case "HOLD":
        return <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case "MESSAGE":
        return <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-stone-500" />;
    }
  };

  const formatRelativeTime = (dateInput: Date | string) => {
    const date = new Date(dateInput);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="relative inline-block" ref={popoverRef}>
      {/* Trigger Bell Button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="relative p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus:outline-hidden focus:ring-2 focus:ring-stone-400 dark:focus:ring-stone-600"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span
            className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-amber-600 rounded-full border-2 border-white dark:border-stone-900 shadow-xs animate-pulse"
            aria-live="polite"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150"
          role="dialog"
          aria-label="Notification Center"
        >
          {/* Header */}
          <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-950/40">
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                Atelier Alerts
              </h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={loading}
                  className="text-[11px] font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors flex items-center gap-1"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Mark all read</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto text-[11px] font-medium no-scrollbar">
            {[
              { id: "ALL", label: "All" },
              { id: "UNREAD", label: `Unread (${unreadCount})` },
              { id: "ORDERS", label: "Orders & Quotes" },
              { id: "FINANCE", label: "Invoices" },
              { id: "SAMPLES", label: "Memos" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-colors ${
                  activeFilter === tab.id
                    ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 font-semibold"
                    : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200 bg-stone-100 dark:bg-stone-800/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto flex-1 divide-y divide-stone-100 dark:divide-stone-800/60 max-h-96">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <Sparkles className="w-8 h-8 mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                <p className="text-xs font-serif font-medium text-stone-800 dark:text-stone-200">
                  You are all caught up
                </p>
                <p className="text-[11px] text-stone-400 mt-1">
                  No notifications matching your filter.
                </p>
              </div>
            ) : (
              filteredNotifications.map((notification) => {
                const isUnread = !notification.isRead;
                const content = (
                  <div
                    className={`p-3.5 flex items-start gap-3 transition-colors ${
                      isUnread
                        ? "bg-amber-50/40 dark:bg-amber-950/15 hover:bg-amber-50/70 dark:hover:bg-amber-950/25"
                        : "hover:bg-stone-50 dark:hover:bg-stone-800/40"
                    }`}
                  >
                    {/* Icon Column */}
                    <div className="mt-0.5 p-2 rounded-lg bg-white dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700/80 shadow-2xs shrink-0">
                      {getCategoryIcon(notification.category)}
                    </div>

                    {/* Text Column */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <h4
                          className={`text-xs truncate ${
                            isUnread
                              ? "font-semibold text-stone-900 dark:text-stone-100"
                              : "font-medium text-stone-700 dark:text-stone-300"
                          }`}
                        >
                          {notification.title}
                        </h4>
                        <span className="text-[10px] text-stone-400 whitespace-nowrap">
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                        {notification.message}
                      </p>
                      {notification.actionUrl && (
                        <div className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                          <span>View Details</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      )}
                    </div>

                    {/* Mark single as read button */}
                    {isUnread && (
                      <button
                        type="button"
                        onClick={(e) => handleMarkAsRead(notification.id, e)}
                        className="mt-0.5 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 shrink-0"
                        title="Mark as read"
                        aria-label="Mark notification as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );

                return notification.actionUrl ? (
                  <Link
                    key={notification.id}
                    href={notification.actionUrl}
                    onClick={() => {
                      if (!notification.isRead) {
                        handleMarkAsRead(notification.id);
                      }
                      setIsOpen(false);
                    }}
                    className="block focus:outline-hidden"
                  >
                    {content}
                  </Link>
                ) : (
                  <div key={notification.id}>{content}</div>
                );
              })
            )}
          </div>

          {/* Account Manager WhatsApp Deep Link Footer */}
          <div className="p-3 bg-stone-50 dark:bg-stone-950/80 border-t border-stone-100 dark:border-stone-800">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[9px] uppercase font-bold tracking-wider text-stone-400 block">
                  Dedicated Concierge
                </span>
                <span className="text-xs font-serif font-medium text-stone-900 dark:text-stone-100 truncate block">
                  {waInfo.managerName}
                </span>
              </div>
              <a
                href={waInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white bg-[#25D366] hover:bg-[#20ba59] transition-colors shadow-xs shrink-0"
              >
                <span>WhatsApp</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
