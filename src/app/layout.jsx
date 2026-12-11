import "./globals.css";

export const metadata = {
  title: "AQUA JET ALMATY — Автомойка и детейлинг",
  description: "Быстрая и качественная онлайн-запись на автомойку в Алматы",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
