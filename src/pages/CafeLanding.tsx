import { useState } from "react";
import { Coffee, Star, MapPin, Clock, Wifi, Gamepad2, ChevronRight, ArrowRight, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Arjun S.",
    avatar: "AS",
    rating: 5,
    text: "Best vibe in the city. The cold brew is insane and the gaming setups are next level. Literally live here on weekends.",
  },
  {
    name: "Priya M.",
    rating: 5,
    avatar: "PM",
    text: "Finally a cafe that gets it — great coffee AND great games. The hazelnut latte pairs perfectly with a Valorant session.",
  },
  {
    name: "Rohan K.",
    rating: 5,
    avatar: "RK",
    text: "Came for the coffee, stayed for the gaming. Earned enough coins in one visit to get a free frappé. Obsessed.",
  },
  {
    name: "Sneha T.",
    rating: 5,
    avatar: "ST",
    text: "The aesthetic is unmatched. Feels like a premium lounge. Staff is super friendly and the playlists are 🔥",
  },
];

const menu = [
  { name: "RAD Espresso", desc: "Double shot, velvety crema", price: "₹180", tag: "Bestseller" },
  { name: "Midnight Cold Brew", desc: "18-hr steeped, dark & smooth", price: "₹220", tag: "New" },
  { name: "Hazelnut Latte", desc: "Silky, nutty, perfect balance", price: "₹240", tag: null },
  { name: "Red Velvet Frappé", desc: "Signature red cream blend", price: "₹280", tag: "Signature" },
  { name: "Matcha Oat Latte", desc: "Ceremonial grade, oat milk", price: "₹260", tag: null },
  { name: "Caramel Macchiato", desc: "Vanilla, caramel, espresso layers", price: "₹250", tag: null },
];

const GAMING_URL = "https://play.radroom.in"; // update to actual subdomain

export const CafeLanding = () => {
  const [activeMenu, setActiveMenu] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors">

      {/* ── NAV ─────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur border-b border-red-100 dark:border-red-900/40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center">
              <Coffee className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-foreground">RAD ROOM</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#menu" className="hover:text-red-600 dark:hover:text-primary transition-colors">Menu</a>
            <a href="#experience" className="hover:text-red-600 dark:hover:text-primary transition-colors">Experience</a>
            <a href="#testimonials" className="hover:text-red-600 dark:hover:text-primary transition-colors">Reviews</a>
            <a href="#gaming" className="hover:text-red-600 dark:hover:text-primary transition-colors">Gaming</a>
          </div>
          <a
            href="#gaming"
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-5 py-2.5 rounded-full transition-colors"
          >
            Play Now
          </a>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────── */}
      <section className="pt-20 min-h-screen flex items-center relative overflow-hidden bg-gradient-to-br from-white via-red-50/40 to-white dark:from-black dark:via-red-950/30 dark:to-black">
        {/* decorative blobs */}
        <div className="absolute top-20 right-0 w-[600px] h-[600px] rounded-full bg-red-100/60 dark:bg-red-900/30 blur-3xl -translate-y-1/4 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-red-50 dark:bg-red-950/40 blur-2xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 rounded-full px-4 py-1.5 text-red-600 dark:text-red-300 text-sm font-semibold mb-6">
              <MapPin className="w-3.5 h-3.5" />
              Now Open · Pune
            </div>
            <h1 className="text-5xl md:text-7xl font-black leading-[1.05] tracking-tight mb-6">
              Where<br />
              <span className="text-red-600">Coffee</span><br />
              Meets Play.
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-md leading-relaxed">
              A premium cafe experience paired with a state-of-the-art gaming lounge. Sip, game, earn rewards — all under one roof.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#menu"
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-200 hover:scale-105 flex items-center gap-2"
              >
                Explore Menu <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#gaming"
                className="border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white dark:border-red-700 dark:text-red-100 dark:hover:bg-red-900 dark:hover:text-white font-bold px-8 py-4 rounded-2xl transition-all duration-200"
              >
                Gaming Lounge
              </a>
            </div>
            {/* quick stats */}
            <div className="flex gap-8 mt-12">
              {[["4.9★", "Rating"], ["2000+", "Happy Guests"], ["50+", "Gaming Titles"]].map(([val, label]) => (
                <div key={label}>
                  <div className="text-2xl font-black text-red-600">{val}</div>
                  <div className="text-xs text-muted-foreground font-medium mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero image mosaic */}
          <div className="grid grid-cols-2 gap-3 h-[480px]">
            <div className="col-span-2 rounded-3xl bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/60 dark:to-red-800/40 overflow-hidden flex items-center justify-center h-56">
              <div className="text-center">
                <Coffee className="w-16 h-16 text-red-500 mx-auto mb-2" />
                <p className="text-red-700 dark:text-red-200 font-semibold text-sm">Specialty Coffee Bar</p>
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-zinc-900 dark:to-zinc-800 overflow-hidden flex items-center justify-center">
              <div className="text-center">
                <Gamepad2 className="w-10 h-10 text-gray-500 dark:text-zinc-300 mx-auto mb-1" />
                <p className="text-gray-600 dark:text-zinc-200 font-semibold text-xs">Gaming Zone</p>
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/70 dark:to-red-900/50 overflow-hidden flex items-center justify-center">
              <div className="text-center">
                <Star className="w-10 h-10 text-red-400 dark:text-red-300 mx-auto mb-1" />
                <p className="text-red-600 dark:text-red-200 font-semibold text-xs">Rewards Program</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INFO STRIP ──────────────────────────────────────── */}
      <div className="bg-red-600 text-white py-4">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center md:justify-between items-center gap-4 text-sm font-medium">
          <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Open Daily · 10 AM – 12 AM</span>
          <span className="flex items-center gap-2"><Wifi className="w-4 h-4" /> Free High-Speed WiFi</span>
          <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4" /> 20+ Gaming Stations</span>
          <span className="flex items-center gap-2"><Coffee className="w-4 h-4" /> 30+ Specialty Drinks</span>
        </div>
      </div>

      {/* ── MENU ────────────────────────────────────────────── */}
      <section id="menu" className="py-24 bg-white dark:bg-black">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-red-600 font-bold text-sm tracking-widest uppercase mb-3">Our Menu</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">Crafted with Obsession</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">Every cup is brewed to perfection. Sourced from single-origin farms, made by our baristas.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {menu.map((item, i) => (
              <div
                key={i}
                className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                  activeMenu === i
                    ? "border-red-500 bg-red-50 dark:bg-red-950/40 scale-[1.02]"
                    : "border-gray-100 dark:border-red-900/30 bg-white dark:bg-black/70 hover:border-red-200 dark:hover:border-red-600 hover:scale-[1.01]"
                }`}
                onMouseEnter={() => setActiveMenu(i)}
                onMouseLeave={() => setActiveMenu(null)}
              >
                {item.tag && (
                  <span className="absolute top-4 right-4 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                    {item.tag}
                  </span>
                )}
                <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-800/40 flex items-center justify-center mb-4">
                  <Coffee className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-foreground text-lg mb-1">{item.name}</h3>
                <p className="text-muted-foreground text-sm mb-4">{item.desc}</p>
                <div className="text-red-600 font-black text-xl">{item.price}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EXPERIENCE ──────────────────────────────────────── */}
      <section id="experience" className="py-24 bg-red-600 text-white">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-red-200 font-bold text-sm tracking-widest uppercase mb-3">The RAD Experience</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight mb-6">
              Not Just a Cafe.<br />It's a Vibe.
            </h2>
            <p className="text-red-100 text-lg leading-relaxed mb-8">
              We built RAD ROOM as a space where you can unwind, connect, and have fun. Premium setups, curated playlists, barista-crafted drinks — it all comes together.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                ["🎮", "PS5 & Xbox Series X"],
                ["☕", "Single Origin Brews"],
                ["🏆", "Weekly Tournaments"],
                ["🎵", "Live DJ Nights"],
              ].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-3 bg-red-700/50 rounded-xl px-4 py-3 text-sm font-semibold">
                  <span className="text-lg">{icon}</span> {label}
                </div>
              ))}
            </div>
          </div>
          {/* feature grid */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Premium Stations", val: "20+" },
              { label: "Coffee Varieties", val: "30+" },
              { label: "Coins per Minute", val: "10" },
              { label: "Happy Members", val: "2K+" },
            ].map(({ label, val }) => (
              <div key={label} className="bg-red-700/40 rounded-2xl p-6 text-center">
                <div className="text-4xl font-black mb-1">{val}</div>
                <div className="text-red-200 text-sm font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────── */}
      <section id="testimonials" className="py-24 bg-white dark:bg-black">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-red-600 font-bold text-sm tracking-widest uppercase mb-3">Reviews</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">People Love RAD ROOM</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-gray-50 dark:bg-card border border-gray-100 dark:border-red-900/30 rounded-2xl p-6 hover:border-red-200 dark:hover:border-red-600/50 hover:bg-red-50/30 dark:hover:bg-red-950/20 transition-all duration-200">
                <Quote className="w-6 h-6 text-red-300 dark:text-red-500/70 mb-3" />
                <p className="text-gray-700 dark:text-muted-foreground leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-sm">
                      {t.avatar}
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-foreground">{t.name}</span>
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
        {/* red glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-red-700/20 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <p className="text-red-500 font-bold text-sm tracking-widest uppercase mb-3">Gaming Lounge</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">
              Ready to <span className="text-red-500">Dominate?</span>
            </h2>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">
              20 premium stations. Earn coins every minute. Redeem for free coffee, snacks, and merch.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              { icon: Gamepad2, title: "Play", desc: "Book a station, grab a coffee, start earning coins from minute one." },
              { icon: Star, title: "Earn", desc: "10 coins per minute played. Level up, unlock achievements, top the leaderboard." },
              { icon: Coffee, title: "Redeem", desc: "Swap coins for free drinks, snacks, merch, and exclusive rewards." },
            ].map(({ icon: Icon, title, desc }, i) => (
              <div key={i} className="bg-black border-2 border-red-600 shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:shadow-[0_0_22px_rgba(220,38,38,0.6)] hover:border-red-400 rounded-2xl p-8 text-center transition-all duration-300 group cursor-pointer hover:scale-105">
                <div className="w-16 h-16 rounded-2xl bg-black border border-red-600/60 shadow-[0_0_8px_rgba(220,38,38,0.25)] flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-black mb-2 text-white">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center">
            <a
              href={GAMING_URL}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-black via-red-800 to-red-600 hover:from-black hover:via-red-700 hover:to-red-500 text-white font-black text-lg px-12 py-5 rounded-2xl border-2 border-red-700/50 hover:border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] transition-all duration-300 hover:scale-105"
            >
              <Gamepad2 className="w-5 h-5" />
              Enter the Gaming Lounge
              <ChevronRight className="w-5 h-5" />
            </a>
            <p className="text-gray-500 text-sm mt-4">
              Get <span className="text-red-500 font-bold">50 free coins</span> on sign up
            </p>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className="bg-black dark:bg-zinc-950 border-t border-white/10 dark:border-red-900/40 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center">
              <Coffee className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold">RAD ROOM</span>
          </div>
          <div className="flex gap-6">
            <a href="#menu" className="hover:text-white transition-colors">Menu</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Reviews</a>
            <a href={GAMING_URL} className="hover:text-red-500 transition-colors">Gaming Lounge</a>
          </div>
          <span>© {new Date().getFullYear()} RAD ROOM. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

export default CafeLanding;
