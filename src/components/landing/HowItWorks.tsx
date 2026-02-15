import { useState } from "react";
import { UserPlus, Gamepad2, Gift, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: UserPlus,
    title: "Sign Up",
    description: "Create your account and get 50 bonus coins instantly",
    color: "text-red-500",
    bgColor: "bg-red-950/50",
    borderColor: "border-red-600",
    hoverBorder: "border-red-500",
    shadowColor: "shadow-red-900/30",
  },
  {
    icon: Gamepad2,
    title: "Start Gaming",
    description: "Play at any station and earn 1 coin per minute",
    color: "text-orange-500",
    bgColor: "bg-red-950/50",
    borderColor: "border-orange-500",
    hoverBorder: "border-orange-500",
    shadowColor: "shadow-orange-900/30",
  },
  {
    icon: Gift,
    title: "Claim Rewards",
    description: "Redeem your coins for snacks, drinks, and exclusive merch",
    color: "text-red-500",
    bgColor: "bg-red-950/50",
    borderColor: "border-red-500",
    hoverBorder: "border-red-500",
    shadowColor: "shadow-red-900/30",
  },
];

export const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section className="py-20 cyber-gradient grid-pattern">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-display font-bold mb-4">
            HOW IT <span className="text-red-500">WORKS</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Start earning rewards in just 3 simple steps
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <div
              key={index}
              className={cn(
                "relative group cursor-pointer",
                "transition-all duration-300 ease-out"
              )}
              onMouseEnter={() => setActiveStep(index)}
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[60%] w-full h-0.5 bg-border">
                  <ChevronRight className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
                </div>
              )}

              <div
                className={cn(
                  "relative p-8 rounded-2xl glass-card hover-lift",
                  "border transition-all duration-300",
                  activeStep === index ? step.borderColor : "border-border"
                )}
              >
                {/* Step number */}
                <div className={cn(
                  "absolute -top-4 -left-2 w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm",
                  activeStep === index
                    ? `bg-red-950/50 border-2 ${step.borderColor} ${step.color}`
                    : "bg-background border border-border text-muted-foreground"
                )}>
                  {index + 1}
                </div>

                {/* Icon */}
                <div
                  className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300",
                    step.bgColor,
                    activeStep === index && "scale-110"
                  )}
                >
                  <step.icon
                    className={cn(
                      "w-8 h-8 transition-all duration-300",
                      step.color,
                      activeStep === index && "animate-pulse"
                    )}
                  />
                </div>

                {/* Content */}
                <h3 className="text-xl font-display font-bold mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>

                {/* Animated indicator */}
                <div
                  className={cn(
                    "absolute bottom-0 left-0 h-1 rounded-b-2xl transition-all duration-500",
                    activeStep === index
                      ? `w-full ${step.bgColor.replace("/10", "/50")}`
                      : "w-0"
                  )}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
