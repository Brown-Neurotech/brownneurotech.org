import type { Metadata } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import BootScript from "@/components/loader/BootScript";
import Loader from "@/components/loader/Loader";
import { SITE } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <BootScript />
        <noscript>
          <style>{".boot-loader{display:none}"}</style>
        </noscript>
      </head>
      {/* Column layout keeps the footer at the bottom of the viewport on short pages. */}
      <body className="flex min-h-svh flex-col font-sans lowercase">
        <Loader />
        <Navbar />
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
