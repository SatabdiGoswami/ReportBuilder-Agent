"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";

import { PageHeader } from "@/components/common";
import { Button, Input, Skeleton } from "@/components/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CURRENCY_OPTIONS, TONE_OPTIONS } from "@/features/upload/config/constants";
import { apiGet, apiPatch } from "@/lib/api/fetch";
import type { Profile } from "@/types/database";

export function SettingsPageContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiGet<{ profile: Profile }>("/api/settings")
      .then((r) => setProfile(r.profile))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleSave() {
    if (!profile) return;
    setIsSaving(true);
    try {
      const res = await apiPatch<{ profile: Profile }>("/api/settings", {
        name: profile.name,
        companyName: profile.company_name,
        brandColor: profile.brand_color,
        timezone: profile.timezone,
        defaultCurrency: profile.default_currency,
        defaultTone: profile.default_tone,
        defaultTemplate: profile.default_template,
      });
      setProfile(res.profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>;
  }

  if (!profile) return null;

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader title="Settings" description="Manage your profile and default report preferences." />

      <div className="glass-panel max-w-2xl space-y-6 rounded-2xl p-6">
        <div>
          <label className="text-sm font-medium">Name</label>
          <Input className="mt-1.5" value={profile.name ?? ""} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Company Name</label>
          <Input className="mt-1.5" value={profile.company_name ?? ""} onChange={(e) => setProfile({ ...profile, company_name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Brand Color</label>
          <Input className="mt-1.5" type="color" value={profile.brand_color ?? "#6366f1"} onChange={(e) => setProfile({ ...profile, brand_color: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Timezone</label>
          <Input className="mt-1.5" value={profile.timezone ?? "UTC"} onChange={(e) => setProfile({ ...profile, timezone: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Default Currency</label>
          <Select value={profile.default_currency ?? "USD"} onValueChange={(v) => setProfile({ ...profile, default_currency: v })}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>{CURRENCY_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium">Default Tone</label>
          <Select value={profile.default_tone ?? "professional"} onValueChange={(v) => setProfile({ ...profile, default_tone: v })}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>{TONE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button onClick={() => void handleSave()} disabled={isSaving}>
          {isSaving ? "Saving..." : saved ? "Saved!" : "Save Settings"}
        </Button>
      </div>
    </m.div>
  );
}
