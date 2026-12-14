import { HelpPopup } from "@/components/HelpPopup";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export function AppChrome({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div className={light ? "page-light" : "site-shell"}>
      <SiteHeader />
      {children}
      <HelpPopup />
      <SiteFooter />
    </div>
  );
}
