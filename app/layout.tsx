import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roomie — Better living, together",
  description: "A shared household space for fair chores, good habits and transparent expenses.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}