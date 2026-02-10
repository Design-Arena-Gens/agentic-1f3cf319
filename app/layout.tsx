import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const title = "Workout Planner";
const description = "Mobile-focused weekly workout planner with customizable schedules.";

export const metadata: Metadata = {
  title,
  description,
  manifest: "/manifest.json"
};

const inter = Inter({
  subsets: ["latin"],
  display: "swap"
});

export const viewport = {
  themeColor: "#0f172a"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`min-h-screen bg-slate-950 text-slate-100 ${inter.className}`}>
        <div className="mx-auto flex w-full max-w-4xl flex-col px-4 pb-16">{children}</div>
      </body>
    </html>
  );
}
