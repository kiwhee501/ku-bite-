import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KU:BITE — Your smart KU cafeteria guide",
  description:
    "Personalized, allergy-safe Korea University cafeteria menu recommender in English for international students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FFF9F5] text-stone-900 selection:bg-[#9E1B32]/15 selection:text-[#9E1B32]">
        {children}
      </body>
    </html>
  );
}
