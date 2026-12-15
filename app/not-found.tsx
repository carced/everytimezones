import Link from "next/link";
import { AppChrome } from "@/components/AppChrome";

export default function NotFound() {
  return (
    <AppChrome light>
      <main className="page-content">
        <h1>Page not found</h1>
        <p>
          That page is not available. Return to the <Link href="/">time zone timeline</Link>.
        </p>
      </main>
    </AppChrome>
  );
}
