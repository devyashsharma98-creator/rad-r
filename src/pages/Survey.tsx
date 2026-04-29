import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { createSurveyResponse } from "@/services";

type Question = {
  id: string;
  prompt: string;
  options: string[];
};

const questions: Question[] = [
  {
    id: "coffee_preference",
    prompt: "What kind of coffee do you usually prefer?",
    options: ["Strong", "Mild", "Sweet", "No coffee", "Other"],
  },
  {
    id: "coffee_styles",
    prompt: "Which coffee styles do you enjoy the most?",
    options: ["Espresso", "Latte", "Cold Brew", "Cappuccino", "Iced Coffee"],
  },
  {
    id: "playstation_genres",
    prompt: "What type of games do you usually play on PlayStation?",
    options: ["Sports", "Shooting", "Racing", "Story Mode", "Fighting"],
  },
  {
    id: "cafe_games",
    prompt: "Which PS games would you most likely play at our cafe among these?",
    options: ["FC26", "GTA 5", "F1", "Wukong"],
  },
  {
    id: "dj_interest",
    prompt: "Would you be interested in weekend events with house music or techno DJs while gaming?",
    options: ["Yes", "Maybe", "No"],
  },
];

type Answers = Record<string, string>;

const TOTAL_STEPS = questions.length + 1;
const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
const sans = { fontFamily: "'DM Sans', system-ui, sans-serif" };

const useCafeFonts = () => {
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
      "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,500&family=DM+Sans:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
  }, []);
};

export default function Survey() {
  useCafeFonts();

  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [customCoffee, setCustomCoffee] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isEmailStep = step === questions.length;
  const currentQuestion = questions[step];
  const progressValue = ((Math.min(step + 1, TOTAL_STEPS)) / TOTAL_STEPS) * 100;

  const currentAnswer = useMemo(() => {
    if (isEmailStep || !currentQuestion) {
      return "";
    }

    return answers[currentQuestion.id] || "";
  }, [answers, currentQuestion, isEmailStep]);

  const canContinue = useMemo(() => {
    if (isEmailStep) {
      return /\S+@\S+\.\S+/.test(email.trim());
    }

    if (!currentQuestion) {
      return false;
    }

    if (currentQuestion.id === "coffee_preference" && currentAnswer === "Other") {
      return customCoffee.trim().length > 0;
    }

    return currentAnswer.length > 0;
  }, [currentAnswer, currentQuestion, customCoffee, email, isEmailStep]);

  const handleSelect = (questionId: string, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));

    if (questionId === "coffee_preference" && option !== "Other") {
      setCustomCoffee("");
    }
  };

  const handleNext = () => {
    if (!canContinue || isEmailStep || !currentQuestion) {
      return;
    }

    if (currentQuestion.id === "coffee_preference" && currentAnswer === "Other") {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: customCoffee.trim(),
      }));
    }

    setStep((prev) => Math.min(prev + 1, questions.length));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canContinue) {
      return;
    }

    const payload = {
      email: email.trim(),
      answers,
      submittedAt: new Date().toISOString(),
      source: "survey-page",
    };

    setSubmitting(true);
    try {
      localStorage.setItem("rad_room_survey_submission", JSON.stringify(payload));
      await createSurveyResponse({
        email: email.trim(),
        coffeePreference: answers.coffee_preference || "",
        coffeeStyles: answers.coffee_styles || "",
        playstationGenres: answers.playstation_genres || "",
        cafeGames: answers.cafe_games || "",
        djInterest: answers.dj_interest || "",
        source: "survey-page",
      });
      setSubmitted(true);
      toast({
        title: "Survey submitted",
        description: "Thanks for sharing your preferences.",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not submit the survey.";
      toast({
        title: "Submission issue",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen text-foreground transition-colors duration-300"
      style={{
        background:
          "radial-gradient(circle at top, rgba(239,68,68,0.12), transparent 26%), linear-gradient(180deg, hsl(var(--background)) 0%, color-mix(in srgb, hsl(var(--background)) 92%, #7c2d12 8%) 100%)",
      }}
    >
      <div className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.24em] text-muted-foreground" style={sans}>
              <span>RAD ROOM Survey</span>
              <span>
                Step {Math.min(step + 1, TOTAL_STEPS)} / {TOTAL_STEPS}
              </span>
            </div>
            <Progress value={progressValue} className="h-2 bg-muted" />
          </div>
        </div>
      </div>

      <main className="mx-auto flex min-h-[calc(100vh-84px)] max-w-5xl items-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid w-full gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <section className="flex flex-col justify-between">
            <div>
              <div
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-red-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-red-700 dark:text-red-200"
                style={sans}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Quick preference check
              </div>
              <h1 className="max-w-md text-4xl font-black leading-tight text-foreground sm:text-5xl" style={serif}>
                Help us shape the cafe experience.
              </h1>
            </div>
          </section>

          <section className="rounded-[32px] border border-border/70 bg-card/85 p-6 shadow-[0_24px_80px_rgba(120,53,15,0.10)] backdrop-blur-xl dark:shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:p-8">
            {submitted ? (
              <div className="flex min-h-[460px] flex-col items-start justify-center">
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="text-3xl font-black text-foreground" style={serif}>You are in.</h2>
                <p className="mt-3 max-w-lg text-base leading-7 text-muted-foreground" style={sans}>
                  Thanks for filling this out. We saved your preferences locally and added your email to the survey list.
                </p>
                <div className="mt-8">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
                    style={sans}
                  >
                    Back to RAD ROOM
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : isEmailStep ? (
              <form className="flex min-h-[460px] flex-col justify-between" onSubmit={handleSubmit}>
                <div>
                  <div className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground" style={sans}>
                    Final step
                  </div>
                  <h2 className="max-w-xl text-3xl font-black leading-tight text-foreground sm:text-4xl" style={serif}>
                    Where should we send updates once this goes live?
                  </h2>
                  <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground" style={sans}>
                    Drop your email and we&apos;ll keep you in the loop.
                  </p>

                  <div className="mt-8">
                    <label htmlFor="survey-email" className="mb-3 block text-sm font-medium text-foreground/80" style={sans}>
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="survey-email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="h-14 rounded-2xl border-border bg-background/80 pl-11 text-foreground placeholder:text-muted-foreground"
                        style={sans}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex items-center justify-between gap-4">
                  <Button type="button" variant="ghost" onClick={handleBack} className="text-muted-foreground hover:bg-muted hover:text-foreground" style={sans}>
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={!canContinue || submitting}
                    className="rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                    style={sans}
                  >
                    {submitting ? "Submitting..." : "Submit survey"}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex min-h-[460px] flex-col justify-between">
                <div>
                  <div className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground" style={sans}>
                    Question {step + 1}
                  </div>
                  <h2 className="max-w-xl text-3xl font-black leading-tight text-foreground sm:text-4xl" style={serif}>
                    {currentQuestion.prompt}
                  </h2>

                  <div className="mt-8 grid gap-3">
                    {currentQuestion.options.map((option) => {
                      const isSelected =
                        currentAnswer === option ||
                        (currentQuestion.id === "coffee_preference" &&
                          option === "Other" &&
                          currentAnswer !== "" &&
                          !currentQuestion.options.slice(0, 4).includes(currentAnswer));

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleSelect(currentQuestion.id, option)}
                          className={`flex w-full items-center justify-between rounded-2xl border px-4 py-4 text-left text-base font-medium transition-all ${
                            isSelected
                              ? "border-red-400 bg-red-500/10 text-foreground shadow-[0_0_0_1px_rgba(248,113,113,0.25)]"
                              : "border-border bg-background/75 text-foreground hover:border-red-300/60 hover:bg-muted/50"
                          }`}
                          style={sans}
                        >
                          <span>{option}</span>
                          <span className={`h-3 w-3 rounded-full ${isSelected ? "bg-red-400" : "bg-muted-foreground/30"}`} />
                        </button>
                      );
                    })}
                  </div>

                  {currentQuestion.id === "coffee_preference" && currentAnswer === "Other" && (
                    <div className="mt-4">
                      <label htmlFor="coffee-other" className="mb-2 block text-sm font-medium text-foreground/75" style={sans}>
                        Tell us your preference
                      </label>
                      <Input
                        id="coffee-other"
                        value={customCoffee}
                        onChange={(event) => setCustomCoffee(event.target.value)}
                        placeholder="Write your answer"
                        className="h-12 rounded-2xl border-border bg-background/80 text-foreground placeholder:text-muted-foreground"
                        style={sans}
                      />
                    </div>
                  )}
                </div>

                <div className="mt-10 flex items-center justify-between gap-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleBack}
                    disabled={step === 0}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
                    style={sans}
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={!canContinue}
                    className="rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                    style={sans}
                  >
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
