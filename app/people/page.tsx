import type { Metadata } from "next";
import { AppChrome } from "@/components/AppChrome";
import { PeopleApp } from "@/components/PeopleApp";

export const metadata: Metadata = {
  title: "People by time zone",
  description: "Keep a local list of people and see the current time where each person is.",
  alternates: { canonical: "/people" },
};

export default function PeoplePage() {
  return (
    <AppChrome>
      <main>
        <PeopleApp />
      </main>
    </AppChrome>
  );
}
