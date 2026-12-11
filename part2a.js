const fs = require("fs");

const part2a = `
export default function HomePage() {
  const [selectedIds, setSelectedIds] = useState(['complex-3phase']);
  const [clientType, setClientType] = useState('private');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [bookedCounts, setBookedCounts] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const heroBgY = useTransform(scrollY, [0, 600], [0, 140]);
  const heroGlowOpacity = useTransform(scrollY, [0, 500], [1, 0.25]);

  const baysCount = siteConfig.brand.baysCount || 1;
  const isSupabaseConfigured = siteConfig.supabase && siteConfig.supabase.url && !siteConfig.supabase.url.includes('ВАШ_') && siteConfig.supabase.anonKey && !siteConfig.supabase.anonKey.includes('ВАШ_');

  useEffect(() => { setDate(new Date().toISOString().split('T')[0]); }, []);

  const fetchBookedSlots = useCallback(async (selectedDate) => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    try {
      let rows = [];
      if (isSupabaseConfigured) {
        const res = await fetch(siteConfig.supabase.url + '/rest/v1/bookings?date=eq.' + encodeURIComponent(selectedDate) + '&status=neq.cancelled&select=time', {
          headers: { apikey: siteConfig.supabase.anonKey, Authorization: 'Bearer ' + siteConfig.supabase.anonKey },
        });
        if (res.ok) rows = await res.json();
      } else {
        const local = JSON.parse(localStorage.getItem('carwash_bookings') || '[]');
        rows = local.filter((b) => b.date === selectedDate && b.status !== 'cancelled');
      }
      const counts = {};
      rows.forEach((item) => { if (item.time) counts[item.time] = (counts[item.time] || 0) + 1; });
      setBookedCounts(counts);
      setTime((prev) => (prev && (counts[prev] || 0) < baysCount ? prev : siteConfig.timeSlots.find((s) => (counts[s] || 0) < baysCount) || ''));
    } catch (e) { console.error(e); } finally { setLoadingSlots(false); }
  }, [isSupabaseConfigured, baysCount]);

  useEffect(() => { if (date) fetchBookedSlots(date); }, [date, fetchBookedSlots]);

  const toggleService = (id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));

  const summary = useMemo(() => {
    const chosen = siteConfig.services.filter((s) => selectedIds.includes(s.id));
    return {
      chosen,
      totalPrice: chosen.reduce((sum, i) => sum + i.price, 0),
      totalDuration: chosen.reduce((sum, i) => sum + i.durationMin, 0),
    };
  }, [selectedIds]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) return alert('Выберите хотя бы одну услугу.');
    if (!time) return alert('Нет свободных слотов на выбранную дату.');
    if (!name.trim() || !phone.trim()) return alert('Укажите имя и телефон.');
    setIsSubmitting(true);
    const newBooking = {
      id: 'BK-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      clientType,
      companyName: clientType === 'corporate' ? companyName.trim() : '',
      name: name.trim(),
      phone: phone.trim(),
      date,
      time,
      services: summary.chosen.map((s) => ({ id: s.id, title: s.title, price: s.price })),
      totalPrice: summary.totalPrice,
      totalDuration: summary.totalDuration,
      status: 'new',
    };
    try {
      if (isSupabaseConfigured) {
        const res = await fetch(siteConfig.supabase.url + '/rest/v1/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: siteConfig.supabase.anonKey, Authorization: 'Bearer ' + siteConfig.supabase.anonKey, Prefer: 'return=minimal' },
          body: JSON.stringify(newBooking),
        });
        if (!res.ok) throw new Error(await res.text());
      } else {
        const existing = JSON.parse(localStorage.getItem('carwash_bookings') || '[]');
        localStorage.setItem('carwash_bookings', JSON.stringify([newBooking, ...existing]));
      }
      setSubmittedBooking(newBooking);
      fetchBookedSlots(date);
    } catch (err) { alert('Ошибка: ' + err.message); } finally { setIsSubmitting(false); }
  };
`;

fs.appendFileSync("src/app/page.jsx", part2a, "utf8");
console.log("PART 2A OK");
