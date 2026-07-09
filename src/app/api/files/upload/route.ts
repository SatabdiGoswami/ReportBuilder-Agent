import { randomUUID } from "crypto";

import { createServerSupabaseClient } from "@/services/supabase/server";
import { FileRepository } from "@/repositories";
import { UsageService, UsageLimitError } from "@/services/usage/usage.service";
import { isAllowedMimeType, sanitizeFilename } from "@/lib/security/sanitize";

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const clientId = formData.get("clientId") as string | null;
  const rowCount = Number(formData.get("rowCount") ?? 0);
  const columnCount = Number(formData.get("columnCount") ?? 0);

  if (!file) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  if (file.type && !isAllowedMimeType(file.type)) {
    return Response.json({ error: "File type not allowed" }, { status: 400 });
  }

  try {
    const usageService = new UsageService(supabase);
    await usageService.assertCanUpload(user.id, file.size);
  } catch (err) {
    if (err instanceof UsageLimitError) {
      return Response.json(
        { error: err.message, code: err.code, usage: err.usage, upgrade: true },
        { status: 402 },
      );
    }
    throw err;
  }

  const fileId = randomUUID();
  const safeName = sanitizeFilename(file.name);
  const repo = new FileRepository(supabase);
  const uploadFile = new File([await file.arrayBuffer()], safeName, { type: file.type });
  const storagePath = await repo.uploadFile(user.id, uploadFile, fileId);

  const extension = file.name.includes(".")
    ? `.${file.name.split(".").pop()?.toLowerCase()}`
    : "";

  const record = await repo.create(user.id, {
    clientId: clientId ?? undefined,
    fileName: safeName,
    fileSize: file.size,
    storagePath,
    extension,
    rowCount,
    columnCount,
    mimeType: file.type,
  });

  return Response.json({ file: record }, { status: 201 });
}
