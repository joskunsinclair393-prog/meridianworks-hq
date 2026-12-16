export interface Answers {
  name: string;
  kind: string;
  url: string;
  noSite: boolean;
  city: string;
  jobs: string[];
  tone: string;
  approval: string;
}

export interface Group {
  title: string;
  items: string[];
}

export const KINDS = ["Bakery or café", "Bike or repair shop", "Florist", "Health clinic", "Salon or spa", "Retail shop", "Fitness or studio", "Something else"];

export const JOBS = [
  "Answer customer messages",
  "Book visits or take orders",
  "Send reminders and win back customers",
  "Post videos and updates on social media",
  "Keep my website up to date",
  "Handle forms and paperwork",
];

export const TONES = ["Friendly and warm", "Professional and short", "Playful and casual"];

export const APPROVALS = [
  "Show me every reply first",
  "Send routine replies, ask me about the rest",
  "Handle most things and flag only the unusual",
];

const place = (a: Answers) => a.city.trim() || "your area";
const thing = (a: Answers) => a.kind.toLowerCase();

// Fallback plan, used when the AI call isn't available. Built only from the owner's answers.
export function buildPlan(a: Answers): Group[] {
  const g: Group[] = [];
  const tone = a.tone.split(" ")[0].toLowerCase();
  if (a.jobs.includes(JOBS[0])) {
    g.push({
      title: "Customer messages",
      items: [
        `Answers texts, chats and emails day and night in a ${tone} voice`,
        `Answers questions about hours, prices and what ${a.name || "you"} offers`,
        "Hands anything it isn't sure about to you",
      ],
    });
  }
  if (a.jobs.includes(JOBS[1])) {
    g.push({
      title: "Bookings and orders",
      items: [
        "Books visits or takes orders around your schedule",
        "Holds the time or the stock while the customer confirms",
        "Sends a confirmation straight away",
      ],
    });
  }
  if (a.jobs.includes(JOBS[2])) {
    g.push({
      title: "Follow-up",
      items: [
        "Sends reminders before visits and pickups",
        `Checks in with customers who haven't been back to your ${thing(a)}`,
        "Asks happy customers for a review",
      ],
    });
  }
  if (a.jobs.includes(JOBS[3])) {
    g.push({
      title: "Social media",
      items: [
        "Cuts your clips into short videos",
        "Writes captions in your voice",
        "Schedules posts and waits for your OK",
      ],
    });
  }
  if (a.jobs.includes(JOBS[4])) {
    g.push({
      title: "Website",
      items: [
        "Updates hours, prices and promotions when you tell it",
        `Keeps your details right for people searching in ${place(a)}`,
        "Drafts announcements for your approval",
      ],
    });
  }
  if (a.jobs.includes(JOBS[5])) {
    g.push({
      title: "Paperwork",
      items: [
        "Sends and collects forms before a visit",
        "Keeps customer contact details tidy",
        "Prepares quotes and invoices for you to check",
      ],
    });
  }
  return g;
}

export function describe(a: Answers): string {
  return [
    `Business: ${a.name}.`,
    `Type: ${a.kind}.`,
    `Location: ${a.city}.`,
    a.noSite ? "No website yet." : `Website: ${a.url}.`,
    `Wants help with: ${a.jobs.join(", ")}.`,
    `Voice: ${a.tone}.`,
    `Approval: ${a.approval}.`,
  ].join(" ");
}
