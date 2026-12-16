import type { ClinicResult, ClinicType } from "./types";

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
};

function detectType(text: string): ClinicType {
  return /med\s?-?spa|botox|filler|aesthetic|laser|facial/i.test(text) ? "medspa" : "dental";
}

function detectSize(text: string): number {
  const m = text.match(/(\d+|one|two|three|four|five|six|seven|eight)[\s-]*(chair|room|bed|suite)/i);
  if (!m) return 2;
  const n = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : NUMBER_WORDS[m[1].toLowerCase()];
  return Math.min(Math.max(n || 2, 1), 50);
}

function detectCity(text: string): string {
  const m = text.match(/\bin\s+([A-Z][A-Za-z.' -]+?)(?:[,.!?]|\s+(?:with|and|that|for)\b|$)/);
  return m ? m[1].trim() : "your city";
}

export function generateClinic(input: string): ClinicResult {
  const text = input.trim();
  const type = detectType(text);
  const size = detectSize(text);
  const city = detectCity(text);
  const dental = type === "dental";
  const unit = dental ? "chair" : "room";

  const profile = dental
    ? {
        name: `${city === "your city" ? "Bright" : city} Family Dental`,
        type,
        typeLabel: "Dental clinic",
        city,
        size: `${size}-${unit} practice`,
        hours: "Mon–Fri 8am–5pm, Sat by appointment",
        services: ["Cleanings & exams", "Fillings", "Whitening", "Crowns", "New patient visits"],
        tagline: "Gentle, modern dental care for the whole family.",
      }
    : {
        name: `${city === "your city" ? "Glow" : city} Aesthetics & Med Spa`,
        type,
        typeLabel: "Med spa",
        city,
        size: `${size}-${unit} practice`,
        hours: "Tue–Sat 10am–7pm",
        services: ["Botox & fillers", "Facials", "Laser treatments", "Skin consultations", "Membership plans"],
        tagline: "Look as good as you feel, with a team you trust.",
      };

  const taskGroups = [
    {
      title: "Front desk",
      items: [
        "Answers calls and texts 24/7, in a friendly tone",
        `Books, moves and cancels appointments across your ${size} ${unit}${size > 1 ? "s" : ""}`,
        dental ? "Fills gaps in the schedule from a waitlist" : "Handles consultation requests and package questions",
        "Hands urgent or clinical questions to your staff right away",
      ],
    },
    {
      title: "Patient follow-up",
      items: [
        "Sends appointment reminders and confirmations",
        "Follows up on no-shows and offers a new time",
        dental ? "Reminds patients when 6-month cleanings are due" : "Reminds clients when treatments like Botox are due again",
        "Wins back lapsed patients with a friendly check-in",
      ],
    },
    {
      title: "Marketing",
      items: [
        `Keeps your website up to date for ${city === "your city" ? "your area" : city} searches`,
        "Asks happy patients for Google reviews",
        "Drafts local promotions and social posts for your approval",
      ],
    },
    {
      title: "Paperwork",
      items: [
        "Sends and collects intake forms before the visit",
        dental ? "Prepares insurance details and benefit checks" : "Collects consent and pre-visit forms",
        "Keeps patient contact details tidy and current",
      ],
    },
  ];

  return { profile, taskGroups };
}
