import { Star, Quote } from "lucide-react";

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

export const SocialProof = () => {
  return (
    <section className="py-20 cyber-gradient grid-pattern">
      <div className="container mx-auto px-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-display font-black gradient-text mb-2">
                {stat.value}
              </div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-display font-bold mb-4">
            WHAT GAMERS <span className="text-accent">SAY</span>
          </h2>
          <p className="text-muted-foreground">Join our community of satisfied players</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl glass-card hover-lift border border-border hover:border-primary/30 transition-all duration-300"
            >
              <Quote className="w-8 h-8 text-primary/30 mb-4" />
              <p className="text-muted-foreground mb-6 line-clamp-4">
                "{testimonial.text}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-2xl">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-primary">{testimonial.tier} Tier</div>
                </div>
              </div>
              <div className="flex gap-1 mt-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Photo gallery placeholder */}
        <div className="mt-16">
          <h3 className="text-2xl font-display font-bold text-center mb-8">OUR GAMING SPACE</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-xl bg-card/50 border border-border hover:border-primary/30 flex items-center justify-center text-4xl hover-lift cursor-pointer transition-all duration-300"
              >
                {["🎮", "🖥️", "🎧", "🕹️", "⌨️", "🖱️"][i]}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
