import "./globals.css";

export const metadata = {
  title: "AQUA JET CHITA — Премиальная автомойка и детейлинг",
  description: "Технологичная онлайн-запись на автомойку в Чите без очередей",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className="scroll-smooth">
      <head>
        <script src="https://tailwindcss.com"></script>
        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-120%) skewX(-20deg); }
            100% { transform: translateX(220%) skewX(-20deg); }
          }
          .btn-shimmer:hover .shimmer-streak {
            animation: shimmer 0.85s ease-in-out forwards;
          }
        `}</style>
      </head>
      <body className="bg-[#090A0F] text-slate-100 antialiased selection:bg-[#00E5FF] selection:text-[#090A0F]">
        {children}
      </body>
    </html>
  );
}
