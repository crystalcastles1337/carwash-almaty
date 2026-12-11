const fs = require("fs");

const part3 = `
    h('section', { id: 'services', className: 'py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full' },
      h('div', { className: 'flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4' },
        h('div', null,
          h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block mb-2' }, 'Конфигуратор услуг'),
          h('h2', { className: 'text-3xl md:text-4xl font-extrabold text-white tracking-[-0.02em]' }, 'Услуги и прайс-лист'),
          h('p', { className: 'text-slate-400 text-sm mt-2' }, 'Нажмите на карточки для выбора — итоговая стоимость и время пересчитаются автоматически.')
        ),
        h('div', { className: 'inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 tabular-nums' },
          'Выбрано услуг: ', h('span', { className: 'text-[#00E5FF] font-bold' }, selectedIds.length)
        )
      ),
      h(motion.div, {
        initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.1 },
        variants: { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } },
        className: 'grid sm:grid-cols-2 lg:grid-cols-4 gap-5'
      },
        siteConfig.services.map((service) =>
          h(ServiceTiltCard, { key: service.id, service, isSelected: selectedIds.includes(service.id), onToggle: toggleService, currency: siteConfig.brand.currency })
        )
      )
    ),
    h('section', { id: 'booking', className: 'py-16 md:py-24 border-y border-white/10 relative' },
      h('div', { className: 'max-w-4xl mx-auto px-4 sm:px-6 relative z-10' },
        h('div', { className: 'text-center mb-10' },
          h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block mb-2' }, 'Бронирование бокса'),
          h('h2', { className: 'text-3xl md:text-4xl font-extrabold text-white tracking-[-0.02em]' }, 'Онлайн-запись на мойку'),
          h('p', { className: 'text-slate-400 text-sm mt-2' }, 'Выберите свободный слот — администратор перезвонит для подтверждения заезда.')
        ),
        h(AnimatePresence, { mode: 'wait' },
          submittedBooking
            ? h(motion.div, { key: 'success', initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0 }, className: 'bg-white/5 backdrop-blur-xl border border-[#00E5FF]/40 rounded-3xl p-8 text-center' },
                h('div', { className: 'w-16 h-16 rounded-2xl bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center justify-center mx-auto mb-5' }, h(CheckCircle2, { className: 'w-8 h-8' })),
                h('h3', { className: 'text-2xl font-extrabold text-white mb-2' }, 'Заявка #' + submittedBooking.id + ' принята'),
                h('p', { className: 'text-slate-300 text-sm max-w-md mx-auto mb-6' }, 'Спасибо, ' + submittedBooking.name + '! Администратор позвонит на номер ' + submittedBooking.phone + ' в течение 5 минут.'),
                h('div', { className: 'bg-[#090A0F]/80 border border-white/10 rounded-2xl p-5 max-w-md mx-auto text-left text-xs space-y-2.5 mb-7 tabular-nums' },
                  h('div', { className: 'flex justify-between' }, h('span', { className: 'text-slate-400' }, 'Дата и время:'), h('span', { className: 'text-white font-semibold' }, submittedBooking.date + ' в ' + submittedBooking.time)),
                  h('div', { className: 'flex justify-between' }, h('span', { className: 'text-slate-400' }, 'Длительность:'), h('span', { className: 'text-white' }, '~ ' + submittedBooking.totalDuration + ' мин')),
                  h('div', { className: 'flex justify-between pt-2 border-t border-white/10' }, h('span', { className: 'text-slate-400' }, 'Итого:'), h('span', { className: 'text-[#00E5FF] font-extrabold text-sm' }, submittedBooking.totalPrice.toLocaleString('ru-RU') + ' ' + siteConfig.brand.currency))
                ),
                h('button', { onClick: () => setSubmittedBooking(null), className: 'bg-[#00E5FF] hover:bg-[#33ECFF] text-[#090A0F] font-bold px-7 py-3 rounded-xl text-sm' }, 'Создать еще одну запись')
              )
            : h(motion.form, { key: 'form', initial: { opacity: 0 }, animate: { opacity: 1 }, onSubmit: handleBookingSubmit, className: 'bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-9 space-y-8' },
                h('div', null,
                  h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3' }, 'Формат обслуживания'),
                  h('div', { className: 'grid grid-cols-2 gap-3' },
                    h('button', { type: 'button', onClick: () => setClientType('private'), className: 'py-3 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ' + (clientType === 'private' ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]' : 'bg-[#090A0F]/60 border-white/10 text-slate-400') }, h(User, { className: 'w-4 h-4' }), ' Частный клиент'),
                    h('button', { type: 'button', onClick: () => setClientType('corporate'), className: 'py-3 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ' + (clientType === 'corporate' ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]' : 'bg-[#090A0F]/60 border-white/10 text-slate-400') }, h(Building2, { className: 'w-4 h-4' }), ' Юр. лицо / Автопарк')
                  )
                ),
                h('div', null,
                  h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3' }, '01. Выбранные услуги'),
                  h('div', { className: 'flex flex-wrap gap-2' },
                    siteConfig.services.map((s) => {
                      const active = selectedIds.includes(s.id);
                      return h('button', { type: 'button', key: s.id, onClick: () => toggleService(s.id), className: 'px-3.5 py-2 rounded-xl text-xs font-semibold border transition tabular-nums ' + (active ? 'bg-[#00E5FF] text-[#090A0F] border-[#00E5FF]' : 'bg-[#090A0F]/70 text-slate-300 border-white/10') },
                        s.title + ' — ' + s.price.toLocaleString('ru-RU') + ' ' + siteConfig.brand.currency
                      );
                    })
                  )
                ),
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
