const fs = require("fs");

const part2b = `
  return h('div', { className: 'min-h-screen flex flex-col bg-[#090A0F] text-slate-100 relative overflow-x-hidden' },
    h(motion.div, { style: { scaleX }, className: 'fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-500 via-[#00E5FF] to-white origin-left z-50 shadow-[0_0_12px_#00E5FF]' }),
    h('header', { className: 'sticky top-0 z-40 backdrop-blur-xl bg-[#090A0F]/80 border-b border-white/10' },
      h('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between' },
        h('div', { className: 'flex items-center gap-3' },
          h('div', { className: 'w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E5FF] to-sky-600 flex items-center justify-center text-[#090A0F] shadow-[0_0_20px_rgba(0,229,255,0.4)]' }, h(Droplets, { className: 'w-5 h-5' })),
          h('div', null,
            h('span', { className: 'font-extrabold tracking-tight text-white text-base sm:text-lg block leading-none' }, siteConfig.brand.name),
            h('span', { className: 'text-[11px] text-slate-400 tracking-wide' }, 'г. ' + siteConfig.brand.city)
          )
        ),
        h('nav', { className: 'hidden md:flex items-center gap-7 text-sm font-medium text-slate-300' },
          h('a', { href: '#services', className: 'hover:text-[#00E5FF] transition' }, 'Услуги и прайс'),
          h('a', { href: '#booking', className: 'hover:text-[#00E5FF] transition' }, 'Онлайн-запись'),
          h('a', { href: '#reviews', className: 'hover:text-[#00E5FF] transition' }, 'Отзывы'),
          h('a', { href: '#contacts', className: 'hover:text-[#00E5FF] transition' }, 'Контакты')
        ),
        h('div', { className: 'flex items-center gap-2.5' },
          h('a', { href: '#booking', className: 'btn-shimmer relative overflow-hidden bg-[#00E5FF] hover:bg-[#33ECFF] text-[#090A0F] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition shadow-[0_0_20px_rgba(0,229,255,0.3)]' },
            h('span', { className: 'shimmer-streak pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent -translate-x-full' }),
            h('span', { className: 'relative z-10' }, 'Записаться')
          ),
          h(Link, { href: '/admin', title: 'Панель управления', className: 'p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition' }, h(Lock, { className: 'w-4 h-4' }))
        )
      )
    ),
    h('section', { className: 'relative overflow-hidden py-14 md:py-24 border-b border-white/10' },
      h(motion.div, { style: { y: heroBgY, opacity: heroGlowOpacity }, className: 'pointer-events-none absolute inset-0 -z-10' },
        h('div', { className: 'absolute inset-0 opacity-20', style: { backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '48px 48px' } }),
        h('div', { className: 'absolute -top-32 left-1/4 w-[500px] h-[500px] bg-[#00E5FF]/15 rounded-full blur-[140px]' })
      ),
      h('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center' },
        h('div', { className: 'lg:col-span-7' },
          h(motion.div, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.65 }, className: 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#00E5FF] text-xs font-medium mb-6' },
            h(Sparkles, { className: 'w-3.5 h-3.5' }), 'Частные авто и корпоративные парки • г. ' + siteConfig.brand.city
          ),
          h(motion.h1, { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.1 }, className: 'text-4xl md:text-6xl font-black text-white tracking-[-0.03em] leading-tight mb-5' },
            'Зеркальный блеск кузова ', h('span', { className: 'bg-gradient-to-r from-[#00E5FF] via-sky-300 to-slate-200 bg-clip-text text-transparent' }, 'без очередей')
          ),
          h(motion.p, { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.22 }, className: 'text-slate-400 text-base md:text-lg mb-9 leading-relaxed max-w-xl' },
            siteConfig.brand.slogan + '. Деликатная европейская автохимия, турбосушка без единого развода и заезд в бокс точно по времени.'
          ),
          h('div', { className: 'flex flex-wrap gap-4 mb-12' },
            h('a', { href: '#booking', className: 'btn-shimmer relative overflow-hidden inline-flex items-center gap-2 bg-[#00E5FF] hover:bg-[#33ECFF] text-[#090A0F] font-extrabold text-sm px-7 py-4 rounded-2xl transition shadow-[0_0_30px_rgba(0,229,255,0.35)]' },
              h('span', { className: 'shimmer-streak pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full' }),
              h('span', { className: 'relative z-10 flex items-center gap-2' }, 'Записаться онлайн', h(ChevronRight, { className: 'w-4 h-4' }))
            ),
            h('a', { href: 'tel:' + siteConfig.contacts.phoneRaw, className: 'inline-flex items-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-sm px-6 py-4 rounded-2xl transition tabular-nums' },
              h(Phone, { className: 'w-4 h-4 text-[#00E5FF]' }), siteConfig.contacts.phone
            )
          ),
          h('div', { className: 'grid grid-cols-3 gap-4 pt-6 border-t border-white/10' },
            h('div', { className: 'bg-white/5 border border-white/10 rounded-xl p-3.5' },
              h('div', { className: 'flex items-center gap-1.5 text-white font-bold text-sm tabular-nums' }, h(Clock, { className: 'w-4 h-4 text-[#00E5FF]' }), ' от 20 мин'),
              h('p', { className: 'text-xs text-slate-400 mt-1' }, 'Точный тайминг бокса')
            ),
            h('div', { className: 'bg-white/5 border border-white/10 rounded-xl p-3.5' },
              h('div', { className: 'flex items-center gap-1.5 text-white font-bold text-sm' }, h(ShieldCheck, { className: 'w-4 h-4 text-[#00E5FF]' }), ' 100%'),
              h('p', { className: 'text-xs text-slate-400 mt-1' }, 'Химия Koch-Chemie')
            ),
            h('div', { className: 'bg-white/5 border border-white/10 rounded-xl p-3.5' },
              h('div', { className: 'flex items-center gap-1.5 text-white font-bold text-sm' }, h(Building2, { className: 'w-4 h-4 text-[#00E5FF]' }), ' B2B / УПД'),
              h('p', { className: 'text-xs text-slate-400 mt-1' }, 'Договор для компаний')
            )
          )
        ),
        h('div', { className: 'lg:col-span-5 relative' },
          h('div', { className: 'relative rounded-3xl overflow-hidden border border-white/15 shadow-[0_25px_70px_-15px_rgba(0,229,255,0.2)] aspect-[4/3]' },
            h(SafeImage, { src: siteConfig.heroImage || 'https://unsplash.com', alt: 'Детейлинг мойка', className: 'w-full h-full object-cover' }),
            h('div', { className: 'absolute inset-0 bg-gradient-to-t from-[#090A0F] via-transparent to-transparent' }),
            h('div', { className: 'absolute bottom-4 left-4 right-4 bg-[#090A0F]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center gap-2.5 text-xs font-medium text-slate-200' },
              h('span', { className: 'w-2.5 h-2.5 rounded-full bg-[#00E5FF] animate-pulse' }),
              h('span', null, 'Онлайн-запись открыта • ' + siteConfig.brand.workingHours)
            )
          )
        )
      )
    ),
`;

fs.appendFileSync("src/app/page.jsx", part2b, "utf8");
console.log("PART 2B OK");
