export interface Shop {
  id: string;
  label: string;
  name: string;
  inbox: { from: string; subject: string; reply: string }[];
  chat: { from: "customer" | "agent" | "flag"; text: string }[];
  video: { title: string; caption: string };
}

export const SHOPS: Shop[] = [
  {
    id: "bakery",
    label: "Bakery",
    name: "Rye & Co. Bakery",
    inbox: [
      { from: "Dana M.", subject: "40 croissants for Saturday?", reply: "Yes, we can do 40 for Saturday. Pickup from 8 am. I've held the slot; the total is $96. Want me to send a payment link?" },
      { from: "Sam K.", subject: "Open Sunday?", reply: "We're open Sunday 8 am to 2 pm. The sourdough usually sells out by noon, so come early." },
      { from: "Priya R.", subject: "Gluten free options?", reply: "We have a gluten-free loaf on Fridays and Saturdays. It's baked in a shared kitchen, so it isn't safe for celiac." },
      { from: "Local Eats Blog", subject: "Feature your bakery?", reply: "Thanks for reaching out. I've passed this to the owner to decide." },
    ],
    chat: [
      { from: "customer", text: "Hi, do you have anything vegan today?" },
      { from: "agent", text: "Yes: the seeded rye and the oat-milk focaccia are both vegan. Want me to put one aside?" },
      { from: "customer", text: "Focaccia please, pickup at 5" },
      { from: "agent", text: "Done. It's under Alex until 5:30 pm." },
      { from: "customer", text: "Can I get 20% off? I'm a regular" },
      { from: "flag", text: "Discount request sent to the owner" },
    ],
    video: { title: "Shaping sourdough, 20 seconds", caption: "Saturday morning shaping, start to finish. Fresh loaves out at 8." },
  },
  {
    id: "bike",
    label: "Bike shop",
    name: "Spoke & Chain",
    inbox: [
      { from: "Marcus T.", subject: "Can you fix a flat today?", reply: "Yes, drop it off before 4 pm and it'll be ready by close. A flat repair is $18 plus the tube." },
      { from: "Elena V.", subject: "700c tubes in stock?", reply: "We have 700c tubes in stock, 23 to 32 mm. I can hold two for you." },
      { from: "Jo W.", subject: "Quote for a full tune-up", reply: "A full tune-up is $120 and takes 2 days. Want me to book a drop-off?" },
      { from: "Trail Club", subject: "Group discount?", reply: "Thanks! I've passed the group discount question to the owner." },
    ],
    chat: [
      { from: "customer", text: "my brakes are squealing, is that bad?" },
      { from: "agent", text: "It often means worn pads. I can book a free brake check today at 3 or tomorrow at 10." },
      { from: "customer", text: "Today at 3" },
      { from: "agent", text: "Booked for 3 pm. Bring the bike in and ask for Lou." },
      { from: "customer", text: "Can you price match the online store?" },
      { from: "flag", text: "Price match request sent to the owner" },
    ],
    video: { title: "Cleaning a chain in 30 seconds", caption: "A clean chain lasts twice as long. Here's the 30-second version." },
  },
  {
    id: "florist",
    label: "Florist",
    name: "Petal Lane",
    inbox: [
      { from: "Hannah & Joe", subject: "Wedding flowers, June 14", reply: "Congratulations! June 14 is open. I've sent our wedding menu and a 20-minute call slot this week." },
      { from: "Rob P.", subject: "Same-day delivery?", reply: "Yes, order by 1 pm for same-day delivery within 10 miles. It's $12." },
      { from: "Mei L.", subject: "Sympathy arrangement", reply: "I'm sorry for your loss. We have arrangements from $55. Tell me the delivery address and I'll take care of it." },
      { from: "Venue Co.", subject: "Partner pricing", reply: "Thanks for reaching out. I've passed this to the owner to decide." },
    ],
    chat: [
      { from: "customer", text: "Looking for something for my mum's birthday" },
      { from: "agent", text: "Lovely. Does she like bright colours or soft pastels?" },
      { from: "customer", text: "Pastels. Around $60" },
      { from: "agent", text: "The Spring Garden bouquet is $58. I can deliver tomorrow morning." },
      { from: "customer", text: "Can you do it free delivery?" },
      { from: "flag", text: "Free delivery request sent to the owner" },
    ],
    video: { title: "Building a spring bouquet", caption: "Peonies, ranunculus and a little eucalyptus. Spring bouquet, built in 30 seconds." },
  },
  {
    id: "clinic",
    label: "Dental clinic",
    name: "Bright Smile Dental",
    inbox: [
      { from: "Chris L.", subject: "New patient appointment", reply: "Welcome! We have Thursday 9:30 or Friday 8:15 for a new patient visit. Which suits you?" },
      { from: "Ana G.", subject: "Do you take Delta Dental?", reply: "Yes, we accept Delta Dental. Send your member ID and I'll check your benefits before you visit." },
      { from: "Ben S.", subject: "Tooth chipped, is it serious?", reply: "I can't judge that, but I've flagged it as urgent and the front desk will call you shortly." },
      { from: "Dental Supply", subject: "Quarterly pricing", reply: "Thanks. I've passed this to the practice manager." },
    ],
    chat: [
      { from: "customer", text: "Can I book a cleaning?" },
      { from: "agent", text: "Sure. I have Thursday 9:30 am or 2:00 pm." },
      { from: "customer", text: "9:30" },
      { from: "agent", text: "Booked. I'll text a reminder the day before." },
      { from: "customer", text: "My gum is swollen, what should I do?" },
      { from: "flag", text: "Medical question handed to the front desk" },
    ],
    video: { title: "What happens at a cleaning", caption: "Nervous about your first visit? Here's exactly what to expect." },
  },
];
