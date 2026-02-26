import { useState } from "react";
import { UserPlus, Gamepad2, Gift, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: UserPlus,
    title: "Sign Up",
    description: "Create your account and get 50 bonus coins instantly",
  },
  {
    icon: Gamepad2,
    title: "Start Gaming",
    description: "Play at any station and earn 1 coin per minute",
  },
  {
    icon: Gift,
    title: "Claim Rewards",
    description: "Redeem your coins for snacks, drinks, and exclusive merch",
  },
];

export const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section className="py-20 bg-white dark:cyber-gradient dark:grid-pattern">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-display font-bold mb-4 text-gray-900 dark:text-foreground">
            HOW IT WORKS
          </h2>
          <p className="text-gray-700 dark:text-muted-foreground max-w-2xl mx-auto">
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
                <div className="hidden dark:md:block absolute top-12 left-[60%] w-full h-0.5 bg-red-800/40">
                  <ChevronRight className="hidden dark:block absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 text-red-500" />
                </div>
              )}

              <div
                className={cn(
                  "relative p-8 rounded-2xl bg-transparent border-2 border-red-700/50 transition-all duration-300 dark:bg-black dark:border-red-600",
                  activeStep === index
                    ? "border-red-500 shadow-[0_0_24px_rgba(239,68,68,0.45)]"
                    : "shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:shadow-[0_0_22px_rgba(220,38,38,0.6)] hover:border-red-500 dark:hover:border-red-400"
                )}
              >
                {/* Step number */}
                <div className={cn(
                  "absolute -top-4 -left-2 w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm bg-white border-2 border-red-700 dark:bg-black",
                  activeStep === index
                    ? "border-red-500 text-black shadow-[0_0_8px_rgba(220,38,38,0.35)] dark:text-white dark:shadow-[0_0_8px_rgba(220,38,38,0.5)]"
                    : "text-gray-900 dark:border-red-700 dark:text-red-500"
                )}>
                  {index + 1}
                </div>

                {/* Icon */}
                <div
                  className={cn(
                    "w-16 h-16 rounded-2xl bg-transparent border border-gray-400 dark:bg-black dark:border-red-600/60 shadow-none dark:shadow-[0_0_8px_rgba(220,38,38,0.25)] flex items-center justify-center mb-6 transition-all duration-300",
                    activeStep === index && "scale-110 shadow-[0_0_14px_rgba(220,38,38,0.35)] dark:shadow-[0_0_14px_rgba(220,38,38,0.45)]"
                  )}
                >
                  <step.icon
                    className={cn(
                      "w-8 h-8 text-gray-900 dark:text-white transition-all duration-300",
                      activeStep === index && "animate-pulse"
                    )}
                  />
                </div>

                {/* Content */}
                <h3 className="text-xl font-display font-bold mb-2 text-gray-900 dark:text-white">{step.title}</h3>
                <p className="text-gray-700 dark:text-gray-400">{step.description}</p>

              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
