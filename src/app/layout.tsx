import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DiffChecker - Compare Text & Code Online | Free Diff Tool",
    template: "%s | DiffChecker",
  },
  description:
    "Free online diff checker tool to compare text, code, and files. Get accurate side-by-side comparisons with inline highlighting for additions and deletions. Perfect for developers, writers, and teams.",
  keywords: [
    "diff checker",
    "text comparison",
    "code diff",
    "compare files",
    "online diff tool",
    "text diff",
    "compare code",
    "side by side comparison",
    "code comparison tool",
    "file diff",
    "merge tool",
    "git diff",
    "developer tools",
    "free diff tool",
  ],
  authors: [{ name: "DiffChecker" }],
  creator: "DiffChecker",
  publisher: "DiffChecker",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "DiffChecker",
    title: "DiffChecker - Compare Text & Code Online | Free Diff Tool",
    description:
      "Free online diff checker tool to compare text, code, and files. Get accurate side-by-side comparisons with inline highlighting.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DiffChecker - Compare Text & Code Online",
    description:
      "Free online diff checker tool to compare text, code, and files. Perfect for developers.",
    creator: "@diffchecker",
  },
  category: "Developer Tools",
  classification: "Development Tools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
