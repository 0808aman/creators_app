import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Creator Platform",
  description: "AI writing tools for sports creators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
