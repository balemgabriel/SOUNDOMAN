import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOUNDOMAN // Neo-Brutalist Soundboard",
  description:
    "Ten instant hotkey sound pads, local audio storage, and a Spotify / YouTube playlist dock.",
};

const themeInitScript = `
(() => {
  try {
    const stored = localStorage.getItem("soundoman:theme:v1");
    const dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  } catch {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[var(--bg)] text-[var(--fg)] antialiased">
        {children}
      </body>
    </html>
  );
}
