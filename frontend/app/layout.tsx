import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "KYC Verify — PAN & GST Verification API",
  description:
    "Pay-per-call PAN and GST verification API. One endpoint, clean JSON, built for fintech.",
  openGraph: {
    title: "KYC Verify API",
    description: "Instant PAN & GST verification for fintech builders.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#ffffff",
              border: "1px solid #E6E1D6",
              color: "#1B1810",
            },
          }}
        />
      </body>
    </html>
  );
}
