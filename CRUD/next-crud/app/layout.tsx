import Providers from "./providers";
import "./globals.css";

export const metadata = { title: "Employee CRUD" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
