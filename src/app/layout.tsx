import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CustomCursor } from "@/components/CustomCursor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zango — Shared rides",
  description: "Zango shared rides.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <CustomCursor />
      </body>
    </html>
  );
}
