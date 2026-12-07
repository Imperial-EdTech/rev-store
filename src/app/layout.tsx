import type { Metadata } from "next";
import "./globals.css";
import "@/styles/store.css";
import { THEME_BOOT_SCRIPT } from "@/components/theme";
import { Providers } from "./providers";

const siteUrl = "https://revstore.revrica.com";

const title = "RevStore by Revrica | Laptops, Tablets and Computers";
const description =
  "Shop Rev laptops and tablets, plus mini PCs and all-in-one computers for teachers, students and schools, with local support in Nigeria.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Revrica"
  },
  description,
  keywords: [
    "Revrica",
    "RevStore",
    "Rev laptop",
    "laptops in Nigeria",
    "laptops for teachers",
    "school computers Nigeria",
    "tablets for schools"
  ],
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Revrica",
    url: siteUrl
  },
  twitter: {
    card: "summary",
    title,
    description
  },
  alternates: {
    canonical: siteUrl
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
