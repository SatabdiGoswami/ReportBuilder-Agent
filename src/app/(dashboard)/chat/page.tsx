import { Suspense } from "react";

import { ChatPageContent } from "@/features/chat/components/chat-page";
import { Skeleton } from "@/components/ui";

export const metadata = {
  title: "Report Chat",
};

export default function ChatPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <ChatPageContent />
    </Suspense>
  );
}
