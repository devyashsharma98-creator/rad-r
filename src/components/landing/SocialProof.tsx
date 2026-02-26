import { Star, Quote, Webcam } from "lucide-react";
import type { ReactNode } from "react";

const testimonials = [
  {
    name: "Alex K.",
    tier: "Gold",
    text: "Best gaming cafe in town! The rewards system keeps me coming back. Already earned enough for free snacks every week.",
    avatar: "🎮",
  },
  {
    name: "Priya S.",
    tier: "Diamond",
    text: "Love the atmosphere and the loyalty program. The staff is super friendly and the PCs are top-notch!",
    avatar: "👾",
  },
  {
    name: "Mike R.",
    tier: "Silver",
    text: "The coin system is addictive! I've redeemed 3 mousepads and countless energy drinks. 10/10 would recommend.",
    avatar: "🕹️",
  },
];

const stats = [
  { value: "100+", label: "Active Gamers" },
  { value: "50,000+", label: "Coins Earned" },
  { value: "500+", label: "Rewards Claimed" },
  { value: "4.9★", label: "Rating" },
];

type GamingOption = {
  label: string;
  color: string;
  darkColor: string;
  icon?: string;
  iconNode?: ReactNode;
};

const gamingOptions: GamingOption[] = [
  { icon: "🎮", label: "PS5", color: "from-red-50 to-red-100", darkColor: "from-red-600/20 to-red-900/10" },
  { icon: "🖥️", label: "Gaming PC", color: "from-orange-50 to-orange-100", darkColor: "from-orange-600/20 to-orange-900/10" },
  {
    iconNode: <Webcam className="w-9 h-9 text-red-500 dark:text-red-400" />,
    label: "Streaming",
    color: "from-red-50 to-orange-50",
    darkColor: "from-red-700/20 to-red-950/10",
  },
  { icon: "🥽", label: "VR Station", color: "from-red-50 to-red-100", darkColor: "from-red-500/20 to-orange-700/10" },
  { icon: "🎛️", label: "Live Techno/House", color: "from-orange-50 to-red-50", darkColor: "from-red-600/20 to-orange-800/10" },
  { icon: "🍕", label: "Food & Drinks", color: "from-orange-50 to-orange-100", darkColor: "from-orange-700/20 to-red-900/10" },
];

export const SocialProof = () => {
  return (
    <section className="py-20 bg-gray-50 dark:bg-black">
      <div className="container mx-auto px-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-display font-black text-gray-900 dark:text-white mb-2">
                {stat.value}
              </div>
              <div className="text-gray-500 dark:text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-display font-bold mb-4 text-gray-900 dark:text-white">
            WHAT GAMERS SAY
          </h2>
          <p className="text-gray-500 dark:text-muted-foreground">Join our community of satisfied players</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-white dark:glass-card hover-lift border border-gray-100 dark:border-border hover:border-red-200 dark:hover:border-primary/30 shadow-sm dark:shadow-none transition-all duration-300"
            >
              <Quote className="w-8 h-8 text-red-300 dark:text-primary/30 mb-4" />
              <p className="text-gray-500 dark:text-muted-foreground mb-6 line-clamp-4">
                "{testimonial.text}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-primary/10 border border-red-100 dark:border-primary/30 flex items-center justify-center text-2xl">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-foreground">{testimonial.name}</div>
                  <div className="text-sm text-red-500 dark:text-primary">{testimonial.tier} Tier</div>
                </div>
              </div>
              <div className="flex gap-1 mt-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-red-400 text-red-400 dark:fill-primary dark:text-primary" />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Gaming Options */}
        <div className="mt-16">
          <h3 className="text-2xl font-display font-bold text-center mb-8 text-gray-900 dark:text-white">
            AVAILABLE OPTIONS
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 max-w-5xl mx-auto">
            {gamingOptions.map((item, i) => (
              <div
                key={i}
                className="group relative p-6 rounded-xl bg-white dark:bg-zinc-950 border-2 border-gray-100 dark:border-red-900/30 hover:border-red-200 dark:hover:border-red-500/50 flex flex-col items-center justify-center hover:scale-105 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-red-100 dark:hover:shadow-xl dark:hover:shadow-red-900/20 shadow-sm dark:shadow-none"
              >
                <div
                  className={`w-16 h-16 rounded-xl bg-gradient-to-br ${item.color} dark:bg-black/40 border border-red-100 dark:border-red-600/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 ${item.icon ? "text-4xl" : ""}`}
                >
                  {item.iconNode ?? item.icon}
                </div>
                <div className="font-display font-bold text-gray-900 dark:text-white text-sm text-center">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
