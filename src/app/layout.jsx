import "./globals.css";

export const metadata = {
  title: "AQUA JET CHITA — Премиальная автомойка и детейлинг",
  description: "Технологичная онлайн-запись на автомойку в Чите без очередей",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className="scroll-smooth">
      <body className="bg-[#090A0F] text-slate-100 antialiased selection:bg-[#00E5FF] selection:text-[#090A0F]">
        {children}
      </body>
    </html>
  );
}
