import { AppChrome } from "@/components/AppChrome";
import { TimelineApp } from "@/components/TimelineApp";

export default function HomePage() {
  return (
    <AppChrome>
      <main>
        <TimelineApp />
      </main>
    </AppChrome>
  );
}
