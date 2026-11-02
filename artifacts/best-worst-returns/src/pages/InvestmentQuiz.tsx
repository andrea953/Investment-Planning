import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QUESTIONS, scoreAnswers, SERVICES } from "./investmentQuizData";
import type { ServiceId } from "./investmentQuizData";

export default function InvestmentQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const complete = answers.length === QUESTIONS.length;
  const current = QUESTIONS[step];
  const result = useMemo(() => complete ? scoreAnswers(answers) : null, [answers, complete]);
  const answeredCount = answers.filter((answer) => answer !== undefined).length;

  const choose = (optionIndex: number) => {
    setAnswers((existing) => {
      const next = [...existing];
      next[step] = optionIndex;
      return next;
    });
  };

  const next = () => {
    if (step < QUESTIONS.length - 1 && answers[step] !== undefined) setStep((value) => value + 1);
    else if (step === QUESTIONS.length - 1 && answers[step] !== undefined) setStep(QUESTIONS.length);
  };

  const restart = () => {
    setAnswers([]);
    setStep(0);
  };

  const leaders = result?.leaders ?? [];
  const tied = leaders.length > 1;

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-7 sm:mb-10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary mb-3">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          A Modern Cents learning tool
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">
          Investment Management Quiz
        </h1>
        <p className="max-w-3xl text-base sm:text-lg text-muted-foreground leading-relaxed">
          A short reflection on how you like to make decisions, get support, and spend your time. Explore service models without sharing personal financial details.
        </p>
      </header>

      <section className="quiz-paper rounded-3xl border border-border p-4 sm:p-8 lg:p-10 shadow-sm print-break-inside-avoid" aria-label="Investment Management Quiz">
        {!complete ? (
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <p className="text-sm font-semibold text-foreground" data-testid="text-quiz-step">
                Question {step + 1} <span className="text-muted-foreground font-normal">of {QUESTIONS.length}</span>
              </p>
              <p className="text-xs text-muted-foreground" data-testid="text-quiz-privacy">Your answers stay in this page and are not saved.</p>
            </div>
            <div
              className="h-2 rounded-full bg-secondary overflow-hidden mb-8"
              role="progressbar"
              aria-label="Quiz progress"
              aria-valuemin={0}
              aria-valuemax={QUESTIONS.length}
              aria-valuenow={answeredCount}
              data-testid="progress-quiz"
            >
              <div className="quiz-progress-fill h-full rounded-full bg-primary" style={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }} />
            </div>

            <div key={current.id} className="animate-in fade-in slide-in-from-right-2 duration-300">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-3">{current.theme}</p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug mb-2" id={`question-${current.id}`}>
                {current.prompt}
              </h2>
              <p className="text-sm text-muted-foreground mb-6">{current.helper}</p>

              <fieldset aria-labelledby={`question-${current.id}`}>
                <legend className="sr-only">{current.prompt}</legend>
                <div className="grid gap-3">
                  {current.options.map((option, index) => {
                    const selected = answers[step] === index;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => choose(index)}
                        data-testid={`option-${current.id}-${index + 1}`}
                        className={`quiz-choice group flex w-full items-start gap-4 rounded-2xl border p-4 sm:p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                          selected ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card/90 hover:border-primary/40 hover:bg-card"
                        }`}
                      >
                        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                          selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"
                        }`}>
                          {selected ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : String.fromCharCode(65 + index)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm sm:text-base font-semibold text-foreground leading-snug">{option.label}</span>
                          <span className="block text-sm text-muted-foreground leading-relaxed mt-1">{option.detail}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-border/70">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
                disabled={step === 0}
                data-testid="button-quiz-back"
                className="text-muted-foreground"
              >
                <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" /> Back
              </Button>
              <Button
                type="button"
                onClick={next}
                disabled={answers[step] === undefined}
                data-testid="button-quiz-next"
                className="min-w-32"
              >
                {step === QUESTIONS.length - 1 ? "See my reflections" : "Continue"}
                <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
              </Button>
            </div>
            <p className="sr-only" aria-live="polite" data-testid="status-quiz-progress">
              Question {step + 1} of {QUESTIONS.length}. {answeredCount} answered.
            </p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">Your reflection</p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight" data-testid="heading-quiz-results">
                  {tied ? "A couple of approaches stand out" : "One approach stands out in your answers"}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">This is a conversation starter, not a verdict. No model is inherently best.</p>
              </div>
              <Button type="button" variant="outline" onClick={restart} data-testid="button-quiz-restart" className="no-print shrink-0">
                <RotateCcw className="h-4 w-4 mr-2" aria-hidden="true" /> Start over
              </Button>
            </div>

            <div className={`grid gap-4 ${tied ? "md:grid-cols-2" : "grid-cols-1"}`} data-testid="content-quiz-results">
              {leaders.map((id) => {
                const service = SERVICES[id];
                const alignedAnswers = QUESTIONS.map((question, index) => {
                  const option = question.options[answers[index]];
                  return { question, option, points: option?.points[id] ?? 0 };
                }).filter((entry) => entry.points > 0);
                return (
                  <article key={id} className="quiz-result rounded-2xl border border-primary/25 bg-card p-5 sm:p-6 shadow-sm" data-testid={`result-service-${id}`}>
                    <div className="flex items-start gap-3 mb-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Check className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs uppercase tracking-wider font-semibold text-primary">A possible fit</p>
                        <h3 className="text-xl font-semibold leading-snug mt-1">{service.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{service.short}</p>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/85 mb-5">{service.description}</p>
                    <div className="mb-5 rounded-xl border border-border/70 bg-background/70 p-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-2">Examples, not endorsements</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{service.examples}</p>
                      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">Providers may offer more than one type of service, and offerings can change. Check each firm’s current services and fees.</p>
                    </div>
                    <div className="rounded-xl bg-secondary/60 p-4 mb-5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-2">Why it came up</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {alignedAnswers.map(({ question, option }) => (
                          <li key={question.id} className="leading-relaxed">
                            <span className="font-medium text-foreground">{question.theme}:</span> {option?.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mb-5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-2">A trade-off to keep in view</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{service.tradeoff}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-2">Useful questions to ask</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                        {service.questions.map((question) => <li key={question} className="leading-relaxed">{question}</li>)}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>

            {tied && (
              <div className="mt-4 rounded-xl border border-accent-foreground/15 bg-accent/50 p-4 text-sm leading-relaxed text-foreground" data-testid="notice-quiz-tie">
                Your answers point to more than one model. That can be useful: compare these approaches side by side, especially their actual service scope, fees, and access to people. The scoring is a simple guide, not a precise measurement.
              </div>
            )}

            <details className="mt-5 rounded-xl border border-border bg-card/70 p-4" data-testid="details-quiz-scoring">
              <summary className="cursor-pointer text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
                How this reflection is scored
              </summary>
              <div className="pt-3 text-sm leading-relaxed text-muted-foreground">
                Each selected answer adds 0–3 fit points to one or more models. The model(s) with the highest total are shown; equal top scores are presented together. This simple, directional scoring does not assess suitability or predict outcomes.
                <div className="mt-3 flex flex-wrap gap-2">
                  {(Object.keys(SERVICES) as ServiceId[]).map((id) => (
                    <span key={id} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground" data-testid={`score-${id}`}>
                      {SERVICES[id].title}: {result?.scores[id] ?? 0}
                    </span>
                  ))}
                </div>
              </div>
            </details>

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-border/80 bg-background/75 p-4 text-xs text-muted-foreground leading-relaxed" data-testid="disclaimer-quiz-results">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
              <p><span className="font-semibold text-foreground">Educational decision support only.</span> This quiz is not personalized financial, investment, tax, or legal advice, and does not recommend securities, a portfolio, a provider, or an asset level. Service labels overlap across firms; actual fees, services, and human support differ. Compare providers’ scope and all-in costs before making a decision. Your answers stay in this page and are not saved.</p>
            </div>
          </div>
        )}
      </section>

      {!complete && (
        <aside className="mt-5 flex items-start gap-3 rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5 text-sm text-muted-foreground leading-relaxed">
          <ShieldCheck className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
          <p><span className="font-semibold text-foreground">A private, low-pressure reflection.</span> We don’t ask about your assets, income, age, or identity. Your selections stay in this page and are not saved or sent anywhere.</p>
        </aside>
      )}
    </div>
  );
}
