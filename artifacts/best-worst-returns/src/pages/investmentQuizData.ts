export type ServiceId = "diy" | "robo" | "online" | "advisor";

export type QuizOption = {
  label: string;
  detail: string;
  points: Record<ServiceId, number>;
};

export type QuizQuestion = {
  id: string;
  theme: string;
  prompt: string;
  helper: string;
  options: QuizOption[];
};

export const SERVICES: Record<ServiceId, {
  title: string;
  short: string;
  description: string;
  examples: string;
  tradeoff: string;
  questions: string[];
}> = {
  diy: {
    title: "DIY / self-directed investing",
    short: "You stay in the driver’s seat",
    description: "You choose and manage investments yourself. That can mean the most direct control and the lowest direct service cost.",
    examples: "Interactive Brokers, Qtrade, Questrade, and Wealthsimple’s self-directed service.",
    tradeoff: "Research, investment decisions, monitoring, and emotional discipline all sit with you.",
    questions: [
      "What tools and research are included, and what costs are charged by the platform?",
      "How will I keep my decisions aligned with a plan during market swings?",
    ],
  },
  robo: {
    title: "Robo-advisor",
    short: "Digital management, lighter-touch support",
    description: "A digital service generally manages and rebalances a portfolio automatically, with human support that may be limited or standardized.",
    examples: "Questwealth and Wealthsimple Managed.",
    tradeoff: "It can be convenient and typically lower-cost than full-service advice, but support and customization vary.",
    questions: [
      "What does the automated service do, and what decisions remain mine?",
      "When can I speak with a person, and is that support included?",
    ],
  },
  online: {
    title: "Online portfolio manager",
    short: "Professional management through a digital relationship",
    description: "A portfolio is professionally managed through an online relationship. Some providers offer more portfolio choice and human access than a basic automated service.",
    examples: "Justwealth and Modern Advisor.",
    tradeoff: "Fees, portfolio choices, and the amount of human support differ. Firms use labels such as “robo” and “online portfolio manager” differently; they are not definitive regulatory categories.",
    questions: [
      "Who makes portfolio decisions, and how much choice do I have?",
      "What human support is available, how often, and at what additional cost?",
    ],
  },
  advisor: {
    title: "Full-service financial advisor / AUM",
    short: "An ongoing personal relationship",
    description: "An advisor relationship may include investment management and coordination across broader financial planning needs. Fees are often based on assets managed.",
    examples: "A traditional full-service advisor relationship where the fee is based on assets under management (AUM).",
    tradeoff: "More personal interaction and potentially broader planning generally come with higher cost. Compare the actual scope and all fees.",
    questions: [
      "Which planning services are included, and which are billed separately?",
      "How is the fee calculated, what is the total dollar cost, and what conflicts should I understand?",
    ],
  },
};

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "responsibility",
    theme: "Decision-making",
    prompt: "How involved would you like to be in choosing investments?",
    helper: "There is no preferred answer. Think about what would feel sustainable.",
    options: [
      { label: "I want to make and manage the decisions", detail: "I’m comfortable being responsible for the choices.", points: { diy: 3, robo: 0, online: 0, advisor: 0 } },
      { label: "I’d like a system to handle routine portfolio decisions", detail: "Automation sounds helpful; I can follow a defined process.", points: { diy: 0, robo: 3, online: 1, advisor: 0 } },
      { label: "I prefer professional management, with a digital-first relationship", detail: "I want a manager involved without a traditional ongoing advisor relationship.", points: { diy: 0, robo: 1, online: 3, advisor: 1 } },
      { label: "I want to work decisions through with an advisor", detail: "A continuing personal relationship matters to me.", points: { diy: 0, robo: 0, online: 1, advisor: 3 } },
    ],
  },
  {
    id: "monitoring",
    theme: "Time & attention",
    prompt: "How much time and interest do you have for monitoring investments?",
    helper: "Consider an ordinary busy month, not an ideal one.",
    options: [
      { label: "I enjoy following markets and can make time for it", detail: "I’m willing to research, check in, and take action.", points: { diy: 3, robo: 0, online: 0, advisor: 0 } },
      { label: "I’d rather monitoring and rebalancing happen automatically", detail: "I want to stay hands-off for routine portfolio upkeep.", points: { diy: 0, robo: 3, online: 1, advisor: 0 } },
      { label: "I want professionals to manage it, with occasional check-ins", detail: "I prefer delegation with a digital way to stay connected.", points: { diy: 0, robo: 1, online: 3, advisor: 1 } },
      { label: "I want regular conversations and someone to help keep me on track", detail: "Personal follow-through would be valuable.", points: { diy: 0, robo: 0, online: 1, advisor: 3 } },
    ],
  },
  {
    id: "support",
    theme: "Support style",
    prompt: "When a question comes up, what kind of support feels right?",
    helper: "Support models range widely, even among firms with similar labels.",
    options: [
      { label: "I’ll find the information and decide for myself", detail: "Guides and self-serve tools are enough.", points: { diy: 3, robo: 0, online: 0, advisor: 0 } },
      { label: "A clear digital help centre or standardized support", detail: "I value quick, straightforward answers.", points: { diy: 0, robo: 3, online: 1, advisor: 0 } },
      { label: "Access to a person when needed, mostly online", detail: "I want a human option without frequent meetings.", points: { diy: 0, robo: 1, online: 3, advisor: 1 } },
      { label: "A dedicated advisor I can talk things through with", detail: "Context and an ongoing relationship matter.", points: { diy: 0, robo: 0, online: 1, advisor: 3 } },
    ],
  },
  {
    id: "planning",
    theme: "Planning needs",
    prompt: "How much coordination across financial decisions would be useful?",
    helper: "This is about the type of support you want, not your finances.",
    options: [
      { label: "I’m focused on managing investments myself", detail: "I don’t need investment management connected to broader planning.", points: { diy: 3, robo: 0, online: 0, advisor: 0 } },
      { label: "I want investment management, not broader planning", detail: "A straightforward digital investing service fits my preference.", points: { diy: 0, robo: 3, online: 2, advisor: 0 } },
      { label: "Some planning conversations would be useful", detail: "I’d like professional management and a bit of planning context.", points: { diy: 0, robo: 0, online: 3, advisor: 1 } },
      { label: "I value coordination across several financial topics", detail: "A broader ongoing planning relationship could help.", points: { diy: 0, robo: 0, online: 1, advisor: 3 } },
    ],
  },
  {
    id: "human",
    theme: "Human access",
    prompt: "How important is access to a human professional?",
    helper: "Think about how often you might want to talk, not just whether it is available.",
    options: [
      { label: "Not important; I’m comfortable working independently", detail: "I’m happy to own the process.", points: { diy: 3, robo: 1, online: 0, advisor: 0 } },
      { label: "Useful occasionally, but not central", detail: "I can use digital tools for most things.", points: { diy: 0, robo: 3, online: 1, advisor: 0 } },
      { label: "Important as an option, especially for portfolio questions", detail: "A digital relationship with human access appeals to me.", points: { diy: 0, robo: 1, online: 3, advisor: 1 } },
      { label: "Very important; I want regular personal conversations", detail: "I value an ongoing advisor relationship.", points: { diy: 0, robo: 0, online: 1, advisor: 3 } },
    ],
  },
  {
    id: "tradeoff",
    theme: "Cost & control",
    prompt: "Which trade-off feels more comfortable to you?",
    helper: "Costs are only one part of fit; compare the full service and fee structure.",
    options: [
      { label: "More control and lower direct service cost, with more work for me", detail: "I’m willing to take on the research and decisions.", points: { diy: 3, robo: 0, online: 0, advisor: 0 } },
      { label: "Convenience at a typically lower cost than full-service advice", detail: "I’d like routine management without much interaction.", points: { diy: 0, robo: 3, online: 1, advisor: 0 } },
      { label: "Professional management and digital convenience; I’ll compare fees", detail: "I want to understand what support and choice the fee includes.", points: { diy: 0, robo: 1, online: 3, advisor: 1 } },
      { label: "More personal support, if the scope and cost are clear", detail: "I’m open to higher costs for a broader relationship that fits.", points: { diy: 0, robo: 0, online: 1, advisor: 3 } },
    ],
  },
];

export function scoreAnswers(answers: number[]) {
  const scores: Record<ServiceId, number> = { diy: 0, robo: 0, online: 0, advisor: 0 };
  answers.forEach((answerIndex, questionIndex) => {
    const option = QUESTIONS[questionIndex]?.options[answerIndex];
    if (option) {
      (Object.keys(scores) as ServiceId[]).forEach((id) => {
        scores[id] += option.points[id];
      });
    }
  });
  const highScore = Math.max(...Object.values(scores));
  const leaders = (Object.keys(scores) as ServiceId[]).filter((id) => scores[id] === highScore);
  return { scores, leaders };
}
