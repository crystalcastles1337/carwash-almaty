import "./globals.css";

export const metadata = {
  title: "AQUA JET — Премиальная автомойка и детейлинг",
  description: "Онлайн-запись на 3-фазную мойку, химчистку и полировку без очередей. Выберите удобное время и тип кузова за 30 секунд.",
  openGraph: {
    title: "AQUA JET — Премиальная автомойка и детейлинг",
    description: "Онлайн-запись на автомойку без очередей. Расчёт стоимости по типу кузова.",
    type: "website",
  },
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
