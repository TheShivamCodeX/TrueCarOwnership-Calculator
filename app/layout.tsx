import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TCO Calculator — Know the True Cost of Car Ownership in India",
    template: "%s | TCO Calculator",
  },
  description:
    "Calculate the real 5-year cost of owning any Indian car. Includes depreciation, fuel, EMI, insurance & maintenance with interactive charts. Compare any two cars head-to-head.",
  keywords: [
    "TCO calculator",
    "total cost of ownership",
    "car cost India",
    "vehicle calculator India",
    "car loan EMI",
    "car depreciation",
    "best car India",
    "car comparison India",
  ],
  openGraph: {
    title: "TCO Calculator — Know the True Cost of Your Next Car",
    description:
      "See where your money really goes — depreciation, fuel, EMI, insurance & maintenance over 5 years. Built for Indian car buyers.",
    type: "website",
    siteName: "TCO Calculator",
  },
  twitter: {
    card: "summary_large_image",
    title: "TCO Calculator — True Vehicle Cost Over 5 Years",
    description:
      "Discover the real cost of owning any Indian car with interactive charts and real-time calculations.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
