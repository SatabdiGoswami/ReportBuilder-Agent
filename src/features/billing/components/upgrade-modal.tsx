"use client";

import Link from "next/link";
import { Zap } from "lucide-react";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import type { UsageSnapshot } from "@/services/usage/usage.service";

type UpgradeModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usage?: UsageSnapshot | null;
  message?: string;
};

export function UpgradeModal({ open, onOpenChange, usage, message }: UpgradeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Upgrade your plan
          </DialogTitle>
          <DialogDescription>
            {message ?? "You've reached your monthly report limit. Upgrade to generate more reports."}
          </DialogDescription>
        </DialogHeader>

        {usage && (
          <div className="rounded-xl bg-white/[0.04] p-4 text-sm">
            <p>
              <span className="text-muted-foreground">Plan:</span>{" "}
              <span className="font-medium capitalize">{usage.plan}</span>
            </p>
            <p className="mt-1">
              <span className="text-muted-foreground">Reports used:</span>{" "}
              {usage.reportsUsed} / {usage.monthlyLimit}
            </p>
            <p className="mt-1">
              <span className="text-muted-foreground">Resets:</span>{" "}
              {new Date(usage.periodEnd).toLocaleDateString()}
            </p>
          </div>
        )}

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button asChild className="w-full">
            <Link href="/billing">View plans & upgrade</Link>
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => onOpenChange(false)}>
            Maybe later
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
