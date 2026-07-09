"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";

import { Button } from "@/components/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";
import { apiGet, apiPatch } from "@/lib/api/fetch";
import type { Notification } from "@/types/database";
import { cn } from "@/utils";

type NotificationsResponse = {
  notifications: Notification[];
  unreadCount: number;
};

export function NotificationCenter() {
  const [data, setData] = useState<NotificationsResponse | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(() => {
    apiGet<NotificationsResponse>("/api/notifications")
      .then(setData)
      .catch(() => setData({ notifications: [], unreadCount: 0 }));
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 60_000);
    return () => clearInterval(interval);
  }, [load]);

  async function markAllRead() {
    await apiPatch("/api/notifications", { markAllRead: true });
    load();
  }

  async function markRead(id: string) {
    await apiPatch("/api/notifications", { notificationId: id });
    load();
  }

  const unread = data?.unreadCount ?? 0;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ring-2 ring-background">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          Notifications
          {unread > 0 && (
            <button
              type="button"
              className="text-xs font-normal text-primary hover:underline"
              onClick={() => void markAllRead()}
            >
              Mark all read
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {!data?.notifications.length ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            No notifications yet
          </p>
        ) : (
          data.notifications.slice(0, 8).map((n) => (
            <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-1 p-3" asChild>
              <Link
                href={n.link ?? "#"}
                onClick={() => { if (!n.read_at) void markRead(n.id); setOpen(false); }}
                className="w-full cursor-pointer"
              >
                <span className={cn("text-sm font-medium", !n.read_at && "text-foreground")}>
                  {n.title}
                </span>
                {n.body && (
                  <span className="line-clamp-2 text-xs text-muted-foreground">{n.body}</span>
                )}
                {!n.read_at && <Check className="sr-only">Unread</Check>}
              </Link>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
