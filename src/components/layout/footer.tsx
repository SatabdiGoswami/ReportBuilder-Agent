import { siteConfig } from "@/lib/config/site";
import { cn } from "@/utils";

type FooterProps = {
  className?: string;
};

export function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn("border-t bg-muted/40 py-6 md:py-8", className)}
    >
      <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
        <p className="text-center text-sm text-muted-foreground md:text-left">
          &copy; {new Date().getFullYear()} {siteConfig.name}. All rights
          reserved.
        </p>
        <p className="text-sm text-muted-foreground">
          Built with Next.js 15 &amp; shadcn/ui
        </p>
      </div>
    </footer>
  );
}
