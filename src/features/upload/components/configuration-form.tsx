"use client";

import { Controller, useFormContext } from "react-hook-form";

import { Input, Label, Textarea } from "@/components/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";

import {
  CURRENCY_OPTIONS,
  DETAIL_OPTIONS,
  REPORT_TYPE_OPTIONS,
  TONE_OPTIONS,
} from "../config/constants";
import type { ReportConfigFormValues } from "../validations/report-config.schema";

function FormField({
  label,
  htmlFor,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ConfigurationForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ReportConfigFormValues>();

  return (
    <div className="glass-panel rounded-2xl p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight">
          Report Configuration
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize how your AI report will be generated
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Report Type"
          htmlFor="reportType"
          error={errors.reportType?.message}
          className="sm:col-span-2"
        >
          <Controller
            name="reportType"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="reportType" aria-label="Report type">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField
          label="Tone"
          htmlFor="tone"
          error={errors.tone?.message}
        >
          <Controller
            name="tone"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="tone" aria-label="Tone">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  {TONE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField
          label="Detail Level"
          htmlFor="detailLevel"
          error={errors.detailLevel?.message}
        >
          <Controller
            name="detailLevel"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="detailLevel" aria-label="Detail level">
                  <SelectValue placeholder="Select detail level" />
                </SelectTrigger>
                <SelectContent>
                  {DETAIL_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField
          label="Currency"
          htmlFor="currency"
          error={errors.currency?.message}
        >
          <Controller
            name="currency"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="currency" aria-label="Currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField
          label="Client Name"
          htmlFor="clientName"
          error={errors.clientName?.message}
        >
          <Input id="clientName" placeholder="Acme Corporation" {...register("clientName")} />
        </FormField>

        <FormField
          label="Business Name"
          htmlFor="businessName"
          error={errors.businessName?.message}
        >
          <Input id="businessName" placeholder="Acme Corp" {...register("businessName")} />
        </FormField>

        <FormField
          label="Report Period"
          htmlFor="reportPeriod"
          error={errors.reportPeriod?.message}
          className="sm:col-span-2"
        >
          <Input id="reportPeriod" placeholder="Q1 2026, Jan–Mar 2026" {...register("reportPeriod")} />
        </FormField>

        <FormField
          label="Goal of Report"
          htmlFor="goalOfReport"
          error={errors.goalOfReport?.message}
          className="sm:col-span-2"
        >
          <Textarea
            id="goalOfReport"
            placeholder="What should this report help the client understand or decide?"
            rows={3}
            {...register("goalOfReport")}
          />
        </FormField>

        <FormField
          label="Target Audience"
          htmlFor="targetAudience"
          error={errors.targetAudience?.message}
          className="sm:col-span-2"
        >
          <Input
            id="targetAudience"
            placeholder="Executive leadership, marketing team, investors..."
            {...register("targetAudience")}
          />
        </FormField>

        <FormField
          label="Notes for AI"
          htmlFor="notesForAi"
          error={errors.notesForAi?.message}
          className="sm:col-span-2"
        >
          <Textarea
            id="notesForAi"
            placeholder="Optional: specific metrics, comparisons, or focus areas..."
            rows={3}
            {...register("notesForAi")}
          />
        </FormField>
      </div>
    </div>
  );
}
