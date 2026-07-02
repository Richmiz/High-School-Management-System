import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { ToastContainer } from "react-toastify";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "In Christ is Life Prep School",
  description: "School Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body 
          className="font-sans">
            {children} 
            <ToastContainer position="bottom-right" theme="dark"/>
        </body>
      </html>
    </ClerkProvider>
  );
}
