const fs = require("fs");

const part3b = `
                h('div', { className: 'grid md:grid-cols-2 gap-6' },
                  h('div', null,
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, '02. Дата заезда'),
                    h('div', { className: 'relative' },
                      h(Calendar, { className: 'w-4 h-4 text-[#00E5FF] absolute left-3.5 top-3.5' }),
                      h('input', { type: 'date', value: date, min: date, onChange: (e) => setDate(e.target.value), required: true, className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#00E5FF]' })
                    )
                  ),
                  h('div', null,
                    h('div', { className: 'flex items-center justify-between mb-2' },
                      h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400' }, 'Свободные слоты'),
                      loadingSlots && h('span', { className: 'text-[11px] text-[#00E5FF] flex items-center gap-1' }, h(Loader2, { className: 'w-3 h-3 animate-spin' }), ' Обновление...')
                    ),
                    h('div', { className: 'grid grid-cols-3 sm:grid-cols-4 gap-2' },
                      siteConfig.timeSlots.map((slot) => {
                        const isBooked = (bookedCounts[slot] || 0) >= baysCount;
                        const isSelected = time === slot && !isBooked;
                        return h('button', { type: 'button', key: slot, disabled: isBooked, onClick: () => setTime(slot), className: 'py-2 rounded-lg text-xs font-semibold border tabular-nums transition ' + (isBooked ? 'bg-white/5 text-slate-600 border-white/5 line-through cursor-not-allowed' : isSelected ? 'bg-[#00E5FF] text-[#090A0F] border-[#00E5FF] font-bold' : 'bg-[#090A0F]/70 text-slate-300 border-white/10 hover:border-[#00E5FF]/50') }, slot);
                      })
                    )
                  )
                ),
                h('div', { className: 'grid md:grid-cols-2 gap-4' },
                  h('div', null,
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, '03. Ваше имя *'),
                    h('input', { type: 'text', placeholder: 'Например, Арман', value: name, onChange: (e) => setName(e.target.value), required: true, className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00E5FF]' })
                  ),
                  h('div', null,
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, 'Номер телефона *'),
                    h('input', { type: 'tel', placeholder: '+7 (900) 000-00-00', value: phone, onChange: (e) => setPhone(e.target.value), required: true, className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#00E5FF]' })
                  ),
                  clientType === 'corporate' && h('div', { className: 'md:col-span-2' },
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, 'Название компании / ИНН'),
                    h('input', { type: 'text', placeholder: 'ООО «Пример»', value: companyName, onChange: (e) => setCompanyName(e.target.value), className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00E5FF]' })
                  )
                ),
                h('div', { className: 'pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4' },
                  h('div', null,
                    h('div', { className: 'text-xs text-slate-400 tabular-nums' },
                      'Выбрано услуг: ', h('strong', { className: 'text-white' }, summary.chosen.length),
                      ' • Время: ', h('strong', { className: 'text-white' }, '~', h(AnimatedNumber, { value: summary.totalDuration }), ' мин')
                    ),
                    h('div', { className: 'text-3xl font-black text-white mt-1 tabular-nums tracking-tight' },
                      h(AnimatedNumber, { value: summary.totalPrice }), ' ',
                      h('span', { className: 'text-[#00E5FF]' }, siteConfig.brand.currency)
                    )
                  ),
                  h('button', { type: 'submit', disabled: isSubmitting || !time, className: 'btn-shimmer relative overflow-hidden inline-flex items-center justify-center gap-2 bg-[#00E5FF] hover:bg-[#33ECFF] disabled:opacity-50 text-[#090A0F] font-extrabold text-sm px-8 py-4 rounded-xl transition' },
                    h('span', { className: 'shimmer-streak pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full' }),
                    h('span', { className: 'relative z-10 flex items-center gap-2' },
                      isSubmitting && h(Loader2, { className: 'w-4 h-4 animate-spin' }),
                      isSubmitting ? 'Бронируем...' : 'Подтвердить запись'
                    )
                  )
                )
              )
        )
      )
    ),
    h('section', { id: 'reviews', className: 'py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full' },
      h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block mb-2' }, 'Репутация'),
      h('h2', { className: 'text-3xl md:text-4xl font-extrabold text-white tracking-[-0.02em] mb-10' }, 'Отзывы клиентов'),
      h('div', { className: 'grid md:grid-cols-3 gap-6' },
        siteConfig.reviews.map((rev) =>
          h('div', { key: rev.id, className: 'bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col justify-between' },
            h('div', null,
              h('div', { className: 'flex gap-1 text-[#00E5FF] mb-4' },
                Array.from({ length: rev.rating }).map((_, i) => h(Star, { key: i, className: 'w-4 h-4 fill-[#00E5FF]' }))
              ),
              h('p', { className: 'text-sm text-slate-300 leading-relaxed mb-5' }, '«' + rev.text + '»')
            ),
            h('div', { className: 'pt-4 border-t border-white/10' },
              h('div', { className: 'font-bold text-white text-sm' }, rev.author),
              h('div', { className: 'text-xs text-slate-400 mt-0.5' }, rev.car)
            )
          )
        )
      )
    ),
    h('footer', { id: 'contacts', className: 'bg-[#06070B] border-t border-white/10 py-14 mt-auto' },
      h('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-12 gap-8 items-start' },
        h('div', { className: 'md:col-span-5 space-y-4' },
          h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block' }, 'Локация и связь'),
          h('h3', { className: 'text-2xl font-extrabold text-white tracking-tight' }, 'Ждем вас в г. ' + siteConfig.brand.city),
          h('p', { className: 'text-sm text-slate-400 flex items-center gap-2' }, h(MapPin, { className: 'w-4 h-4 text-[#00E5FF] shrink-0' }), ' ', siteConfig.brand.address),
          h('p', { className: 'text-sm text-slate-400 flex items-center gap-2 tabular-nums' }, h(Clock, { className: 'w-4 h-4 text-[#00E5FF] shrink-0' }), ' ', siteConfig.brand.workingHours),
          h('div', { className: 'pt-3 flex flex-wrap gap-2.5' },
            h('a', { href: (siteConfig.contacts.socials && siteConfig.contacts.socials.telegram) || siteConfig.contacts.telegram || '#', target: '_blank', rel: 'noreferrer', className: 'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white' }, h(Send, { className: 'w-3.5 h-3.5 text-[#00E5FF]' }), ' Telegram'),
            h('a', { href: (siteConfig.contacts.socials && siteConfig.contacts.socials.max) || siteConfig.contacts.max || '#', target: '_blank', rel: 'noreferrer', className: 'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white' }, h(MessageCircle, { className: 'w-3.5 h-3.5 text-[#00E5FF]' }), ' MAX'),
            h('a', { href: (siteConfig.contacts.socials && siteConfig.contacts.socials.instagram) || siteConfig.contacts.instagram || '#', target: '_blank', rel: 'noreferrer', className: 'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white' }, h(Camera, { className: 'w-3.5 h-3.5 text-[#00E5FF]' }), ' Instagram')
          )
        ),
        h('div', { className: 'md:col-span-7' },
          h('div', { className: 'rounded-2xl overflow-hidden border border-white/10 h-64 bg-white/5' },
            h('iframe', { src: siteConfig.brand.mapEmbedUrl || siteConfig.contacts.mapEmbedUrl, width: '100%', height: '100%', style: { border: 0 }, loading: 'lazy', title: 'Карта проезда' })
          )
        )
      )
    )
  );
}
`;

fs.appendFileSync("src/app/page.jsx", part3b, "utf8");
console.log("FINISHED! PAGE.JSX IS 100% READY!");
