import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Daily Muse™ — A Writing Companion for Self-Discovery",
  description: "A daily writing and self-discovery platform. Guided journaling with AI-powered reflective questioning.",
  openGraph: {
    title: "The Daily Muse™",
    description: "A Writing Companion for Self-Discovery",
    siteName: "The Daily Muse",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F5F0E8] text-[#3B2F1E]">
        {children}
      </body>
    </html>
  );
}
