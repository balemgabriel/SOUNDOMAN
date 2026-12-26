import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOUNDOMAN // Neo-Brutalist Soundboard",
  description:
    "Ten instant hotkey sound pads, local audio storage, and a Spotify / YouTube playlist dock.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#F4F3EE] text-[#000000] antialiased">
        {children}
      </body>
    </html>
  );
}
