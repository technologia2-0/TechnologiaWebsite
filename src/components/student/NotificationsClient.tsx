"use client";

import * as React from "react";
import { Bell, CheckCheck, Check } from "lucide-react";
import {
  markNotificationReadAction,
  markAllNotificationsReadAction,
} from "@/app/dashboard/notifications/actions";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export interface StudentNotificationItem {
  recipientId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string | null;
}

export function NotificationsClient({ items }: { items: StudentNotificationItem[] }) {
  const [busy, setBusy] = React.useState<string | null>(null);
  const unreadCount = items.filter((i) => !i.isRead).length;

  const handleMarkOne = async (id: string) => {
    setBusy(id);
    await markNotificationReadAction(id);
    setBusy(null);
  };

  const handleMarkAll = async () => {
    setBusy("all");
    await markAllNotificationsReadAction();
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#303030] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Notifications
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            {unreadCount} unread alert{unreadCount === 1 ? "" : "s"} across your events & announcements.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll} disabled={busy === "all"}>
            <CheckCheck className="h-4 w-4" />
            {busy === "all" ? "Marking..." : "Mark All Read"}
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No Notifications Yet"
          description="Registration confirmations, schedule updates, and result alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.recipientId}
              className={`rounded-2xl border p-5 transition-colors ${
                item.isRead
                  ? "border-[#303030] bg-[#151515]"
                  : "border-[#C62828]/60 bg-[#1D1D1D] crimson-glow-border"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        item.type === "urgent"
                          ? "crimson"
                          : item.type === "success"
                          ? "success"
                          : "default"
                      }
                      className="uppercase"
                    >
                      {item.type}
                    </Badge>
                    {!item.isRead && <Badge variant="crimson">Unread</Badge>}
                    <span className="text-xs text-[#71717A]">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white">{item.title}</h2>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{item.message}</p>
                </div>

                {!item.isRead && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === item.recipientId}
                    onClick={() => handleMarkOne(item.recipientId)}
                    className="shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {busy === item.recipientId ? "..." : "Mark Read"}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
