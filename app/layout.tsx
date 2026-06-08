import type { Metadata } from "next";
import "./globals.css";
import ChatWidget from "@/components/ChatWidget";

export const metadata: Metadata = {
  title: "NexFlow — Automate Your Ops, Accelerate Your Growth",
  description:
    "NexFlow is a workflow automation and team productivity platform for SMBs and mid-market companies. Build powerful automations without code.",
  keywords: [
    "workflow automation",
    "team productivity",
    "no-code automation",
    "business process automation",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
