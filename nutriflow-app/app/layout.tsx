import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/toast";
import { ThemeProvider } from "@/context/ThemeContext";
import { LangProvider } from "@/context/LangContext";
import NextTopLoader from "nextjs-toploader";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://nutriflow.com'),
  title: {
    default: "NutriFlow — Nutrition and training with an AI coach",
    template: "%s | NutriFlow"
  },
  description: "Log meals and workouts, track calories and macros against your goal, and get advice from an AI coach that knows your day.",
  keywords: ["nutrition", "calorie tracker", "macros", "fitness", "AI coach", "meal log"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "NutriFlow — Nutrition and training with an AI coach",
    description: "Log meals and workouts, track calories and macros against your goal, and get advice from an AI coach that knows your day.",
    siteName: "NutriFlow",
    images: [{
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "NutriFlow Dashboard",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NutriFlow — Nutrition and training with an AI coach",
    description: "Calories, macros and workouts in one place, with an AI coach.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsensePublisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
  const isAdsenseEnabled = adsensePublisherId && adsensePublisherId !== 'ca-pub-XXXXXXXXXXXXXX';

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Google AdSense Script optimizado para Next.js */}
        {isAdsenseEnabled && (
          <Script
            id="adsense-script"
            strategy="lazyOnload"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsensePublisherId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body
        className="min-h-full flex flex-col font-sans bg-canvas text-ink"
        suppressHydrationWarning
      >
        <NextTopLoader
            color="#2E7D3A"
            initialPosition={0.08}
            crawlSpeed={200}
            height={3}
            crawl={true}
            showSpinner={false}
            easing="ease"
            speed={200}
            shadow={false}
            zIndex={1600}
          />
          <ToastProvider>
            <ThemeProvider>
              <LangProvider>
                <AuthProvider>{children}</AuthProvider>
              </LangProvider>
            </ThemeProvider>
          </ToastProvider>
      </body>
    </html>
  );
}
