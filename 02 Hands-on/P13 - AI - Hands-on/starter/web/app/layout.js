export const metadata = { title: "Ringkas Pengumuman" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "sans-serif", maxWidth: 700, margin: "2rem auto" }}>{children}</body>
    </html>
  );
}