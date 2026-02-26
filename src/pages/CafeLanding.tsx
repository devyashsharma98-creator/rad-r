import { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  Coffee, Star, MapPin, Clock, Wifi, Gamepad2,
  ChevronRight, ArrowRight, Quote, Music2, Calendar,
  Ticket, ChevronLeft, Users, Heart, Send, CheckCircle2,
} from "lucide-react";
import { RadMark } from "@/components/branding/RadMark";
import { supabase } from "@/integrations/supabase/client";

/* ─── Google Fonts injector ─────────────────────────────────── */
const useGoogleFonts = () => {
  useEffect(() => {
    const id = "rad-cafe-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,900;1,500;1,700&family=DM+Sans:wght@300;400;500;600&family=Space+Grotesk:wght@700&display=swap";
    document.head.appendChild(link);
  }, []);
};

/* ─── Data ───────────────────────────────────────────────────── */
const slides = [
  {
    label: "Morning Ritual",
    sublabel: "Mahalaxmi Nagr, Indore",
    quote: "Every great day starts with a perfect pour.",
    accent: "text-amber-200",
    photo: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1920&q=80",
  },
  {
    label: "The Studio",
    sublabel: "20 Premium Gaming Stations",
    quote: "Play harder. Earn more. Level up every session.",
    accent: "text-red-300",
    photo: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80",
  },
  {
    label: "Made With Hands",
    sublabel: "Barista-crafted, always",
    quote: "Not a machine. A barista who cares.",
    accent: "text-amber-200",
    photo: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=1920&q=80",
  },
  {
    label: "Your Third Place",
    sublabel: "Come as you are",
    quote: "Between home and work, there's RAD ROOM.",
    accent: "text-rose-200",
    photo: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1920&q=80",
  },
  {
    label: "Midnight Sessions",
    sublabel: "Open till 12 AM",
    quote: "When the city sleeps, we're just getting started.",
    accent: "text-indigo-200",
    photo: "https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=1920&q=80",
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
    tag: "Cafe Vibes",
    photo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Barista at Work",
    desc: "Craft in every cup",
    tag: "Behind the Bar",
    photo: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Gaming Den",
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
    text: "Best vibe in the city. The cold brew is insane and the gaming setups are next level. Literally live here on weekends.",
  },
  {
    name: "Priya M.",
    rating: 5,
    location: "Indore",
    photo: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=100&q=80",
    text: "Finally a cafe that gets it — great coffee AND great games. The hazelnut latte pairs perfectly with a Valorant session.",
  },
  {
    name: "Rohan K.",
    rating: 5,
    location: "Indore",
    photo: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=100&q=80",
    text: "Came for the coffee, stayed for the gaming. Earned enough coins in one visit to get a free frappé. Obsessed.",
  },
  {
    name: "Sneha T.",
    rating: 5,
    location: "Indore",
    photo: "https://images.unsplash.com/photo-1614644147798-f8c0fc9da7f6?auto=format&fit=crop&w=100&q=80",
    text: "The aesthetic is unmatched. Feels like a premium lounge. Staff is super friendly and the playlists are fire.",
  },
];

const GAMING_URL = "/arena";

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
const sans  = { fontFamily: "'DM Sans', system-ui, sans-serif" };
const priceFont = { fontFamily: "'Space Grotesk', monospace", letterSpacing: "-0.02em" };

/* ─── Component ─────────────────────────────────────────────── */
export const CafeLanding = () => {
  useGoogleFonts();

  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const [gigEmail, setGigEmail]     = useState("");
  const [gigLoading, setGigLoading] = useState(false);
  const [gigSuccess, setGigSuccess] = useState(false);
  const [gigError, setGigError]     = useState("");

  const handleGigSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gigEmail.trim()) return;
    setGigLoading(true);
    setGigError("");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from("event_subscribers")
      .insert({ email: gigEmail.trim(), event_name: "DJ Gig Vol.01", source: "cafe-landing" });
    setGigLoading(false);
    if (error) {
      if (error.code === "23505") {
        setGigError("You're already on the list!");
      } else {
        setGigError("Something went wrong. Try again.");
      }
    } else {
      setGigSuccess(true);
      setGigEmail("");
    }
  };

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  /* auto-play */
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", () => setCurrentSlide(emblaApi.selectedScrollSnap()));
    const id = setInterval(() => emblaApi.scrollNext(), 4000);
    return () => clearInterval(id);
  }, [emblaApi]);

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden" style={sans}>

      {/* ── NAV ─────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-1">
            <RadMark className="w-10 h-10 text-white" />
            <img src="/logo.png" alt="RAD ROOM" className="h-5 mt-2" />
          </div>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-white/60">
            <a href="#story"        className="hover:text-red-400 transition-colors">Our Story</a>
            <a href="#menu"         className="hover:text-red-400 transition-colors">Menu</a>
            <a href="#rave"         className="hover:text-red-400 transition-colors">Events</a>
            <a href="#testimonials" className="hover:text-red-400 transition-colors">Reviews</a>
            <a href="#gaming"       className="hover:text-red-400 transition-colors">Gaming</a>
          </div>

        </div>
      </nav>

      {/* ── HERO SLIDER ─────────────────────────────────────── */}
      <section className="pt-16 relative">
        <div className="overflow-hidden h-[90vh] min-h-[560px]" ref={emblaRef}>
          <div className="flex h-full">
            {slides.map((s, i) => (
              <div
                key={i}
                className="flex-[0_0_100%] relative flex items-center justify-center bg-black"
                style={{ backgroundImage: `url(${s.photo})`, backgroundSize: "cover", backgroundPosition: "center" }}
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
                  <p className="text-white/75 text-lg md:text-xl italic leading-relaxed" style={serif}>
                    "{s.quote}"
                  </p>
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
              <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4 shrink-0" /> 20+ Gaming Stations</span>
              <span className="flex items-center gap-2"><Star className="w-4 h-4 shrink-0" /> 4.9 Rated · 2K+ Members</span>
              {/* duplicate for seamless loop */}
              <span className="flex items-center gap-2"><Clock className="w-4 h-4 shrink-0" /> Open Daily · 10 AM – 12 AM</span>
              <span className="flex items-center gap-2"><Wifi className="w-4 h-4 shrink-0" /> Free High-Speed WiFi</span>
              <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4 shrink-0" /> 20+ Gaming Stations</span>
              <span className="flex items-center gap-2"><Star className="w-4 h-4 shrink-0" /> 4.9 Rated · 2K+ Members</span>
            </div>
          </div>
        </div>
        {/* Desktop: static flex row */}
        <div className="hidden md:flex max-w-6xl mx-auto px-6 justify-between items-center gap-3">
          <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Open Daily · 10 AM – 12 AM</span>
          <span className="flex items-center gap-2"><Wifi className="w-4 h-4" /> Free High-Speed WiFi</span>
          <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4" /> 20+ Gaming Stations</span>
          <span className="flex items-center gap-2"><Star className="w-4 h-4" /> 4.9 Rated · 2K+ Members</span>
        </div>
      </div>

      {/* ── OUR STORY ───────────────────────────────────────── */}
      <section id="story" className="py-28 bg-stone-50">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
          <div>
            <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-5" style={sans}>
              Our Story
            </p>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-6 text-stone-900" style={serif}>
              Born from late nights,<br />
              <em>great coffee</em>, and<br />
              too many respawns.
            </h2>
            <p className="text-stone-500 text-lg leading-relaxed mb-5" style={sans}>
              We were tired of choosing between a good cup and a good game. So we built the space we always wanted — a cafe that takes coffee seriously and a lounge that takes gaming seriously.
            </p>
            <p className="text-stone-500 text-lg leading-relaxed mb-8" style={sans}>
              RAD ROOM is Indore's first premium gaming cafe. Every bean is sourced. Every screen is calibrated. Every visit earns you something back.
            </p>
            <div className="flex gap-10">
              {[["2024", "Founded"], ["2K+", "Members"], ["4.9 ★", "Rated"]].map(([v, l]) => (
                <div key={l}>
                  <div className="text-3xl font-black text-red-600" style={serif}>{v}</div>
                  <div className="text-xs text-stone-400 font-medium mt-1 tracking-widest uppercase" style={sans}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Image mosaic */}
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 rounded-2xl h-56 relative overflow-hidden bg-black"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80')", backgroundSize: "cover", backgroundPosition: "center" }}>
              <div className="absolute inset-0 bg-black/40" />
              <div className="absolute bottom-4 left-4 z-10">
                <p className="text-white font-semibold text-sm" style={sans}>Specialty Coffee Bar</p>
                <p className="text-white/50 text-xs mt-0.5" style={sans}>Single origin · Hand crafted</p>
              </div>
            </div>
            <div className="rounded-2xl h-48 relative overflow-hidden bg-black"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=500&q=80')", backgroundSize: "cover", backgroundPosition: "center" }}>
              <div className="absolute inset-0 bg-black/40" />
              <div className="absolute bottom-3 left-3 z-10">
                <p className="text-white font-semibold text-xs" style={sans}>Gaming Zone</p>
              </div>
            </div>
            <div className="rounded-2xl h-48 relative overflow-hidden bg-black"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=500&q=80')", backgroundSize: "cover", backgroundPosition: "center" }}>
              <div className="absolute inset-0 bg-black/40" />
              <div className="absolute bottom-3 left-3 z-10">
                <p className="text-white font-semibold text-xs" style={sans}>Earn Rewards</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CAFE GALLERY ────────────────────────────────────── */}
      <section className="py-20 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 mb-10">
          <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-3" style={sans}>The Space</p>
          <h2 className="text-4xl md:text-5xl font-bold text-stone-900" style={serif}>
            Feel it before you visit.
          </h2>
        </div>
        <div className="flex gap-4 px-6 overflow-x-auto pb-4 max-w-6xl mx-auto scrollbar-hide snap-x snap-mandatory">
          {cafeImages.map((img, i) => (
            <div
              key={i}
              className="snap-start flex-shrink-0 w-64 h-80 rounded-2xl relative overflow-hidden group cursor-pointer bg-black"
              style={{ backgroundImage: `url(${img.photo})`, backgroundSize: "cover", backgroundPosition: "center" }}
            >
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors duration-300" />
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-white/20 backdrop-blur text-white text-[10px] font-semibold px-2.5 py-1 rounded-full" style={sans}>
                  {img.tag}
                </span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 to-transparent z-10 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <h3 className="text-white font-bold text-lg leading-tight" style={serif}>{img.title}</h3>
                <p className="text-white/60 text-xs mt-1" style={sans}>{img.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── MENU ────────────────────────────────────────────── */}
      <section id="menu" className="py-24 bg-stone-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-4" style={sans}>Our Menu</p>
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4" style={serif}>
              Crafted with obsession.
            </h2>
            <p className="text-stone-400 max-w-xl mx-auto leading-relaxed" style={sans}>
              Every cup is brewed to perfection. Sourced from single-origin farms, made by baristas who care.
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
                  <img src={item.photo} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-stone-900 text-lg mb-1" style={serif}>{item.name}</h3>
                <p className="text-stone-400 text-sm mb-4" style={sans}>{item.desc}</p>
                <div className="text-red-600 font-black text-xl" style={priceFont}>{item.price}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COFFEE RAVE PARTY ───────────────────────────────── */}
      <section id="rave" className="py-0 relative overflow-hidden">
        <div className="bg-gradient-to-br from-black via-red-950 to-black">
          {/* grain */}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }} />

          <div className="relative z-10 max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
            <div>
              {/* Event badge */}
              <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/40 rounded-full px-4 py-2 mb-8">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-400 text-xs font-bold tracking-widest uppercase" style={sans}>Upcoming Event</span>
              </div>

              <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-4" style={serif}>
                Coffee<br />
                <span className="text-red-400 italic">Rave</span><br />
                Night
              </h2>

              <p className="text-white/60 text-lg leading-relaxed mb-8" style={sans}>
                Barista battles. Live DJ sets. Cold brew flowing all night. This is what happens when cafe culture meets rave culture.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
                {[
                  { icon: Calendar, label: "Date", val: "March 15, 2025" },
                  { icon: Clock, label: "Doors Open", val: "8:00 PM onwards" },
                  { icon: Music2, label: "DJ", val: "DJ Rishi + 2 more" },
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
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold px-7 py-4 rounded-2xl transition-all duration-200 hover:scale-105"
                  style={sans}
                >
                  <Ticket className="w-4 h-4" />
                  RSVP Free · Limited Seats
                </a>
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-2 border border-white/20 text-white/70 hover:text-white hover:border-white/40 font-medium px-6 py-4 rounded-2xl transition-all duration-200"
                  style={sans}
                >
                  <Heart className="w-4 h-4" /> Save Event
                </a>
              </div>
            </div>

            {/* Poster card */}
            <div className="relative">
              <div className="relative rounded-3xl bg-gradient-to-br from-red-900/60 to-black border border-red-800/40 p-10 text-center shadow-[0_0_60px_rgba(220,38,38,0.2)]">
                <div className="w-20 h-20 rounded-full mx-auto mb-6 overflow-hidden border-2 border-red-600/40 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
                  <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=200&q=80" alt="Coffee" className="w-full h-full object-cover" />
                </div>
                <div className="text-red-400 text-xs tracking-[0.3em] uppercase font-semibold mb-3" style={sans}>RAD ROOM Presents</div>
                <h3 className="text-4xl font-black text-white mb-2" style={serif}>Coffee Rave</h3>
                <p className="text-white/40 text-sm mb-6" style={sans}>Vol. 01 · March 2025</p>

                <div className="flex justify-center gap-3 flex-wrap">
                  {["Cold Brew Bar", "Live DJ", "Barista Battle", "Gaming"].map(tag => (
                    <span key={tag} className="bg-red-600/20 border border-red-600/30 text-red-300 text-xs px-3 py-1 rounded-full" style={sans}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 text-white/30 text-xs" style={sans}>
                  radroom.in · Indore, Maharashtra
                </div>
              </div>

              {/* glow */}
              <div className="absolute -inset-4 rounded-3xl bg-red-600/10 blur-2xl -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────── */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-red-500 text-xs tracking-[0.25em] uppercase font-semibold mb-4" style={sans}>Reviews</p>
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900" style={serif}>
              People don't just visit.<br />They come back.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-stone-50 border border-stone-100 rounded-2xl p-7 hover:border-red-200 hover:shadow-md transition-all duration-200">
                <Quote className="w-6 h-6 text-red-200 mb-4" />
                <p className="text-stone-600 leading-relaxed mb-6 text-lg" style={serif}>"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={t.photo} alt={t.name} className="w-11 h-11 rounded-full object-cover" />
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
            <p className="text-red-500 text-xs tracking-[0.3em] uppercase font-semibold mb-4" style={sans}>Gaming Lounge</p>
            <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-4" style={serif}>
              Ready to <span className="text-red-500 italic">Dominate?</span>
            </h2>
            <p className="text-white/40 max-w-lg mx-auto leading-relaxed" style={sans}>
              20 premium stations. Earn 10 coins every minute. Redeem for free coffee, snacks, and merch.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              { icon: Gamepad2, title: "Play", desc: "Book a station, grab a coffee, start earning coins from minute one.", delay: "0s" },
              { icon: Star,     title: "Earn", desc: "10 coins per minute. Level up, unlock achievements, top the leaderboard.", delay: "0.5s" },
              { icon: Coffee,   title: "Redeem", desc: "Swap coins for free drinks, snacks, merch, and exclusive rewards.", delay: "1s" },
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
              Enter the Gaming Lounge
              <ArrowRight className="w-5 h-5" />
            </a>
            <p className="text-white/30 text-sm mt-4" style={sans}>
              Get <span className="text-red-500 font-bold">50 free coins</span> on sign up
            </p>
          </div>
        </div>
      </section>

      {/* ── DJ GIG SIGNUP ───────────────────────────────────── */}
      <section className="relative min-h-[560px] flex items-center overflow-hidden">
        {/* DJ console background */}
        <img
          src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1920&q=80"
          alt="DJ Console"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* layered dark overlays — keep left dark for text, let right show the console */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-24 w-full">
          <div className="max-w-xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/40 rounded-full px-4 py-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-bold tracking-widest uppercase" style={sans}>Next Gig · March 2025</span>
            </div>

            <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-4" style={serif}>
              The Decks<br />
              <span className="text-red-400 italic">Are Live.</span>
            </h2>

            <p className="text-white/60 text-lg leading-relaxed mb-4" style={sans}>
              RAD ROOM is bringing Indore's most immersive DJ nights — pulsing beats, cold brews, and neon-lit gaming. Don't miss the drop.
            </p>

            {/* Event details row */}
            <div className="flex flex-wrap gap-5 mb-10 text-sm" style={sans}>
              {[
                { icon: Calendar, text: "March 22, 2025" },
                { icon: Clock,    text: "8 PM – 2 AM" },
                { icon: Music2,   text: "DJ Aryan + DJ Mira" },
                { icon: Users,    text: "Limited · 100 seats" },
              ].map(({ icon: Icon, text }) => (
                <span key={text} className="flex items-center gap-2 text-white/50">
                  <Icon className="w-4 h-4 text-red-500" /> {text}
                </span>
              ))}
            </div>

            {/* Email signup */}
            {gigSuccess ? (
              <div className="flex items-center gap-3 bg-green-900/30 border border-green-500/40 rounded-2xl px-6 py-4">
                <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-green-300 font-semibold" style={sans}>You're on the list!</p>
                  <p className="text-green-400/60 text-sm" style={sans}>We'll ping you when tickets drop.</p>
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
                  {gigLoading ? "Saving…" : "Notify Me"}
                </button>
              </form>
            )}

            {gigError && (
              <p className="mt-3 text-red-400 text-sm" style={sans}>{gigError}</p>
            )}

            <p className="mt-4 text-white/20 text-xs" style={sans}>
              No spam. Just one ping when tickets go live.
            </p>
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
                <RadMark className="w-9 h-9 text-red-600" />
                <img src="/logo.png" alt="RAD ROOM" className="h-5 mt-2" />
              </div>
              <p className="text-white/30 text-sm max-w-xs leading-relaxed" style={sans}>
                Indore's premier coffee and gaming lounge. Where every visit earns you something back.
              </p>
            </div>

            {/* Links */}
            <div className="flex gap-16">
              <div>
                <div className="text-white/20 text-xs tracking-widest uppercase font-semibold mb-4" style={sans}>Cafe</div>
                <div className="flex flex-col gap-2">
                  {["Menu", "Our Story", "Events", "Reviews"].map(l => (
                    <a key={l} href={`#${l.toLowerCase()}`} className="text-white/40 hover:text-white text-sm transition-colors" style={sans}>{l}</a>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-white/20 text-xs tracking-widest uppercase font-semibold mb-4" style={sans}>Gaming</div>
                <div className="flex flex-col gap-2">
                  {[["Gaming Lounge", GAMING_URL], ["Book Station", GAMING_URL], ["Rewards", GAMING_URL], ["Login", "/login"]].map(([l, href]) => (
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
