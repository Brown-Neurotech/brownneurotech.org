import type { Metadata } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import BootScript from "@/components/BootScript";
import Loader from "@/components/Loader";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const NAME = "Brown Neurotech";
const DESCRIPTION =
  "Brown Neurotech is a student-run organization exploring neurotechnology and brain-computer interfaces through hands-on projects, workshops, and conversations with the people building the field.";

export const metadata: Metadata = {
  title: { default: NAME, template: `%s · ${NAME}` },
  description: DESCRIPTION,
  metadataBase: new URL("https://brownneurotech.org"),
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: NAME,
    title: NAME,
    description: DESCRIPTION,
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
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-sm focus:bg-cobalt focus:px-4 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <Loader />
        <Navbar />
        <main
          id="main"
          tabIndex={-1}
          className="flex flex-1 flex-col outline-none"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
