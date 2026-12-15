import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mentorship Bridge | Grow further, together",
  description: "Find the right mentor for your next chapter.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full"><SiteShell user={user}>{children}</SiteShell></body>
    </html>
  );
}
