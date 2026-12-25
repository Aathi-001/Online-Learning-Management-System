import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Toaster } from "@/components/ui/Toaster";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Evalyn | Online Learning Management System",
    template: "%s | Evalyn",
  },
  description:
    "Browse courses, learn from video and PDF lessons, and track your progress.",
  icons: { icon: { url: "/favicon.png", type: "image/png" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-slate-50 font-sans text-slate-700">
        <SiteHeader />
        <main className="mx-auto w-full max-w-page flex-1 px-4 py-10 has-data-wide:max-w-[1440px] has-data-wide:pt-4 sm:px-6 sm:has-data-wide:pt-5">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
