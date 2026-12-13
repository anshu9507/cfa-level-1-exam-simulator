import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./simulator.css";

export const metadata: Metadata = {
  title: "Level I Exam Lab",
  description: "Practice Level I finance questions and review your pacing and mistakes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
