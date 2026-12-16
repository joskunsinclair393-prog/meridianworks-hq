// Extra worked detail per shop, shown beside the replies so the demo reads like real work.
export interface Extras {
  checks: string[][]; // one list per inbox row: what the agent looked at
  order: { title: string; lines: string[] };
  steps: string[];
}

export const EXTRAS: Record<string, Extras> = {
  bakery: {
    checks: [
      ["Bake sheet: 40 croissants fit on Saturday", "Held the 8 am pickup slot", "Priced at $2.40 each"],
      ["Hours: Sunday 8 am to 2 pm", "Sold out by noon on 3 of the last 4 Sundays"],
      ["Allergen sheet: shared kitchen", "Gluten-free loaf is Friday and Saturday only"],
      ["Press or partner request", "Not routine, so it needs a person"],
    ],
    order: { title: "Order saved", lines: ["Oat-milk focaccia × 1", "Pickup today, 5:00 pm", "Pay in store"] },
    steps: ["Picked 3 clips (12 s, 6 s, 4 s)", "Added captions and your logo", "Queued for Saturday, 8:00 am"],
  },
  bike: {
    checks: [
      ["Workshop: 3 slots left before 4 pm", "Flat repair is $18 plus tube", "Ready by close"],
      ["Stock: 700c tubes, 23 to 32 mm", "Held 2 at the counter"],
      ["Price list: full tune-up $120", "Turnaround is 2 days"],
      ["Group discounts are a pricing decision", "Not routine, so it needs a person"],
    ],
    order: { title: "Booking saved", lines: ["Free brake check", "Today, 3:00 pm", "Mechanic: Lou"] },
    steps: ["Picked 3 clips (14 s, 9 s, 7 s)", "Added captions and your logo", "Queued for Thursday, 6:00 pm"],
  },
  florist: {
    checks: [
      ["Calendar: June 14 is open", "Sent the wedding menu", "Offered a 20-minute call"],
      ["Delivery cut-off: 1 pm for same day", "Radius: 10 miles, $12 fee"],
      ["Sympathy range starts at $55", "Needs a delivery address"],
      ["Venue partnerships are a pricing decision", "Not routine, so it needs a person"],
    ],
    order: { title: "Order saved", lines: ["Spring Garden bouquet, $58", "Delivery tomorrow morning", "Card message pending"] },
    steps: ["Picked 3 clips (11 s, 8 s, 6 s)", "Added captions and your logo", "Queued for Friday, 9:00 am"],
  },
  clinic: {
    checks: [
      ["Calendar: Thursday 9:30, Friday 8:15", "New patient visit is 60 minutes"],
      ["Accepted plans include Delta Dental", "Will check benefits once it has the member ID"],
      ["Possible injury, so no advice given", "Flagged urgent to the front desk"],
      ["Supplier pricing is a manager decision", "Not routine, so it needs a person"],
    ],
    order: { title: "Appointment saved", lines: ["Cleaning and exam", "Thursday, 9:30 am", "Reminder text the day before"] },
    steps: ["Picked 3 clips (15 s, 8 s, 5 s)", "Added captions and your logo", "Queued for Monday, 12:00 pm"],
  },
};
