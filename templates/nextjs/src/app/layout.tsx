import type { Metadata } from "next";
import type { ReactNode } from "react";
import { themeScript } from "../theme";
import "../styles.css";

export const metadata: Metadata = {
  title: "Zenos + Next.js Starter Template",
  description: "Build with Zenos UI, Next.js, and React.",
  icons: { icon: "/zenos.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
