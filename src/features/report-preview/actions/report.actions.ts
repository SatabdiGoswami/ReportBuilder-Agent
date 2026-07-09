"use server";

import { revalidatePath } from "next/cache";

export async function invalidateReportPreview(): Promise<void> {
  revalidatePath("/report-preview");
}
