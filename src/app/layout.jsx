import "./globals.css";

export const metadata = {
  title: "AQUA JET ALMATY — Автомойка и детейлинг",
  description: "Быстрая и качественная онлайн-запись на автомойку в Алматы",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
