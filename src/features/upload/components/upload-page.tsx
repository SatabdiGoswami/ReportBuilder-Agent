"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { m } from "framer-motion";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { PageHeader } from "@/components/common";
import { apiPost } from "@/lib/api/fetch";

import { ConfigurationForm } from "./configuration-form";
import { FileSummaryCard } from "./file-summary-card";
import { GenerateButton } from "./generate-button";
import { UploadCard } from "./upload-card";
import { useFileUpload } from "../hooks/use-file-upload";
import {
  defaultReportConfigValues,
  reportConfigSchema,
  type ReportConfigFormValues,
} from "../validations/report-config.schema";
import { saveWorkflowState } from "../utils/workflow-storage";

export function UploadPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateSlug = searchParams.get("template");
  const upload = useFileUpload();

  const form = useForm<ReportConfigFormValues>({
    resolver: zodResolver(reportConfigSchema),
    defaultValues: defaultReportConfigValues,
    mode: "onChange",
  });

  const { formState } = form;
  const isFormValid = formState.isValid;
  const hasFile = Boolean(upload.file && upload.summary && upload.cleanDataset);
  const canGenerate = hasFile && isFormValid && !upload.isUploading;

  async function handleGenerate() {
    if (!upload.file || !upload.summary) return;

    form.handleSubmit(async (config) => {
      let uploadedFileId: string | undefined;

      try {
        const formData = new FormData();
        formData.append("file", upload.file!);
        formData.append("rowCount", String(upload.summary!.rows));
        formData.append("columnCount", String(upload.summary!.columns));
        const res = await apiPost<{ file: { id: string } }>("/api/files/upload", formData);
        uploadedFileId = res.file.id;
      } catch {
        // Continue without storage if upload fails (e.g. bucket not configured)
      }

      saveWorkflowState(
        {
          fileName: upload.file!.name,
          fileSize: upload.file!.size,
          fileSummary: upload.summary!,
          config,
          uploadedFileId,
          templateSlug: templateSlug ?? undefined,
        },
        upload.cleanDataset ?? undefined,
      );
      router.push("/processing");
    })();
  }
  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <PageHeader
        title="Generate AI Report"
        description="Upload your CSV or Excel file and let AI generate a professional client-ready report."
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <UploadCard {...upload} />

          <FormProvider {...form}>
            <ConfigurationForm />
          </FormProvider>

          <GenerateButton
            disabled={!canGenerate}
            onClick={() => void handleGenerate()}
          />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <FileSummaryCard
              summary={upload.summary}
              isLoading={upload.isUploading}
            />
          </div>
        </div>
      </div>
    </m.div>
  );
}
