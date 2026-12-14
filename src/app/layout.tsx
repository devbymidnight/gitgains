import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitGains — Workout studio",
  description: "Track your gym progress like it's Git. A local-first gym widget proof of concept by DevByMidnight.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
