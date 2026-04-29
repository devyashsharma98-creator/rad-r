import { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  Coffee, Star, MapPin, Clock, Wifi, Gamepad2,
  ChevronRight, ArrowRight, Quote, Music2, Calendar,
  Ticket, ChevronLeft, Users, Heart, Send, CheckCircle2,
} from "lucide-react";
import { RadMark } from "@/components/branding/RadMark";
import { submitHomeReview, subscribeToEventList } from "@/services";

/* ─── Google Fonts injector ─────────────────────────────────── */
const useGoogleFonts = () => {
  useEffect(() => {
    const id = "rad-cafe-fonts";
    if (document.getElementById(id)) return;
    const preconnectApi = document.createElement("link");
    preconnectApi.rel = "preconnect";
    preconnectApi.href = "https://fonts.googleapis.com";
    document.head.appendChild(preconnectApi);
    const preconnectStatic = document.createElement("link");
    preconnectStatic.rel = "preconnect";
    preconnectStatic.href = "https://fonts.gstatic.com";
    preconnectStatic.crossOrigin = "anonymous";
    document.head.appendChild(preconnectStatic);
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,500&family=DM+Sans:wght@400;500;600&family=Space+Grotesk:wght@700&display=swap";
    document.head.appendChild(link);
  }, []);
};

/* ─── Data ───────────────────────────────────────────────────── */
const slides = [
  {
    label: "Crafted Menu",
    sublabel: "Small Batches. Big Character.",
    quote: "Thoughtfully made, seasonally inspired, always worth the stop.",
    accent: "text-amber-200",
    photo: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1920&q=80",
    targetId: "menu",
  },
  {
    label: "Play Lounge",
    sublabel: "20 High-Performance Stations",
    quote: "Settle in, queue up, and let the leaderboard do the talking.",
    accent: "text-red-300",
    photo: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80",
    targetId: "gaming",
  },
  {
    label: "DJ Gigs & Events",
    sublabel: "After-Hours at RAD ROOM",
    quote: "Curated nights, live sound, and a room full of regulars.",
    accent: "text-indigo-200",
    photo: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1920&q=80",
    targetId: "dj-gigs",
  },
];

const menu = [
  { name: "RAD Espresso", desc: "Double shot, velvety crema", price: "₹180", tag: "Bestseller", photo: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=200&q=80" },
  { name: "Midnight Cold Brew", desc: "18-hr steeped, dark & smooth", price: "₹220", tag: "New", photo: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=200&q=80" },
  { name: "Hazelnut Latte", desc: "Silky, nutty, perfect balance", price: "₹240", tag: null, photo: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=200&q=80" },
  { name: "Red Velvet Frappé", desc: "Signature red cream blend", price: "₹280", tag: "Signature", photo: "https://images.unsplash.com/photo-1568649929103-28ffbefaca1e?auto=format&fit=crop&w=200&q=80" },
  { name: "Matcha Oat Latte", desc: "Ceremonial grade, oat milk", price: "₹260", tag: null, photo: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=200&q=80" },
  { name: "Caramel Macchiato", desc: "Vanilla, caramel, espresso layers", price: "₹250", tag: null, photo: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=200&q=80" },
];

const cafeImages = [
  {
    title: "The Corner Table",
    desc: "Where strangers become regulars",
    tag: "House Vibes",
    photo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Barista at Work",
    desc: "Craft in every cup",
    tag: "Behind the Bar",
    photo: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Arena Den",
    desc: "Moody lights, great games",
    tag: "Game Zone",
    photo: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Chai Pe Charcha",
    desc: "Conversations that matter",
    tag: "Indian Soul",
    photo: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Late Nights",
    desc: "The city never stops here",
    tag: "Open Late",
    photo: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=600&q=80",
  },
];

const testimonials = [
  {
    name: "Arjun S.",
    location: "Indore",
    rating: 5,
    photo: "https://images.unsplash.com/photo-1618641986557-1ecd230959aa?auto=format&fit=crop&w=100&q=80",
    text: "Best vibe in the city. Killer pours, slick setups, and zero reason to go home early. Weekends belong here.",
  },
  {
    name: "Priya M.",
    rating: 5,
    location: "Indore",
    photo: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=100&q=80",
    text: "Finally, a hangout that gets it. Solid pours, sharp setups, and hazelnut latte luck before every clutch round.",
  },
  {
    name: "Rohan K.",
    rating: 5,
    location: "Indore",
    photo: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=100&q=80",
    text: "Came for one quick sip, stayed for six rounds. Walked out with reward coins and zero regrets. Fully obsessed.",
  },
  {
    name: "Sneha T.",
    rating: 5,
    location: "Indore",
    photo: "https://images.unsplash.com/photo-1614644147798-f8c0fc9da7f6?auto=format&fit=crop&w=100&q=80",
    text: "The aesthetic is absurdly good. Feels like a members lounge, minus the attitude, plus a soundtrack that never misses.",
  },
];

const GAMING_URL = "/arena";

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
const sans  = { fontFamily: "'DM Sans', system-ui, sans-serif" };
const priceFont = { fontFamily: "'Space Grotesk', monospace", letterSpacing: "-0.02em" };
const navLinks = [
  ["Story", "#story"],
  ["Menu", "#menu"],
  ["Events", "#rave"],
  ["Reviews", "#testimonials"],
  ["Play", "#gaming"],
] as const;

/* ─── Component ─────────────────────────────────────────────── */
export const CafeLanding = () => {
  useGoogleFonts();

  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const [gigEmail, setGigEmail]     = useState("");
  const [gigLoading, setGigLoading] = useState(false);
  const [gigSuccess, setGigSuccess] = useState(false);
  const [gigError, setGigError]     = useState("");
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewLocation, setReviewLocation] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const handleGigSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gigEmail.trim()) return;
    setGigLoading(true);
    setGigError("");
    try {
      await subscribeToEventList(gigEmail.trim(), "DJ Gig Vol.01", "cafe-landing");
      setGigSuccess(true);
      setGigEmail("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong. Try again.";
      setGigError(message);
    } finally {
      setGigLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewEmail.trim() || !reviewText.trim()) return;
    setReviewLoading(true);
    setReviewError("");
    try {
      await submitHomeReview({
        name: reviewName,
        email: reviewEmail,
        rating: reviewRating,
        reviewText,
        location: reviewLocation,
      });
      setReviewSuccess(true);
      setReviewName("");
      setReviewEmail("");
      setReviewLocation("");
      setReviewText("");
      setReviewRating(5);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save your review. Try again.";
      setReviewError(message);
    } finally {
      setReviewLoading(false);
    }
  };

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollToSection = useCallback((id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  const navVariant =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("nav") === "stacked"
      ? "stacked"
      : "split";

  /* auto-play */
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", () => setCurrentSlide(emblaApi.selectedScrollSnap()));
    const id = setInterval(() => emblaApi.scrollNext(), 8000);
    return () => clearInterval(id);
  }, [emblaApi]);

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden" style={sans}>

      {/* ── NAV ─────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-md border-b border-white/10">
        {navVariant === "split" ? (
          <div className="max-w-6xl mx-auto px-6 py-3 grid grid-cols-2 md:grid-cols-3 items-center">
            <div className="flex items-center justify-start">
              <RadMark className="w-10 h-10 text-white" />
            </div>
            <div className="hidden md:flex items-center gap-7 text-sm font-medium text-white/60 justify-center">
              {navLinks.map(([label, href]) => (
                <a key={label} href={href} className="hover:text-red-400 transition-colors">
                  {label}
                </a>
              ))}
            </div>
            <div className="flex items-center justify-end">
              <img src="/logo.png" alt="RAD ROOM" className="h-5 mt-2" />
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto px-6 py-3 grid grid-cols-2 md:grid-cols-3 items-center">
            <div className="flex items-center justify-start">
              <RadMark className="w-10 h-10 text-white" />
            </div>
            <div className="col-span-1 md:col-span-1 flex flex-col items-center gap-2">
              <img src="/logo.png" alt="RAD ROOM" className="h-5 mt-2" />
              <div className="hidden md:flex items-center gap-6 text-sm font-medium text-white/60 justify-center">
                {navLinks.map(([label, href]) => (
                  <a key={label} href={href} className="hover:text-red-400 transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            </div>
            <div className="hidden md:block" />
          </div>
        )}
      </nav>

      {/* ── HERO SLIDER ─────────────────────────────────────── */}
      <section className="pt-16 relative">
        <div className="overflow-hidden h-[58vh] min-h-[380px] md:h-[65vh] md:min-h-[460px]" ref={emblaRef}>
          <div className="flex h-full">
            {slides.map((s, i) => (
              <div
                key={i}
                className="flex-[0_0_100%] relative flex items-center justify-center bg-black cursor-pointer"
                style={{ backgroundImage: `url(${s.photo})`, backgroundSize: "cover", backgroundPosition: "center" }}
                onClick={() => scrollToSection(s.targetId)}
              >
                {/* Dark overlay for text legibility */}
                <div className="absolute inset-0 bg-black/55" />

                <div className="relative z-10 text-center px-8 max-w-3xl mx-auto">
                  <div className={`text-xs tracking-[0.3em] uppercase font-semibold mb-4 ${s.accent}`} style={sans}>
                    {s.sublabel}
                  </div>
                  <h2 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6" style={serif}>
                    {s.label}
                  </h2>
                  <p className="text-white/75 text-lg md:text-xl italic leading-relaxed mb-4" style={serif}>
                    "{s.quote}"
                  </p>
                  <div className="inline-flex items-center gap-2 text-white/90 text-sm font-semibold tracking-wide" style={sans}>
                    Explore
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* bottom fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        <button onClick={scrollPrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/30 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button onClick={scrollNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/30 transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {slides.map((_, i) => (
            <button key={i} onClick={() => emblaApi?.scrollTo(i)}
              className={`rounded-full transition-all duration-300 ${i === currentSlide ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/40"}`}
            />
          ))}
        </div>
      </section>

      {/* ── INFO STRIP ──────────────────────────────────────── */}
      <div className="bg-red-600 text-white py-3 text-sm font-medium" style={sans}>
        {/* Mobile: marquee ticker */}
        <div className="md:hidden flex items-center gap-4">
          {/* Back arrow pinned left */}
          <a href="/arena" className="flex items-center gap-1 text-white/90 hover:text-white transition-colors shrink-0 pl-4">
            <ChevronLeft className="w-4 h-4" />
          </a>
          {/* Scrolling ticker */}
          <div className="overflow-hidden flex-1">
            <div className="flex items-center gap-8 whitespace-nowrap" style={{ animation: "marqueeScroll 18s linear infinite" }}>
              <span className="flex items-center gap-2"><Clock className="w-4 h-4 shrink-0" /> Open Daily · 10 AM – 12 AM</span>
              <span className="flex items-center gap-2"><Wifi className="w-4 h-4 shrink-0" /> Free High-Speed WiFi</span>
              <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4 shrink-0" /> 20+ Signature Stations</span>
              <span className="flex items-center gap-2"><Star className="w-4 h-4 shrink-0" /> 4.9 Rated · 2K+ Members</span>
              {/* duplicate for seamless loop */}
              <span className="flex items-center gap-2"><Clock className="w-4 h-4 shrink-0" /> Open Daily · 10 AM – 12 AM</span>
              <span className="flex items-center gap-2"><Wifi className="w-4 h-4 shrink-0" /> Free High-Speed WiFi</span>
              <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4 shrink-0" /> 20+ Signature Stations</span>
              <span className="flex items-center gap-2"><Star className="w-4 h-4 shrink-0" /> 4.9 Rated · 2K+ Members</span>
            </div>
          </div>
        </div>
        {/* Desktop: static flex row */}
        <div className="hidden md:flex max-w-6xl mx-auto px-6 justify-between items-center gap-3">
          <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Open Daily · 10 AM – 12 AM</span>
          <span className="flex items-center gap-2"><Wifi className="w-4 h-4" /> Free High-Speed WiFi</span>
          <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4" /> 20+ Signature Stations</span>
          <span className="flex items-center gap-2"><Star className="w-4 h-4" /> 4.9 Rated · 2K+ Members</span>
        </div>
      </div>

      {/* ── QUICK SECTIONS ─────────────────────────────────── */}
      <section id="story" className="py-24 bg-stone-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-3" style={sans}>
              Discover
            </p>
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900" style={serif}>
              Where would you like to start?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Menu",
                desc: "Browse handcrafted beverages and house favorites.",
                targetId: "menu",
                photo:
                  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
              },
              {
                title: "Gaming Section",
                desc: "Explore stations, rewards, and member perks.",
                targetId: "gaming",
                photo:
                  "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80",
              },
              {
                title: "DJ Gigs & Events",
                desc: "See upcoming nights and reserve your seat.",
                targetId: "dj-gigs",
                photo:
                  "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
              },
            ].map((card) => (
              <button
                key={card.title}
                onClick={() => scrollToSection(card.targetId)}
                className="text-left rounded-2xl overflow-hidden group border border-stone-200 bg-black hover:border-red-300 hover:shadow-xl transition-all duration-300 relative min-h-[360px]"
              >
                <img
                  src={card.photo}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/45 group-hover:bg-black/35 transition-colors" />
                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 via-black/55 to-transparent">
                  <h3 className="text-2xl font-bold text-white mb-2" style={serif}>{card.title}</h3>
                  <p className="text-white/75 text-sm mb-4" style={sans}>{card.desc}</p>
                  <span className="inline-flex items-center gap-2 text-red-300 font-semibold text-sm" style={sans}>
                    View section
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>


      {/* ── MENU ────────────────────────────────────────────── */}
      <section id="menu" className="py-24 bg-stone-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-4" style={sans}>Menu</p>
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4" style={serif}>
              Crafted with care, served with intention.
            </h2>
            <p className="text-stone-400 max-w-xl mx-auto leading-relaxed" style={sans}>
              From bold classics to seasonal signatures, every cup is designed for consistency, balance, and comfort.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {menu.map((item, i) => (
              <div
                key={i}
                className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-200 bg-white ${
                  activeMenu === i
                    ? "border-red-400 shadow-lg shadow-red-100 scale-[1.02]"
                    : "border-stone-100 hover:border-red-200 hover:scale-[1.01]"
                }`}
                onMouseEnter={() => setActiveMenu(i)}
                onMouseLeave={() => setActiveMenu(null)}
              >
                {item.tag && (
                  <span className="absolute top-4 right-4 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full" style={sans}>
                    {item.tag}
                  </span>
                )}
                <div className="w-16 h-16 rounded-full overflow-hidden mb-4 ring-2 ring-stone-100">
                  <img src={item.photo} alt={item.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-stone-900 text-lg mb-1" style={serif}>{item.name}</h3>
                <p className="text-stone-400 text-sm mb-4" style={sans}>{item.desc}</p>
                <div className="text-red-600 font-black text-xl" style={priceFont}>{item.price}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AFTER HOURS PARTY ───────────────────────────────── */}
      <section id="rave" className="py-0 relative overflow-hidden">
        <div className="bg-gradient-to-br from-black via-red-950 to-black">
          {/* grain */}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }} />

          <div className="relative z-10 max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 mb-8">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-red-300" style={sans}>
                  Coming Soon
                </span>
              </div>
             
              <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-4" style={serif}>
                Coffee<br />
                <span className="text-red-400 italic">Rave</span><br />
                Party
              </h2>

              <p className="text-white/60 text-lg leading-relaxed mb-8" style={sans}>
                Live sets, curated energy, and late-night service built for people who stay a little longer.
              </p>
               <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/40 rounded-full px-4 py-2 mb-8">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-400 text-xs font-bold tracking-widest uppercase" style={sans}>Upcoming Event</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
                {[
                  { icon: Calendar, label: "Date", val: "April 30, 2026" },
                  { icon: Clock, label: "Doors Open", val: "8:00 PM onwards" },
                  { icon: Music2, label: "DJ", val: "DJ Kabir" },
                  { icon: Users, label: "Capacity", val: "Limited · 80 seats" },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-2 text-white/40 text-xs mb-1" style={sans}>
                      <Icon className="w-3 h-3" /> {label}
                    </div>
                    <div className="text-white font-semibold text-sm" style={sans}>{val}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
             
               
              </div>
            </div>

            {/* Poster card */}
            <div className="relative">
              <div className="relative rounded-3xl bg-gradient-to-br from-red-900/60 to-black border border-red-800/40 p-10 text-center shadow-[0_0_60px_rgba(220,38,38,0.2)]">
                <div className="relative w-28 h-28 rounded-full mx-auto mb-6 overflow-hidden border-2 border-red-500/60 bg-black shadow-[0_0_28px_rgba(220,38,38,0.45)]">
                  <video
                    src="/videos/coffee-rave-dj-kabir.mp4"
                    aria-label="DJ Kabir event preview"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover scale-110 saturate-125 contrast-110"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-red-950/10 to-white/10 mix-blend-screen" />
                  <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/10" />
                </div>
                <div className="text-red-400 text-xs tracking-[0.3em] uppercase font-semibold mb-3" style={sans}>RAD ROOM Presents</div>
                <h3 className="text-4xl font-black text-white mb-2" style={serif}>After Hours</h3>
                <p className="text-white/40 text-sm mb-6" style={sans}>Vol. 01 · April 2026</p>

                <div className="flex justify-center gap-3 flex-wrap">
                  {["Craft Bar", "Live DJ", "Signature Sets", "Arena Duels"].map(tag => (
                    <span key={tag} className="bg-red-600/20 border border-red-600/30 text-red-300 text-xs px-3 py-1 rounded-full" style={sans}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 text-white/30 text-xs" style={sans}>
                  radroom.in · Indore, MP
                </div>
              </div>

              {/* glow */}
              <div className="absolute -inset-4 rounded-3xl bg-red-600/10 blur-2xl -z-10" />
            </div>
          </div>
        </div>
      </section>

       {/* ── GAMING SECTION ──────────────────────────────────── */}
      <section id="gaming" className="py-24 bg-black text-white relative overflow-hidden">
        <style>{`
          @keyframes hexSpin    { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes hexSpinRev { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
          @keyframes hexPulse   { 0%,100% { opacity:.08; transform:scale(1); } 50% { opacity:.18; transform:scale(1.06); } }
          @keyframes floatY     { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-10px); } }
          @keyframes redGlow    { 0%,100% { box-shadow:0 0 18px rgba(220,38,38,.45); } 50% { box-shadow:0 0 44px rgba(220,38,38,.85),0 0 80px rgba(220,38,38,.25); } }
          @keyframes ringPing      { 0% { transform:scale(.9); opacity:.7; } 100% { transform:scale(1.6); opacity:0; } }
          @keyframes marqueeScroll { 0% { transform:translateX(0); } 100% { transform:translateX(-50%); } }
        `}</style>

        {/* ── decorative background hexagons ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div style={{ position:'absolute', top:'-70px', right:'-70px', width:'300px', height:'300px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.06)', animation:'hexSpin 35s linear infinite' }} />
          <div style={{ position:'absolute', bottom:'-50px', left:'-50px', width:'220px', height:'220px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.05)', animation:'hexSpinRev 25s linear infinite' }} />
          <div style={{ position:'absolute', top:'35%', left:'4%', width:'72px', height:'72px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.1)', animation:'hexPulse 4s ease-in-out infinite' }} />
          <div style={{ position:'absolute', top:'20%', right:'6%', width:'54px', height:'54px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.12)', animation:'hexPulse 3.5s ease-in-out infinite 1s' }} />
          <div style={{ position:'absolute', bottom:'20%', right:'12%', width:'40px', height:'40px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.09)', animation:'hexPulse 5s ease-in-out infinite 0.5s' }} />
        </div>

        {/* ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] rounded-full bg-red-700/15 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 relative z-10">

          {/* ── Central console hexagon ── */}
          <div className="flex justify-center mb-14">
            <div className="relative" style={{ animation:'floatY 3.5s ease-in-out infinite' }}>
              {/* ping rings */}
              <div style={{ position:'absolute', inset:'-16px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.18)', animation:'ringPing 2.4s ease-out infinite' }} />
              <div style={{ position:'absolute', inset:'-8px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.22)', animation:'ringPing 2.4s ease-out infinite .6s' }} />
              {/* outer spinning frame */}
              <div style={{ width:'132px', height:'132px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'linear-gradient(135deg,rgba(220,38,38,0.7),rgba(80,0,0,0.4))', animation:'hexSpin 9s linear infinite', position:'absolute', top:'-6px', left:'-6px' }} />
              {/* main hex body */}
              <div className="flex items-center justify-center" style={{ width:'120px', height:'120px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'linear-gradient(160deg,#1c0000,#0a0000)', position:'relative', zIndex:1, animation:'redGlow 2.5s ease-in-out infinite' }}>
                <Gamepad2 className="w-12 h-12 text-red-400" style={{ filter:'drop-shadow(0 0 10px rgba(220,38,38,0.9))' }} />
              </div>
            </div>
          </div>

          <div className="text-center mb-16">
            <p className="text-red-500 text-xs tracking-[0.3em] uppercase font-semibold mb-4" style={sans}>Arena Lounge</p>
            <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-4" style={serif}>
              Ready to <span className="text-red-500 italic">Level Up?</span>
            </h2>
            <p className="text-white/40 max-w-lg mx-auto leading-relaxed" style={sans}>
              A premium setup, smooth performance, and member rewards that turn every session into something you can use.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              { icon: Gamepad2, title: "Check In", desc: "Choose your station and settle into a setup designed for long sessions.", delay: "0s" },
              { icon: Star,     title: "Earn", desc: "Collect 10 coins per minute and unlock rewards as you play.", delay: "0.5s" },
              { icon: Coffee,   title: "Redeem", desc: "Use coins for beverages, snacks, merchandise, and member-only drops.", delay: "1s" },
            ].map(({ icon: Icon, title, desc, delay }, i) => (
              <div key={i} className="bg-black border-2 border-red-600 shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:shadow-[0_0_28px_rgba(220,38,38,0.65)] hover:border-red-400 rounded-2xl p-8 text-center transition-all duration-300 group cursor-pointer hover:scale-105">
                {/* hexagon icon */}
                <div className="flex justify-center mb-6">
                  <div className="relative" style={{ animation:`floatY 3s ease-in-out infinite`, animationDelay: delay }}>
                    {/* outer hex */}
                    <div style={{ width:'64px', height:'64px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(220,38,38,0.18)', transition:'all .3s' }} />
                    {/* inner hex */}
                    <div style={{ width:'50px', height:'50px', clipPath:'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background:'rgba(10,0,0,0.9)', position:'absolute', top:'7px', left:'7px' }} />
                    {/* icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-red-400 group-hover:text-red-300 transition-colors duration-300" style={{ filter:'drop-shadow(0 0 6px rgba(220,38,38,0.6))' }} />
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-black mb-2 text-white" style={serif}>{title}</h3>
                <p className="text-white/40 text-sm leading-relaxed" style={sans}>{desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <a
              href={GAMING_URL}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-black via-red-800 to-red-600 hover:from-black hover:via-red-700 hover:to-red-500 text-white font-black text-sm sm:text-lg px-6 sm:px-12 py-3 sm:py-5 rounded-xl sm:rounded-2xl border-2 border-red-700/50 hover:border-red-400 shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_32px_rgba(220,38,38,0.65)] transition-all duration-300 hover:scale-105"
              style={sans}
            >
              <Gamepad2 className="w-5 h-5" />
              Enter Lounge
              <ArrowRight className="w-5 h-5" />
            </a>
            <p className="text-white/30 text-sm mt-4" style={sans}>
              Get <span className="text-red-500 font-bold">50 welcome coins</span> on sign up
            </p>
          </div>
        </div>
      </section>

 {/* ── DJ GIG SIGNUP ───────────────────────────────────── */}
      <section id="dj-gigs" className="relative min-h-[560px] flex items-center overflow-hidden">
        {/* DJ console background */}
        <img
          src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1920&q=80"
          alt="DJ Console"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* layered dark overlays — keep left dark for text, let right show the console */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-24 w-full">
  
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 mb-8">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-red-300" style={sans}>
                  Coming Soon
                </span>
              </div>

            <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-4" style={serif}>
              The Decks<br />
              <span className="text-red-400 italic">Are Live.</span>
            </h2>

            <p className="text-white/60 text-lg leading-relaxed mb-4" style={sans}>
              RAD ROOM presents immersive DJ nights with elevated sound, expressive lighting, and a distinctly after-hours mood.
            </p>

            {/* Event details row */}
            <div className="flex flex-wrap gap-5 mb-10 text-sm" style={sans}>
              {/* {[
                { icon: Calendar, text: "March 22, 2025" },
                { icon: Clock,    text: "8 PM – 2 AM" },
                { icon: Music2,   text: "DJ Aryan + DJ Mira" },
                { icon: Users,    text: "Limited · 100 seats" },
              ].map(({ icon: Icon, text }) => (
                <span key={text} className="flex items-center gap-2 text-white/50">
                  <Icon className="w-4 h-4 text-red-500" /> {text}
                </span>
              ))} */}
            </div>

            {/* Email signup */}
            {gigSuccess ? (
              <div className="flex items-center gap-3 bg-green-900/30 border border-green-500/40 rounded-2xl px-6 py-4">
                <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-green-300 font-semibold" style={sans}>You're on the list!</p>
                  <p className="text-green-400/60 text-sm" style={sans}>We'll notify you when access opens.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGigSignup} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={gigEmail}
                  onChange={e => setGigEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 bg-white/10 border border-white/20 focus:border-red-500 focus:outline-none text-white placeholder-white/30 rounded-xl px-5 py-3.5 text-sm transition-colors"
                  style={sans}
                />
                <button
                  type="submit"
                  disabled={gigLoading}
                  className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 hover:scale-105 whitespace-nowrap"
                  style={sans}
                >
                  {gigLoading ? (
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {gigLoading ? "Saving…" : "Join Waitlist"}
                </button>
              </form>
            )}

            {gigError && (
              <p className="mt-3 text-red-400 text-sm" style={sans}>{gigError}</p>
            )}

            <p className="mt-4 text-white/20 text-xs" style={sans}>
              No noise. Just one update when bookings open.
            </p>
          </div>
      </section>
      
      {/* ── CAFE GALLERY ────────────────────────────────────── */}
      <section className="py-20 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 mb-10">
          <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-3" style={sans}>The Space</p>
          <h2 className="text-4xl md:text-5xl font-bold text-stone-900" style={serif}>
            A closer look before you walk in.
          </h2>
        </div>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[170px] gap-4 grid-flow-dense">
            {cafeImages.map((img, i) => {
              const collageClass =
                i === 0
                  ? "sm:col-span-2 sm:row-span-2"
                  : i === 1
                  ? "lg:col-span-2"
                  : i === 2
                  ? "sm:row-span-2"
                  : i === 3
                  ? "lg:col-span-2"
                  : "sm:col-span-2 lg:col-span-1 lg:row-span-2";

              return (
                <div
                  key={i}
                  className={`rounded-2xl relative overflow-hidden group cursor-pointer bg-black border border-stone-200/40 ${collageClass}`}
                >
                  <img
                    src={img.photo}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors duration-300" />
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-white/20 backdrop-blur text-white text-[10px] font-semibold px-2.5 py-1 rounded-full" style={sans}>
                      {img.tag}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/85 to-transparent z-10">
                    <h3 className="text-white font-bold text-lg leading-tight" style={serif}>{img.title}</h3>
                    <p className="text-white/70 text-xs mt-1" style={sans}>{img.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────── */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-4" style={sans}>Reviews</p>
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900" style={serif}>
              People come once.<br />Then make it a routine.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-stone-50 border border-stone-100 rounded-2xl p-7 hover:border-red-200 hover:shadow-md transition-all duration-200">
                <Quote className="w-6 h-6 text-red-200 mb-4" />
                <p className="text-stone-600 leading-relaxed mb-6 text-lg" style={serif}>"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={t.photo} alt={t.name} loading="lazy" decoding="async" className="w-11 h-11 rounded-full object-cover" />
                    <div>
                      <div className="font-semibold text-stone-900" style={sans}>{t.name}</div>
                      <div className="text-xs text-stone-400 flex items-center gap-1" style={sans}>
                        <MapPin className="w-3 h-3" /> {t.location}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 text-red-500 fill-red-500" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid lg:grid-cols-[0.8fr_1.2fr] gap-6 items-start">
            <div>
              <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-3" style={sans}>Add Review</p>
              <h3 className="text-3xl md:text-4xl font-bold text-stone-900 mb-3" style={serif}>
                Share your RAD ROOM moment.
              </h3>
              <p className="text-stone-500 leading-relaxed" style={sans}>
                Tell us what worked for you. New reviews are checked before they appear publicly.
              </p>
            </div>

            {reviewSuccess ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6 flex items-start gap-4">
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-800" style={sans}>Review submitted</p>
                  <p className="text-green-700/70 text-sm mt-1" style={sans}>Thanks. We will review it before publishing.</p>
                  <button
                    type="button"
                    onClick={() => setReviewSuccess(false)}
                    className="mt-4 text-sm font-semibold text-green-800 hover:text-green-950"
                    style={sans}
                  >
                    Add another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="bg-stone-50 border border-stone-100 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="review-name" className="block text-xs font-semibold text-stone-500 mb-1" style={sans}>Name</label>
                    <input
                      id="review-name"
                      required
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-red-400"
                      style={sans}
                    />
                  </div>
                  <div>
                    <label htmlFor="review-email" className="block text-xs font-semibold text-stone-500 mb-1" style={sans}>Email</label>
                    <input
                      id="review-email"
                      type="email"
                      required
                      value={reviewEmail}
                      onChange={(e) => setReviewEmail(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-red-400"
                      style={sans}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
                  <div>
                    <label htmlFor="review-location" className="block text-xs font-semibold text-stone-500 mb-1" style={sans}>Location</label>
                    <input
                      id="review-location"
                      value={reviewLocation}
                      onChange={(e) => setReviewLocation(e.target.value)}
                      placeholder="Indore"
                      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-red-400"
                      style={sans}
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-stone-500 mb-1" style={sans}>Rating</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setReviewRating(rating)}
                          aria-label={`${rating} star rating`}
                          className="w-9 h-9 rounded-lg border border-stone-200 bg-white flex items-center justify-center hover:border-red-300"
                        >
                          <Star className={`w-4 h-4 ${rating <= reviewRating ? "text-red-500 fill-red-500" : "text-stone-300"}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="review-text" className="block text-xs font-semibold text-stone-500 mb-1" style={sans}>Review</label>
                  <textarea
                    id="review-text"
                    required
                    minLength={10}
                    maxLength={900}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="min-h-[120px] w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-red-400 resize-y"
                    style={sans}
                  />
                </div>

                {reviewError && <p className="text-red-600 text-sm" style={sans}>{reviewError}</p>}

                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl transition-all duration-200"
                  style={sans}
                >
                  {reviewLoading ? (
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {reviewLoading ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

     

     

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className="bg-black border-t border-white/10 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-1 mb-3">
                <RadMark className="w-9 h-9 text-white" />
                <img src="/logo.png" alt="RAD ROOM" className="h-5 mt-2" />
              </div>
              <p className="text-white/30 text-sm max-w-xs leading-relaxed" style={sans}>
                Thoughtfully crafted drinks, premium stations, and late-night energy in the heart of Indore.
              </p>
            </div>

            {/* Links */}
            <div className="flex gap-16">
              <div>
                <div className="text-white/20 text-xs tracking-widest uppercase font-semibold mb-4" style={sans}>Explore</div>
                <div className="flex flex-col gap-2">
                  {[["Menu", "#menu"], ["Discover", "#story"], ["Events", "#rave"], ["Reviews", "#testimonials"]].map(([l, href]) => (
                    <a key={l} href={href} className="text-white/40 hover:text-white text-sm transition-colors" style={sans}>{l}</a>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-white/20 text-xs tracking-widest uppercase font-semibold mb-4" style={sans}>Play</div>
                <div className="flex flex-col gap-2">
                  {[["Play Lounge", GAMING_URL], ["Book Station", GAMING_URL], ["Rewards", GAMING_URL], ["Login", "/login"]].map(([l, href]) => (
                    <a key={l} href={href} className="text-white/40 hover:text-red-400 text-sm transition-colors" style={sans}>{l}</a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/20" style={sans}>
            <span>© {new Date().getFullYear()} RAD ROOM. All rights reserved.</span>

          </div>
        </div>
      </footer>
    </div>
  );
};

export default CafeLanding;
