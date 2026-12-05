import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOP Studio | AI Training Generator",
  description: "Zet SOP-documenten om naar professionele AI-instructievideo's."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="nl"><body>{children}</body></html>;
}
