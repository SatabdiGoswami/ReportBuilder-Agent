import { ReportDetailPageContent } from "@/features/reports/components/report-detail-page";

type Props = { params: Promise<{ id: string }> };

export default async function ReportDetailPage({ params }: Props) {
  const { id } = await params;
  return <ReportDetailPageContent reportId={id} />;
}
