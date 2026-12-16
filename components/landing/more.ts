// Example content for the later scenes of the scroll demo. All made up.
export interface More {
  domain: string;
  owner: string; // what the owner texted Puff
  banner: string; // what Puff put on the website
  review: { name: string; text: string; reply: string };
  recap: { label: string; value: number; suffix?: string }[];
  needsYou: string[];
}

export const MORE: Record<string, More> = {
  bakery: {
    domain: "ryeandco.com",
    owner: "Closing at 2 pm this Friday, family thing.",
    banner: "This Friday we close at 2 pm. Normal hours on Saturday.",
    review: {
      name: "Maya L.",
      text: "Best almond croissant in town, and the staff are so kind!",
      reply: "Thank you, Maya! We'll save you an almond croissant next time. See you soon.",
    },
    recap: [
      { label: "Messages answered", value: 23 },
      { label: "Orders taken", value: 6 },
      { label: "Reviews replied to", value: 3 },
    ],
    needsYou: ["Local Eats Blog wants to feature you", "A regular asked for 20% off"],
  },
  bike: {
    domain: "spokeandchain.com",
    owner: "Workshop closed Saturday, I'm at the race.",
    banner: "Workshop closed this Saturday. The shop is open for sales, 10 to 4.",
    review: {
      name: "Jordan P.",
      text: "Fixed my flat in 20 minutes and showed me how to do it myself.",
      reply: "Thanks, Jordan! Glad the lesson helped. Ride safe, and come back for a tune-up.",
    },
    recap: [
      { label: "Messages answered", value: 17 },
      { label: "Repairs booked", value: 5 },
      { label: "Reviews replied to", value: 2 },
    ],
    needsYou: ["A cycling club asked for a group discount", "A customer asked you to price match"],
  },
  florist: {
    domain: "petallane.com",
    owner: "Mother's Day pre-orders close Wednesday.",
    banner: "Mother's Day pre-orders close Wednesday at 6 pm. Order now for Sunday delivery.",
    review: {
      name: "Elena G.",
      text: "The bouquet was stunning and arrived right on time.",
      reply: "Thank you, Elena! We loved making it. We're here for the next occasion too.",
    },
    recap: [
      { label: "Messages answered", value: 19 },
      { label: "Orders taken", value: 8 },
      { label: "Reviews replied to", value: 2 },
    ],
    needsYou: ["A wedding venue asked about a partnership", "A customer asked for free delivery"],
  },
  clinic: {
    domain: "brightsmiledental.com",
    owner: "Office closed Monday for staff training.",
    banner: "We're closed Monday for staff training and reopen Tuesday at 8 am.",
    review: {
      name: "Chris D.",
      text: "Gentle cleaning, and nobody made me feel bad about skipping a year.",
      reply: "Thank you, Chris! We're glad you felt at ease. See you at your next visit.",
    },
    recap: [
      { label: "Messages answered", value: 21 },
      { label: "Visits booked", value: 7 },
      { label: "Reviews replied to", value: 3 },
    ],
    needsYou: ["A patient's medical question went to the front desk", "A supplier asked about pricing"],
  },
};
