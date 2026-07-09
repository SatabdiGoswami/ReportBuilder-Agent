import { AlertCircle, CheckCircle2 } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui";
import { cn } from "@/utils";

type AuthErrorAlertProps = {
  message?: string | null;
  variant?: "error" | "success";
  className?: string;
};

export function AuthErrorAlert({
  message,
  variant = "error",
  className,
}: AuthErrorAlertProps) {
  if (!message) return null;

  const isSuccess = variant === "success";

  return (
    <Alert
      variant={isSuccess ? "success" : "destructive"}
      className={cn("mb-4", className)}
    >
      {isSuccess ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <AlertCircle className="h-4 w-4" />
      )}
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
