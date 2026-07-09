import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Profile, Subscription } from "@/types/database";

export class ProfileRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getById(userId: string): Promise<Profile | null> {
    const { data, error } = await this.supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async update(userId: string, input: Partial<Profile>): Promise<Profile> {
    const { data, error } = await this.supabase
      .from("profiles")
      .update(input)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export class SubscriptionRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getByUserId(userId: string): Promise<Subscription | null> {
    const { data, error } = await this.supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async getByStripeCustomerId(customerId: string): Promise<Subscription | null> {
    const { data, error } = await this.supabase
      .from("subscriptions")
      .select("*")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async getRemainingReports(userId: string): Promise<number> {
    const sub = await this.getByUserId(userId);
    if (!sub) return 0;
    return Math.max(0, sub.monthly_limit - sub.reports_used);
  }

  async updateFromStripe(
    userId: string,
    input: Partial<Subscription>,
  ): Promise<Subscription> {
    const { data, error } = await this.supabase
      .from("subscriptions")
      .update(input)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async listInvoices(userId: string) {
    const { data, error } = await this.supabase
      .from("billing_invoices")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(24);
    if (error) throw error;
    return data ?? [];
  }

  async upsertInvoice(
    userId: string,
    invoice: {
      stripe_invoice_id: string;
      stripe_customer_id?: string;
      amount_due: number;
      amount_paid: number;
      currency: string;
      status: string;
      invoice_pdf_url?: string;
      hosted_invoice_url?: string;
      period_start?: string;
      period_end?: string;
    },
  ) {
    const { data, error } = await this.supabase
      .from("billing_invoices")
      .upsert({ user_id: userId, ...invoice }, { onConflict: "stripe_invoice_id" })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export class FileRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async create(
    userId: string,
    input: {
      clientId?: string;
      fileName: string;
      fileSize: number;
      storagePath: string;
      extension: string;
      rowCount?: number;
      columnCount?: number;
      mimeType?: string;
    },
  ) {
    const { data, error } = await this.supabase
      .from("uploaded_files")
      .insert({
        user_id: userId,
        client_id: input.clientId ?? null,
        file_name: input.fileName,
        file_size: input.fileSize,
        storage_path: input.storagePath,
        extension: input.extension,
        row_count: input.rowCount ?? 0,
        column_count: input.columnCount ?? 0,
        mime_type: input.mimeType ?? null,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getSignedUrl(storagePath: string, expiresIn = 3600): Promise<string> {
    const { data, error } = await this.supabase.storage
      .from("uploads")
      .createSignedUrl(storagePath, expiresIn);

    if (error) throw error;
    return data.signedUrl;
  }

  async uploadFile(userId: string, file: File, fileId: string): Promise<string> {
    const path = `${userId}/${fileId}/${file.name}`;
    const { error } = await this.supabase.storage
      .from("uploads")
      .upload(path, file, { upsert: true });

    if (error) throw error;
    return path;
  }
}

export class TemplateRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async list(userId?: string) {
    let query = this.supabase
      .from("report_templates")
      .select("*")
      .order("name", { ascending: true });

    if (userId) {
      query = query.or(`is_system.eq.true,user_id.eq.${userId}`);
    } else {
      query = query.eq("is_system", true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }

  async getBySlug(slug: string) {
    const { data, error } = await this.supabase
      .from("report_templates")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async search(query: string, limit = 5) {
    const { data, error } = await this.supabase
      .from("report_templates")
      .select("*")
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  }
}
