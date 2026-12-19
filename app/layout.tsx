import "./style.css";
import "./report.css";
import type { ReactNode } from "react";
export const metadata = { title: "Pause · Message check" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
