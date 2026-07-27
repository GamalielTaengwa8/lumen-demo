import "./globals.css";

export const metadata = {
  title: "LUMEN — Biomedical Carousel",
  description: "Turn any medical file into a clear, visual brief.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
