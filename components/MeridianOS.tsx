"use client";

/**
 * ============================================================================
 *  MERIDIAN — Autonomous AI Company Operating System (interactive prototype)
 * ============================================================================
 *
 *  Single-file React component. Tailwind CSS + lucide-react only.
 *
 *  HOW THIS FILE IS ORGANISED
 *  1. MOCK DATA        – every piece of data lives in a MOCK_* constant.
 *                        Replace these with real fetches (Gmail, Calendar,
 *                        YouTube, Stripe…) when wiring the backend.
 *  2. MOCK API LAYER   – `meridianApi` wraps every "side effect" in a fake
 *                        async call with latency. Swap each function body for
 *                        a real `fetch()` and the UI keeps working unchanged.
 *  3. SHELL CONTEXT    – toasts, activity log and cross-tab state.
 *  4. UI PRIMITIVES    – Card, Pill, Toggle, Button, Modal…
 *  5. SHELL            – Sidebar, Command bar, Notifications, Live drawer.
 *  6. MODULES          – Command Center, Inbox, Bookings, Video Studio,
 *                        Integrations.
 *                        + Meridian Assistant (floating chat helper).
 *  7. ROOT COMPONENT   – <MeridianOS /> (default export).
 * ============================================================================
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowUp,
  ArrowUpRight,
  AtSign,
  Bell,
  Bot,
  Briefcase,
  CalendarDays,
  Car,
  Check,
  ChevronRight,
  CircleCheck,
  CircleDollarSign,
  CircleX,
  Clapperboard,
  Command,
  Copy,
  Cpu,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Film,
  Hash,
  Hotel,
  Inbox,
  Key,
  LayoutDashboard,
  ListChecks,
  LoaderCircle,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquare,
  Minus,
  MonitorPlay,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Pencil,
  Plane,
  Play,
  Plus,
  RefreshCw,
  Reply,
  RotateCcw,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  Terminal,
  Timer,
  TrendingUp,
  TriangleAlert,
  Upload,
  Users,
  Utensils,
  Webhook,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

/* ============================================================================
 * 1. MOCK DATA  —  replace with real API responses later
 * ========================================================================== */

export type TabId = "command" | "inbox" | "bookings" | "studio" | "integrations";
type Priority = "Urgent" | "Needs Reply" | "FYI" | "Auto-Archived";
type Tone = "Executive" | "Friendly" | "Direct" | "Follow-Up";
type ApprovalKind = "email" | "travel" | "video" | "payment" | "calendar";
type ApprovalStatus = "pending" | "executing" | "approved" | "rejected";
type VideoStage = "Scripting" | "Generating/Editing" | "Ready to Upload" | "Published";
type PlatformId = "youtube" | "linkedin" | "x" | "tiktok";

interface Approval {
  id: string;
  kind: ApprovalKind;
  title: string;
  summary: string;
  draft: string;
  meta: string; // e.g. cost, recipient
  tiles: { label: string; value: string; sub: string }[]; // key facts shown on the focus card
  why: string; // Meridian's reasoning, shown to the approver
  due?: string; // deadline label, e.g. "Fare hold expires in 6h"
  confidence: number; // 0-100, Meridian's confidence in the action
  risk: "low" | "medium" | "high";
  createdAt: string;
  status: ApprovalStatus;
  edited?: boolean;
}

interface Email {
  id: string;
  from: string;
  fromEmail: string;
  company: string;
  subject: string;
  preview: string;
  body: string[]; // paragraphs
  time: string;
  priority: Priority;
  unread: boolean;
  replied?: boolean;
  attachments?: string[];
  aiSummary: string;
}

interface CalendarEvent {
  id: string;
  day: number; // 0 = Mon … 4 = Fri
  start: number; // decimal hour, 9.5 = 09:30
  end: number;
  title: string;
  location?: string;
  type: "meeting" | "travel" | "dinner" | "focus" | "call";
  aiBooked?: boolean;
}

interface BookingOption {
  id: string;
  vendor: string;
  title: string;
  price: number;
  time: string;
  detail: string;
  rating: number;
  tag?: string;
}

interface Video {
  id: string;
  title: string;
  stage: VideoStage;
  duration: string;
  progress: number; // render/edit progress 0-100
  hook: string;
  script: string;
  titleOptions: string[];
  description: string;
  tags: string[];
  thumbHue: number; // used to tint the generated thumbnail placeholder
  scheduledFor?: string;
}

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  connected: boolean;
  apiKey: string;
  webhookUrl: string;
  scopes: string[];
  lastEvent: string;
  status: "healthy" | "degraded" | "disconnected";
}

interface LogEntry {
  id: string;
  time: string;
  level: "info" | "action" | "api" | "warn" | "success";
  text: string;
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  tab: TabId;
  read: boolean;
}

/** Actions Meridian has prepared and is waiting on human sign-off for. */
export const MOCK_APPROVALS: Approval[] = [
  {
    id: "apv_7f22",
    kind: "travel",
    title: "Confirm Flight QF11 to Los Angeles ($1,420)",
    summary: "Matches travel policy. Refundable premium economy fare, window seat 31A, one checked bag.",
    draft: "Booking: Qantas QF11 · SYD 11:35 → LAX 06:30 (+0)\nClass: Premium Economy · Seat 31A\nFare: $1,420 AUD (refundable, 1 checked bag)\nCharge to: Corporate Amex ••4410",
    meta: "$1,420 · Corporate Amex ••4410",
    tiles: [
      { label: "Route", value: "SYD → LAX", sub: "Mon 12 Jan · 11:35" },
      { label: "Cost", value: "$1,420", sub: "Amex ••4410" },
    ],
    why: "Cheapest refundable premium economy fare. Lands before your Tuesday Acme meeting, and the fare has risen twice this week.",
    due: "Fare hold expires in 6h",
    confidence: 88,
    risk: "high",
    createdAt: "13:51",
    status: "pending",
  },
  {
    id: "apv_7f21",
    kind: "email",
    title: "Send Q3 Partnership Proposal to Acme Corp",
    summary: "Proposal deck and cover email to Daniel Reyes (VP Partnerships). Pricing tier B, 18-month term.",
    draft:
      "Hi Daniel,\n\nThanks again for the time on Tuesday. As promised, attached is our Q3 partnership proposal covering the co-marketing program, the revenue-share model (tier B, 18 months) and the integration timeline.\n\nHappy to walk your team through it on a 30-minute call next week.\n\nBest,\nAlex",
    meta: "To: daniel.reyes@acmecorp.com · 1 attachment",
    tiles: [
      { label: "Recipient", value: "Daniel Reyes", sub: "VP Partnerships, Acme" },
      { label: "Attachment", value: "Proposal deck", sub: "Q3_Acme_Proposal.pdf" },
    ],
    why: "Daniel asked for the integration timeline and SLA this morning. Both are now in the deck, and he's most responsive before noon.",
    confidence: 94,
    risk: "medium",
    createdAt: "13:42",
    status: "pending",
  },
  {
    id: "apv_7f24",
    kind: "payment",
    title: "Pay invoice #INV-2291 from Northwind Studio ($3,800)",
    summary: "Video editing retainer for December. Matches PO-118 and the contract rate.",
    draft: "Payee: Northwind Studio Pty Ltd\nAmount: $3,800.00 AUD\nReference: INV-2291 / PO-118\nMethod: Stripe Treasury → ACH",
    meta: "$3,800 · Stripe Treasury",
    tiles: [
      { label: "Amount", value: "$3,800", sub: "Stripe Treasury → ACH" },
      { label: "Matched to", value: "PO-118", sub: "Contract rate verified" },
    ],
    why: "Amount, payee and bank details match the purchase order and the last three payments. Paying today avoids a late fee.",
    due: "Due in 2 days",
    confidence: 97,
    risk: "medium",
    createdAt: "14:09",
    status: "pending",
  },
  {
    id: "apv_7f23",
    kind: "video",
    title: "Publish 'Product Launch v2.0' to YouTube",
    summary: "4:12 launch video with thumbnail variant B. Premieres at 09:00 AEDT, with a clip cross-posted to LinkedIn.",
    draft: "Title: Meridian v2.0 — Your Company, On Autopilot\nVisibility: Public · Premiere at 09:00 AEDT\nPlaylists: Product Updates\nEnd screen: Book a demo",
    meta: "YouTube + LinkedIn · 09:00 AEDT tomorrow",
    tiles: [
      { label: "Platforms", value: "YouTube + LinkedIn", sub: "Premiere + clip" },
      { label: "Goes live", value: "Tomorrow 09:00", sub: "AEDT" },
    ],
    why: "Thumbnail B tested 34% better on click-through. 09:00 is your channel's best-performing slot this quarter.",
    confidence: 91,
    risk: "low",
    createdAt: "14:03",
    status: "pending",
  },
  {
    id: "apv_7f25",
    kind: "calendar",
    title: "Reschedule board prep with Priya to Thursday 15:00",
    summary: "It conflicts with the Acme call. Priya's calendar shows Thursday 15:00–16:00 free.",
    draft: "Move: Board Prep (60 min)\nFrom: Wed 15:00 → To: Thu 15:00\nAttendees notified with note: \"Shifting a day to make room for Acme — same agenda.\"",
    meta: "1 attendee · Google Calendar",
    tiles: [
      { label: "From", value: "Wed 15:00", sub: "Conflicts with Acme" },
      { label: "To", value: "Thu 15:00", sub: "Priya is free" },
    ],
    why: "The board deck is due Thursday end of day, so a Thursday afternoon slot still leaves time for edits.",
    confidence: 82,
    risk: "low",
    createdAt: "14:12",
    status: "pending",
  },
];

/** Triaged inbox. `priority` is Meridian's AI classification. */
export const MOCK_EMAILS: Email[] = [
  {
    id: "em_01",
    from: "Sarah Jenkins",
    fromEmail: "sarah.jenkins@lumenventures.com",
    company: "Lumen Ventures",
    subject: "Term sheet — need your signature by Friday",
    preview: "Hi Alex, the partners signed off on the revised valuation. We just need…",
    body: [
      "Hi Alex,",
      "Great news — the partners signed off on the revised valuation we discussed last week. The updated term sheet is attached with the board seat language cleaned up as you requested.",
      "We'd love to have your signature by Friday so legal can begin the closing docs before the holiday break. Let me know if you'd like a quick call to go over anything.",
      "Best,\nSarah",
    ],
    time: "14:21",
    priority: "Urgent",
    unread: true,
    attachments: ["Lumen_TermSheet_v3.pdf"],
    aiSummary: "Investor needs term sheet signed by Fri. Valuation + board seat changes accepted. Recommend: confirm & book 15-min call.",
  },
  {
    id: "em_02",
    from: "Daniel Reyes",
    fromEmail: "daniel.reyes@acmecorp.com",
    company: "Acme Corp",
    subject: "Re: Partnership follow-up",
    preview: "Looking forward to seeing the proposal. Can you include the integration…",
    body: [
      "Hi Alex,",
      "Looking forward to seeing the proposal. Could you include the integration timeline and the support SLA? Our CTO will want to review those before we take it to the exec team.",
      "Thanks,\nDaniel",
    ],
    time: "13:37",
    priority: "Needs Reply",
    unread: true,
    aiSummary: "Wants integration timeline + SLA in proposal. Meridian already drafted the proposal (pending approval).",
  },
  {
    id: "em_03",
    from: "Priya Natarajan",
    fromEmail: "priya@meridianworks.io",
    company: "Meridian Works",
    subject: "Board deck — numbers locked?",
    preview: "Are we locking the Q4 numbers today or waiting on the Stripe payout…",
    body: [
      "Hey,",
      "Are we locking the Q4 numbers today or waiting on the Stripe payout reconciliation? I'd like to send the deck to the board by Thursday EOD.",
      "P.",
    ],
    time: "12:58",
    priority: "Needs Reply",
    unread: false,
    aiSummary: "Asks whether Q4 numbers are final. Stripe reconciliation completes tonight — suggest locking tomorrow AM.",
  },
  {
    id: "em_04",
    from: "Qantas",
    fromEmail: "noreply@qantas.com.au",
    company: "Qantas",
    subject: "Fare hold expiring: QF11 SYD–LAX",
    preview: "Your held fare will expire in 6 hours. Complete your booking to secure…",
    body: [
      "Your held fare for QF11 Sydney → Los Angeles on Mon 12 Jan will expire in 6 hours.",
      "Complete your booking to secure this price of $1,420 AUD.",
    ],
    time: "11:15",
    priority: "Urgent",
    unread: true,
    aiSummary: "Fare hold expires in 6h. Booking is waiting in your Approval Queue.",
  },
  {
    id: "em_05",
    from: "Stripe",
    fromEmail: "notifications@stripe.com",
    company: "Stripe",
    subject: "Your weekly payout summary",
    preview: "$48,210.55 was paid out to your account ending 0042 this week…",
    body: [
      "$48,210.55 was paid out to your account ending 0042 this week across 312 successful charges.",
      "Disputes: 0 · Refunds: 3 ($420.00)",
    ],
    time: "09:02",
    priority: "FYI",
    unread: false,
    aiSummary: "Weekly payouts $48.2k, 0 disputes. Logged to finance sheet automatically.",
  },
  {
    id: "em_06",
    from: "Marcus Chen",
    fromEmail: "marcus@northwind.studio",
    company: "Northwind Studio",
    subject: "v2.0 launch cut — final render attached",
    preview: "Final 4:12 cut is up on Frame. Color pass done, captions burned in…",
    body: [
      "Hey Alex,",
      "Final 4:12 cut is up on Frame. Color pass is done and captions are burned in. Thumbnail variants A/B are in the same folder.",
      "Invoice for December retainer coming separately.",
      "Marcus",
    ],
    time: "Yesterday",
    priority: "FYI",
    unread: false,
    attachments: ["v2_launch_final.mp4", "thumb_A.png", "thumb_B.png"],
    aiSummary: "Final launch video delivered. Moved to 'Ready to Upload' in Video Studio.",
  },
  {
    id: "em_07",
    from: "SaaS Weekly",
    fromEmail: "digest@saasweekly.co",
    company: "Newsletter",
    subject: "This week: 14 pricing pages that convert",
    preview: "Plus: why usage-based pricing is eating seat-based SaaS…",
    body: ["Newsletter content auto-archived by Meridian. Key takeaway saved to Notes: usage-based pricing case studies."],
    time: "Yesterday",
    priority: "Auto-Archived",
    unread: false,
    aiSummary: "Newsletter. Auto-archived, 1 insight saved to Notes.",
  },
  {
    id: "em_08",
    from: "LinkedIn",
    fromEmail: "notifications@linkedin.com",
    company: "LinkedIn",
    subject: "You appeared in 48 searches this week",
    preview: "See who's looking at your profile…",
    body: ["Notification auto-archived by Meridian."],
    time: "Mon",
    priority: "Auto-Archived",
    unread: false,
    aiSummary: "Low-value notification. Auto-archived.",
  },
];

/** Weekly schedule (Mon–Fri). Times are decimal hours. */
export const MOCK_BOOKINGS: CalendarEvent[] = [
  { id: "ev_1", day: 0, start: 9, end: 10, title: "Leadership stand-up", type: "meeting", location: "Zoom" },
  { id: "ev_2", day: 0, start: 13, end: 14.5, title: "Acme partnership call", type: "call", location: "Google Meet" },
  { id: "ev_3", day: 1, start: 10, end: 12, title: "Deep work: v2.0 launch", type: "focus" },
  { id: "ev_4", day: 1, start: 15, end: 16, title: "Investor sync — Lumen", type: "call", location: "Phone", aiBooked: true },
  { id: "ev_5", day: 2, start: 9, end: 10, title: "Melbourne trip brief", type: "call", location: "Zoom", aiBooked: true },
  { id: "ev_6", day: 2, start: 11, end: 12, title: "Customer visit — Canva", type: "meeting", location: "Melbourne" },
  { id: "ev_7", day: 2, start: 18.5, end: 20.5, title: "Team dinner", type: "dinner", location: "Chin Chin", aiBooked: true },
  { id: "ev_8", day: 3, start: 9, end: 10, title: "Board prep with Priya", type: "meeting" },
  { id: "ev_9", day: 3, start: 14, end: 15, title: "Podcast recording", type: "call", location: "Riverside" },
  { id: "ev_10", day: 4, start: 10, end: 11.5, title: "All-hands", type: "meeting", location: "HQ Level 4" },
  { id: "ev_11", day: 4, start: 16, end: 17, title: "Weekly review (Meridian)", type: "focus", aiBooked: true },
];

/** Concierge search results, keyed by request type. */
export const MOCK_BOOKING_OPTIONS: Record<"dinner" | "flight" | "hotel" | "car", BookingOption[]> = {
  dinner: [
    { id: "bo_d1", vendor: "Aria Restaurant", title: "Harbour view, private corner · 4 guests", price: 680, time: "Thu 19:00", detail: "1 Macquarie St, Sydney CBD", rating: 4.8, tag: "Best match" },
    { id: "bo_d2", vendor: "Bentley Restaurant & Bar", title: "Semi-private booth · 4 guests", price: 540, time: "Thu 19:30", detail: "27 O'Connell St, Sydney CBD", rating: 4.7 },
    { id: "bo_d3", vendor: "Rockpool Bar & Grill", title: "Main dining · 4 guests", price: 760, time: "Thu 18:45", detail: "66 Hunter St, Sydney CBD", rating: 4.6, tag: "Client favourite" },
  ],
  flight: [
    { id: "bo_f1", vendor: "Qantas QF409", title: "SYD → MEL · Economy Flex", price: 289, time: "Wed 07:00 → 08:35", detail: "1h 35m · Non-stop · Lounge access", rating: 4.7, tag: "Best match" },
    { id: "bo_f2", vendor: "Virgin VA813", title: "SYD → MEL · Economy Choice", price: 239, time: "Wed 07:30 → 09:05", detail: "1h 35m · Non-stop · 23kg bag", rating: 4.4, tag: "Cheapest" },
    { id: "bo_f3", vendor: "Qantas QF411", title: "SYD → MEL · Business", price: 612, time: "Wed 08:00 → 09:35", detail: "1h 35m · Non-stop · Priority boarding", rating: 4.9 },
  ],
  hotel: [
    { id: "bo_h1", vendor: "Park Hyatt Melbourne", title: "King Deluxe · 2 nights", price: 1180, time: "Wed–Fri", detail: "1 Parliament Square · 0.6km from client", rating: 4.8, tag: "Best match" },
    { id: "bo_h2", vendor: "QT Melbourne", title: "Superior King · 2 nights", price: 890, time: "Wed–Fri", detail: "133 Russell St · 0.3km from client", rating: 4.6, tag: "Closest" },
    { id: "bo_h3", vendor: "Crown Towers", title: "Deluxe Twin · 2 nights", price: 1320, time: "Wed–Fri", detail: "Southbank · 1.8km from client", rating: 4.7 },
  ],
  car: [
    { id: "bo_c1", vendor: "Blacklane", title: "Business sedan · airport transfer", price: 128, time: "Wed 08:45", detail: "Meet & greet at arrivals", rating: 4.8, tag: "Best match" },
    { id: "bo_c2", vendor: "Uber Black", title: "Premium sedan · on-demand", price: 96, time: "Wed ~08:40", detail: "Est. 22 min to CBD", rating: 4.5, tag: "Cheapest" },
    { id: "bo_c3", vendor: "Sixt", title: "BMW 3 Series · 2-day rental", price: 214, time: "Wed–Fri", detail: "Pick-up Terminal 1", rating: 4.3 },
  ],
};

/** Content pipeline. */
export const MOCK_VIDEOS: Video[] = [
  {
    id: "vid_101",
    title: "Product Launch v2.0",
    stage: "Ready to Upload",
    duration: "4:12",
    progress: 100,
    hook: "What if your company ran itself while you slept? Today, it does.",
    script:
      "[0:00] Cold open — founder at desk at 2am, inbox at zero.\n[0:08] \"What if your company ran itself while you slept?\"\n[0:15] Product reveal: Meridian v2.0 dashboard.\n[0:45] Feature 1 — Human-in-the-loop approvals.\n[1:30] Feature 2 — Autonomous inbox triage.\n[2:20] Feature 3 — Video studio pipeline.\n[3:40] Customer quote + CTA: Book a demo.",
    titleOptions: [
      "Meridian v2.0 — Your Company, On Autopilot",
      "We Built an AI That Runs Our Company (v2.0 Launch)",
      "Meet Meridian v2.0: The AI Operating System for Founders",
    ],
    description:
      "Meridian v2.0 is here. Autonomous inbox triage, human-in-the-loop approvals, travel concierge and a full video pipeline — all in one AI operating system.\n\n00:00 Intro\n00:45 Approvals\n01:30 Inbox AI\n02:20 Video Studio\n03:40 Get started",
    tags: ["AI", "automation", "startup", "productivity", "SaaS", "founders"],
    thumbHue: 245,
  },
  {
    id: "vid_102",
    title: "How We Save 31 Hours a Week",
    stage: "Generating/Editing",
    duration: "6:40",
    progress: 62,
    hook: "We tracked every minute for 30 days. Here's where 31 hours went.",
    script: "[0:00] Stat reveal: 31 hours.\n[0:12] Time audit methodology.\n[1:10] Biggest drains: email, scheduling, reporting.\n[3:00] What we automated.\n[5:30] Results + template download.",
    titleOptions: ["How We Save 31 Hours a Week With AI", "I Tracked Every Minute for 30 Days", "The 31-Hour Workweek Hack"],
    description: "A transparent breakdown of how we reclaimed 31 hours a week by automating ops with Meridian.",
    tags: ["time management", "AI tools", "operations"],
    thumbHue: 160,
  },
  {
    id: "vid_103",
    title: "Founder Q&A: December",
    stage: "Scripting",
    duration: "~12:00",
    progress: 25,
    hook: "You asked about hiring, burnout and our next raise. No filter.",
    script: "[Outline]\n1. Hiring our first ops lead\n2. Burnout & boundaries\n3. Series A timing\n4. Community questions (top 5 upvoted)",
    titleOptions: ["Founder Q&A: Hiring, Burnout & Our Next Raise", "Answering Your Hardest Questions (Dec)", "Unfiltered Founder Q&A"],
    description: "Monthly founder Q&A — hiring, burnout and fundraising.",
    tags: ["founder", "Q&A", "startup life"],
    thumbHue: 30,
  },
  {
    id: "vid_104",
    title: "Inbox Zero in 90 Seconds",
    stage: "Scripting",
    duration: "1:30",
    progress: 10,
    hook: "1,204 unread emails. 90 seconds. Watch.",
    script: "[0:00] Screen recording: 1,204 unread.\n[0:05] Trigger Meridian triage.\n[0:40] Categories appear.\n[1:10] Inbox zero. CTA.",
    titleOptions: ["Inbox Zero in 90 Seconds", "1,204 Emails → 0 (AI Triage)", "Watch AI Clear My Inbox"],
    description: "Short demo of Meridian's autonomous inbox triage.",
    tags: ["inbox zero", "email", "shorts"],
    thumbHue: 340,
  },
  {
    id: "vid_105",
    title: "Behind the Scenes: Meridian HQ",
    stage: "Published",
    duration: "3:05",
    progress: 100,
    hook: "Five people. One AI. Zero meetings on Fridays.",
    script: "Published 9 Dec.",
    titleOptions: ["Behind the Scenes at Meridian HQ"],
    description: "A day at Meridian HQ.",
    tags: ["BTS", "culture"],
    thumbHue: 200,
    scheduledFor: "Published 9 Dec · 12.4k views",
  },
];

/** Integration registry. Fill in real keys / endpoints later. */
export const MOCK_INTEGRATIONS: Integration[] = [
  {
    id: "gmail",
    name: "Gmail / Workspace",
    description: "Read, triage and send email on your behalf.",
    icon: Mail,
    connected: true,
    apiKey: "ya29.a0AfB_byC7xQmX9p2LkR4nT8vW",
    webhookUrl: "https://api.meridian.dev/hooks/gmail/push",
    scopes: ["gmail.modify", "gmail.send"],
    lastEvent: "14:21:07",
    status: "healthy",
  },
  {
    id: "gcal",
    name: "Google Calendar",
    description: "Create, move and confirm events and travel.",
    icon: CalendarDays,
    connected: true,
    apiKey: "ya29.a0AfB_calR2mQ8vN4pX7kT1",
    webhookUrl: "https://api.meridian.dev/hooks/gcal/watch",
    scopes: ["calendar.events"],
    lastEvent: "14:12:44",
    status: "healthy",
  },
  {
    id: "youtube",
    name: "YouTube Data API",
    description: "Upload, schedule and manage video metadata.",
    icon: MonitorPlay,
    connected: true,
    apiKey: "AIzaSyD4-yt9kLmQ2wX8vB3nR6tP",
    webhookUrl: "https://api.meridian.dev/hooks/youtube/pubsub",
    scopes: ["youtube.upload", "youtube.readonly"],
    lastEvent: "13:58:10",
    status: "degraded",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Post approvals and digests to #ops-meridian.",
    icon: Hash,
    connected: false,
    apiKey: "",
    webhookUrl: "https://hooks.slack.com/services/T000/B000/XXXX",
    scopes: ["chat:write", "channels:read"],
    lastEvent: "—",
    status: "disconnected",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Pay invoices, reconcile payouts, watch disputes.",
    icon: CreditCard,
    connected: true,
    apiKey: "sk_test_51NxMeridianDemoKey9aQ",
    webhookUrl: "https://api.meridian.dev/hooks/stripe/events",
    scopes: ["charges:read", "payouts:read", "treasury:write"],
    lastEvent: "14:09:31",
    status: "healthy",
  },
  {
    id: "llm",
    name: "OpenAI / Claude API",
    description: "Reasoning engine for drafting, planning and triage.",
    icon: Cpu,
    connected: true,
    apiKey: "sk-ant-api03-demo-Xk29fQ",
    webhookUrl: "https://api.meridian.dev/hooks/llm/callback",
    scopes: ["messages", "tools"],
    lastEvent: "14:22:02",
    status: "healthy",
  },
];

/** Seed lines for the Live Activity drawer. */
export const MOCK_ACTIVITY: LogEntry[] = [
  { id: "lg_1", time: "13:58", level: "api", text: "GET youtube/v3/videos?part=status → 200 (412ms)" },
  { id: "lg_2", time: "14:02", level: "action", text: "Triaged 14 unread emails (3 urgent, 4 needs reply, 7 archived)" },
  { id: "lg_3", time: "14:03", level: "info", text: "Prepared approval: Publish 'Product Launch v2.0' to YouTube" },
  { id: "lg_4", time: "14:05", level: "action", text: "Drafted reply to Sarah Jenkins (Lumen Ventures)" },
  { id: "lg_5", time: "14:08", level: "api", text: "POST render.queue → job_8812 'How We Save 31 Hours' (62%)" },
  { id: "lg_6", time: "14:09", level: "success", text: "Matched INV-2291 to PO-118 · amount verified" },
  { id: "lg_7", time: "14:12", level: "warn", text: "Calendar conflict detected: Wed 15:00 — proposing reschedule" },
];

/** Ambient "thoughts" streamed into the drawer every few seconds. */
const AMBIENT_THOUGHTS: Omit<LogEntry, "id" | "time">[] = [
  { level: "api", text: "GET gmail/v1/users/me/messages?q=is:unread → 200 (188ms)" },
  { level: "info", text: "Scanning calendar for next-week travel gaps…" },
  { level: "action", text: "Auto-archived 2 newsletters · saved 1 insight to Notes" },
  { level: "api", text: "POST stripe/v1/balance_transactions/sync → 200" },
  { level: "info", text: "Re-ranking approval queue by deadline + risk" },
  { level: "api", text: "GET youtube/v3/channels?part=statistics → 200 (301ms)" },
  { level: "success", text: "Render job_8812 advanced → 68%" },
  { level: "info", text: "Watching QF11 fare: price stable at $1,420" },
  { level: "action", text: "Summarised #ops-meridian thread (12 messages)" },
  { level: "api", text: "POST llm/messages (draft:executive) → 200 · 1.2k tokens" },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  { id: "nt_1", title: "Drafted reply to Sarah Jenkins", time: "14:05", tab: "inbox", read: false },
  { id: "nt_2", title: "5 actions awaiting your approval", time: "14:12", tab: "command", read: false },
  { id: "nt_3", title: "Booked team dinner at Chin Chin (Wed 18:30)", time: "11:40", tab: "bookings", read: false },
  { id: "nt_4", title: "Render 62% — 'How We Save 31 Hours'", time: "14:08", tab: "studio", read: true },
  { id: "nt_5", title: "YouTube API quota at 78%", time: "13:58", tab: "integrations", read: true },
];

/** Pre-written drafts per email per tone. `default` is used for unknown emails. */
const DRAFTS_BY_TONE: Record<string, Record<Tone, string>> = {
  em_01: {
    Executive: "Hi Sarah,\n\nExcellent news — thank you to you and the partners. I've reviewed the revised terms and I'm aligned on the valuation and board language. I'll return the signed term sheet by Thursday so legal can start on closing docs.\n\nBest,\nAlex",
    Friendly: "Hi Sarah!\n\nThis is fantastic — please pass on my thanks to the partners. Everything looks great on my end. I'll get the signed copy back to you before Friday, and I'd love to grab a coffee once we're through closing. 🎉\n\nCheers,\nAlex",
    Direct: "Sarah — confirmed. Signed term sheet coming Thursday. No changes needed.\n\nAlex",
    "Follow-Up": "Hi Sarah,\n\nQuick follow-up — I've reviewed the term sheet and I'm ready to sign. Could we do a 15-minute call Thursday at 10:00 to confirm the closing timeline? I've sent a calendar hold.\n\nThanks,\nAlex",
  },
  em_02: {
    Executive: "Hi Daniel,\n\nAbsolutely — I'll include a detailed integration timeline (6 weeks, three phases) and our enterprise support SLA (99.9% uptime, 4-hour P1 response) in the proposal. You'll have it by end of day.\n\nBest,\nAlex",
    Friendly: "Hey Daniel,\n\nGreat call — I'll add the integration timeline and SLA so your CTO has everything in one place. Should land in your inbox later today!\n\nCheers,\nAlex",
    Direct: "Daniel — will include the integration timeline and SLA. Proposal by EOD.\n\nAlex",
    "Follow-Up": "Hi Daniel,\n\nFollowing up on your note — the proposal with timeline and SLA is ready. Would Tuesday or Wednesday work for a walkthrough with your CTO?\n\nBest,\nAlex",
  },
  default: {
    Executive: "Hi,\n\nThank you for your message. I've reviewed the details and will follow up with a full response shortly.\n\nBest regards,\nAlex",
    Friendly: "Hey!\n\nThanks so much for reaching out — really appreciate it. I'll get back to you with everything shortly.\n\nCheers,\nAlex",
    Direct: "Thanks — noted. Will revert by EOD.\n\nAlex",
    "Follow-Up": "Hi,\n\nJust circling back on this — are you free for a quick call this week to close it out?\n\nThanks,\nAlex",
  },
};

/* ============================================================================
 * 2. MOCK API LAYER — swap each body for a real fetch() later
 * ========================================================================== */

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const uid = (p = "id") => `${p}_${Math.random().toString(36).slice(2, 8)}`;
const nowHHMM = () => new Date().toTimeString().slice(0, 5);
const nowHHMMSS = () => new Date().toTimeString().slice(0, 8);

export const meridianApi = {
  /** POST /approvals/:id/execute */
  async executeApproval(id: string) {
    await sleep(1400);
    return { ok: true, id, executionId: uid("exe") };
  },
  /** POST /approvals/:id/reject */
  async rejectApproval(id: string) {
    await sleep(500);
    return { ok: true, id };
  },
  /** PATCH /approvals/:id */
  async updateApproval(id: string, draft: string) {
    await sleep(600);
    return { ok: true, id, draft };
  },
  /** POST /llm/draft  { emailId, tone } — returns a rewritten reply */
  async draftReply(emailId: string, tone: Tone) {
    await sleep(700);
    return (DRAFTS_BY_TONE[emailId] ?? DRAFTS_BY_TONE.default)[tone];
  },
  /** POST gmail/v1/users/me/messages/send */
  async sendEmail(emailId: string, body: string) {
    await sleep(1200);
    return { ok: true, emailId, messageId: uid("msg"), bytes: body.length };
  },
  /** POST /concierge/search { query } */
  async searchOptions(query: string) {
    await sleep(1500);
    const q = query.toLowerCase();
    const key: keyof typeof MOCK_BOOKING_OPTIONS =
      /flight|fly|melbourne|plane|mel\b/.test(q) ? "flight" : /hotel|stay|room|night/.test(q) ? "hotel" : /car|uber|transfer|ride/.test(q) ? "car" : "dinner";
    return { kind: key, options: MOCK_BOOKING_OPTIONS[key] };
  },
  /** POST /concierge/book { optionId } */
  async bookOption(optionId: string) {
    await sleep(1300);
    return { ok: true, optionId, confirmation: `MRD-${Math.floor(100000 + Math.random() * 899999)}` };
  },
  /** POST /llm/hook — regenerate a video hook */
  async regenerateHook(videoId: string) {
    await sleep(900);
    const hooks = [
      "Stop doing ops by hand. Here's what replaced it.",
      "I gave an AI the keys to my company for 30 days.",
      "This is the last dashboard you'll ever need to open.",
      "Your competitors are already doing this. Are you?",
    ];
    return { videoId, hook: hooks[Math.floor(Math.random() * hooks.length)] };
  },
  /** POST /integrations/:id/test — ping the webhook */
  async testWebhook(integrationId: string) {
    await sleep(900);
    return { ok: Math.random() > 0.12, integrationId, latency: Math.floor(80 + Math.random() * 240) };
  },
  /** POST /llm/ask — global command bar */
  async ask(prompt: string) {
    await sleep(900);
    return `Got it. I've queued "${prompt.slice(0, 60)}${prompt.length > 60 ? "…" : ""}" and will report back in the Live Activity feed.`;
  },
};

/* ============================================================================
 * 3. SHELL CONTEXT — toasts, activity log, approvals, cross-tab routing
 * ========================================================================== */

type ToastTone = "success" | "info" | "warn" | "error" | "ai";
interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ShellCtx {
  toast: (title: string, description?: string, tone?: ToastTone) => void;
  log: (text: string, level?: LogEntry["level"]) => void;
  notify: (title: string, tab: TabId) => void;
  addHoursSaved: (h: number) => void;
  approvals: Approval[];
  setApprovals: React.Dispatch<React.SetStateAction<Approval[]>>;
  emails: Email[];
  setEmails: React.Dispatch<React.SetStateAction<Email[]>>;
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  videos: Video[];
  setVideos: React.Dispatch<React.SetStateAction<Video[]>>;
  tasksExecuted: number;
  goTo: (tab: TabId) => void;
  conciergeQuery: { text: string; nonce: number } | null;
}

const Shell = createContext<ShellCtx | null>(null);
const useShell = () => {
  const ctx = useContext(Shell);
  if (!ctx) throw new Error("useShell must be used within <MeridianOS />");
  return ctx;
};

/* ============================================================================
 * 4. UI PRIMITIVES
 * ========================================================================== */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cx("rounded-2xl border border-white/[.06] bg-[#111113]/90 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] backdrop-blur-md", className)}>{children}</div>
  );
}

function CardHeader({ icon: Icon, title, subtitle, right }: { icon?: LucideIcon; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/[.05] px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && (
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/[.05] text-zinc-400">
            <Icon className="size-3.5" />
          </span>
        )}
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-zinc-100">{title}</h3>
          {subtitle && <p className="truncate text-xs text-zinc-400">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
function Button({
  children,
  onClick,
  variant = "secondary",
  size = "md",
  loading,
  disabled,
  icon: Icon,
  className,
  type = "button",
  title,
}: {
  children?: ReactNode;
  onClick?: () => void;
  variant?: BtnVariant;
  size?: "sm" | "md";
  loading?: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  className?: string;
  type?: "button" | "submit";
  title?: string;
}) {
  const variants: Record<BtnVariant, string> = {
    primary: "bg-indigo-500 text-white hover:bg-indigo-400 shadow-[0_0_0_1px_rgba(99,102,241,.5),0_8px_24px_-8px_rgba(99,102,241,.6)]",
    secondary: "border border-white/[.07] bg-zinc-900 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800",
    ghost: "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100",
    danger: "border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
    success: "bg-emerald-500 text-zinc-950 hover:bg-emerald-400",
  };
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled || loading}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium transition-all duration-150 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-7 px-2.5 text-xs" : "h-9 px-3.5 text-sm",
        variants[variant],
        className,
      )}
    >
      {loading ? <LoaderCircle className="size-3.5 animate-spin" /> : Icon ? <Icon className="size-3.5" /> : null}
      {children}
    </button>
  );
}

const PILL_TONES = {
  indigo: "border-indigo-500/25 bg-indigo-500/10 text-indigo-300",
  emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  rose: "border-rose-500/25 bg-rose-500/10 text-rose-300",
  zinc: "border-zinc-700 bg-zinc-800/60 text-zinc-400",
} as const;
type PillTone = keyof typeof PILL_TONES;

function Pill({ tone = "zinc", children, dot, className }: { tone?: PillTone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap", PILL_TONES[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const PRIORITY_TONE: Record<Priority, PillTone> = { Urgent: "rose", "Needs Reply": "amber", FYI: "indigo", "Auto-Archived": "zinc" };

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200",
        checked ? "border-indigo-400/50 bg-indigo-500" : "border-zinc-700 bg-zinc-800",
      )}
    >
      <span className={cx("inline-block size-3.5 rounded-full bg-white shadow transition-transform duration-200", checked ? "translate-x-[18px]" : "translate-x-[3px]")} />
    </button>
  );
}

function ProgressBar({ value, tone = "indigo" }: { value: number; tone?: "indigo" | "emerald" | "amber" }) {
  const c = tone === "emerald" ? "bg-emerald-500" : tone === "amber" ? "bg-amber-500" : "bg-indigo-500";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
      <div className={cx("h-full rounded-full transition-[width] duration-300 ease-out", c)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="mrd-fade absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="mrd-pop relative w-full max-w-lg rounded-xl border border-white/[.07] bg-zinc-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[.07] px-4 py-3">
          <h3 className="text-sm font-medium text-zinc-100">{title}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="p-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-white/[.07] px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}

function SectionTitle({ eyebrow, title, right }: { eyebrow: string; title: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[13px] text-zinc-400">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-[32px] sm:leading-tight">{title}</h1>
      </div>
      {right}
    </div>
  );
}

/* ============================================================================
 * 5. SHELL — Sidebar, Command bar, Notifications, Live Activity drawer
 * ========================================================================== */

const NAV: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "command", label: "Command Center", icon: LayoutDashboard },
  { id: "inbox", label: "Inbox & Comms", icon: Inbox },
  { id: "bookings", label: "Bookings & Calendar", icon: CalendarDays },
  { id: "studio", label: "Video Studio", icon: Clapperboard },
  { id: "integrations", label: "Automations & API Hooks", icon: Webhook },
];

function MeridianLogo() {
  return (
    <div className="relative grid size-8 shrink-0 place-items-center rounded-[9px] bg-indigo-500 shadow-[0_0_24px_-4px_rgba(99,102,241,.75),inset_0_1px_0_rgba(255,255,255,.25)]">
      <svg viewBox="0 0 24 24" className="size-[15px] text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M12 3v18M4 12c3-3.5 13-3.5 16 0" />
      </svg>
    </div>
  );
}

/**
 * Navigation. On desktop (lg+) it is a slim icon rail with hover labels;
 * on smaller screens it slides in as a full-width menu with labels.
 */
function Sidebar({ tab, onSelect, hoursSaved, pending, unreadUrgent, open, onClose }: { tab: TabId; onSelect: (t: TabId) => void; hoursSaved: number; pending: number; unreadUrgent: number; open: boolean; onClose: () => void }) {
  return (
    <>
      {open && <div className="mrd-fade fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onClose} />}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[.06] bg-[#0b0b0d]/95 backdrop-blur-md transition-transform duration-300 lg:static lg:w-[72px] lg:translate-x-0 lg:items-center",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 px-4 pt-4 pb-5 lg:px-0">
          <div className="group relative">
            <MeridianLogo />
            <span className="absolute -right-0.5 -bottom-0.5 flex size-2.5 rounded-full border-2 border-[#0b0b0d] bg-emerald-400" />
            <RailTip>Meridian Core: Online</RailTip>
          </div>
          <div className="min-w-0 lg:hidden">
            <p className="text-[15px] font-semibold tracking-tight text-zinc-50">Meridian</p>
            <p className="text-xs text-emerald-400">Meridian Core: Online</p>
          </div>
          <button onClick={onClose} className="ml-auto rounded-md p-1 text-zinc-500 hover:text-zinc-200 lg:hidden" aria-label="Close menu">
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 lg:px-0" aria-label="Main">
          {NAV.map((n) => {
            const active = tab === n.id;
            const badge = n.id === "command" ? pending : n.id === "inbox" ? unreadUrgent : 0;
            return (
              <button
                key={n.id}
                onClick={() => onSelect(n.id)}
                aria-label={n.label}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors lg:size-11 lg:justify-center lg:px-0 lg:py-0",
                  active ? "bg-indigo-500/15 text-indigo-200" : "text-zinc-400 hover:bg-white/[.05] hover:text-zinc-100",
                )}
              >
                <n.icon className="size-[18px] shrink-0" />
                <span className="flex-1 truncate lg:hidden">{n.label}</span>
                {badge > 0 && (
                  <span
                    className={cx(
                      "grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold lg:absolute lg:top-1 lg:right-1",
                      n.id === "command" ? "bg-amber-500 text-zinc-950" : "bg-rose-500 text-white",
                    )}
                  >
                    {badge}
                  </span>
                )}
                <RailTip>{n.label}</RailTip>
              </button>
            );
          })}
        </nav>

        {/* Quick stats: full card on mobile, compact chips on the rail */}
        <div className="m-3 rounded-2xl border border-white/[.06] bg-[#111113] p-3.5 lg:hidden">
          <p className="text-xs text-zinc-400">Hours saved this week</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
            {hoursSaved.toFixed(1)}h <span className="text-xs font-medium text-emerald-400">+18%</span>
          </p>
          <button onClick={() => onSelect("command")} className="mt-3 flex w-full items-center justify-between rounded-xl bg-white/[.04] px-3 py-2 text-xs text-zinc-300 hover:bg-white/[.07]">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-amber-400" /> Pending approvals
            </span>
            <span className={cx("rounded-md px-1.5 py-0.5 text-[11px] font-semibold", pending ? "bg-amber-500 text-zinc-950" : "bg-zinc-800 text-zinc-500")}>{pending}</span>
          </button>
        </div>
        <div className="hidden flex-col items-center gap-2 pb-4 lg:flex">
          <div className="group relative flex w-14 flex-col items-center rounded-xl bg-white/[.04] py-2">
            <TrendingUp className="size-3.5 text-emerald-400" />
            <span className="mt-1 text-[11px] font-semibold text-zinc-100 tabular-nums">{Math.round(hoursSaved)}h</span>
            <RailTip>{hoursSaved.toFixed(1)} hours saved this week</RailTip>
          </div>
          <button onClick={() => onSelect("command")} aria-label={`${pending} pending approvals`} className="group relative flex w-14 flex-col items-center rounded-xl bg-white/[.04] py-2 hover:bg-white/[.07]">
            <ShieldCheck className="size-3.5 text-amber-400" />
            <span className={cx("mt-1 text-[11px] font-semibold tabular-nums", pending ? "text-amber-300" : "text-zinc-500")}>{pending}</span>
            <RailTip>Pending approvals</RailTip>
          </button>
        </div>
      </aside>
    </>
  );
}

/** Hover label for icon-rail items (desktop only). */
function RailTip({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 hidden -translate-y-1/2 rounded-lg border border-white/[.08] bg-zinc-900 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-zinc-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100 lg:block">
      {children}
    </span>
  );
}

/** Global AI prompt. Routes intents to the right module or answers inline. */
function CommandBar({ onRoute, onMenu, drawerOpen, onToggleDrawer, notifications, setNotifications }: {
  onRoute: (prompt: string) => Promise<void>;
  onMenu: () => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
}) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K focuses the command bar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = async (text?: string) => {
    const p = (text ?? value).trim();
    if (!p || busy) return;
    setBusy(true);
    await onRoute(p);
    setBusy(false);
    setValue("");
    inputRef.current?.blur();
  };

  const suggestions = [
    { icon: Mail, text: "Draft a follow-up email to Acme Corp" },
    { icon: Plane, text: "Book a flight to Melbourne on Wednesday" },
    { icon: Utensils, text: "Book client dinner in Sydney CBD for 4 guests" },
    { icon: Film, text: "Queue the 'Inbox Zero' video for TikTok" },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-white/[.06] bg-[#09090b]/80 px-3 backdrop-blur-md sm:px-4">
      <button onClick={onMenu} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 lg:hidden" aria-label="Open menu">
        <Menu className="size-4" />
      </button>

      <div className="relative max-w-2xl flex-1">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className={cx(
            "flex h-9 items-center gap-2 rounded-lg border bg-zinc-900/80 px-3 transition-all",
            focused ? "border-indigo-500/60 shadow-[0_0_0_3px_rgba(99,102,241,.15)]" : "border-white/[.07]",
          )}
        >
          {busy ? <LoaderCircle className="size-4 shrink-0 animate-spin text-indigo-400" /> : <Sparkles className="size-4 shrink-0 text-indigo-400" />}
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Ask Meridian to draft an email, book a flight, or queue a video..."
            className="min-w-0 flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            disabled={busy}
          />
          <kbd className="hidden items-center gap-0.5 rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:flex">
            <Command className="size-2.5" />K
          </kbd>
        </form>
        {focused && !value && !busy && (
          <div className="mrd-pop absolute inset-x-0 top-11 overflow-hidden rounded-xl border border-white/[.07] bg-zinc-900 shadow-2xl">
            <p className="px-3 pt-2.5 pb-1 text-xs font-medium text-zinc-400">Try asking</p>
            {suggestions.map((s) => (
              <button key={s.text} onMouseDown={(e) => e.preventDefault()} onClick={() => submit(s.text)} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-800">
                <s.icon className="size-3.5 text-zinc-500" />
                {s.text}
                <ChevronRight className="ml-auto size-3.5 text-zinc-600" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <NotificationBell notifications={notifications} setNotifications={setNotifications} />
        <button
          onClick={onToggleDrawer}
          className={cx("rounded-lg p-2 transition-colors hover:bg-zinc-900", drawerOpen ? "text-indigo-400" : "text-zinc-400 hover:text-zinc-100")}
          aria-label="Toggle live activity"
          title="Meridian Live Activity"
        >
          {drawerOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
        </button>
        <div className="ml-1 hidden size-8 place-items-center rounded-full sm:grid bg-gradient-to-br from-zinc-700 to-zinc-800 text-xs font-semibold text-zinc-200 ring-1 ring-zinc-700">AM</div>
      </div>
    </header>
  );
}

function NotificationBell({ notifications, setNotifications }: { notifications: NotificationItem[]; setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>> }) {
  const { goTo } = useShell();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const iconFor: Record<TabId, LucideIcon> = { command: ShieldCheck, inbox: Mail, bookings: CalendarDays, studio: Clapperboard, integrations: Webhook };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-lg p-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100" aria-label="Notifications">
        <Bell className="size-4" />
        {unread > 0 && <span className="absolute top-1 right-1 grid size-3.5 place-items-center rounded-full bg-rose-500 font-mono text-[9px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="mrd-pop absolute right-0 top-11 w-80 overflow-hidden rounded-xl border border-white/[.07] bg-zinc-900 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/[.07] px-3 py-2.5">
            <p className="text-sm font-medium text-zinc-100">Autonomous actions</p>
            <button onClick={() => setNotifications((ns) => ns.map((n) => ({ ...n, read: true })))} className="text-xs text-indigo-400 hover:text-indigo-300">
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.map((n) => {
              const Icon = iconFor[n.tab];
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    setNotifications((ns) => ns.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                    goTo(n.tab);
                    setOpen(false);
                  }}
                  className="flex w-full items-start gap-2.5 border-b border-white/[.05] px-3 py-2.5 text-left hover:bg-zinc-800/60"
                >
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-zinc-800 text-zinc-400">
                    <Icon className="size-3" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cx("block text-[13px]", n.read ? "text-zinc-400" : "text-zinc-100")}>{n.title}</span>
                    <span className="font-mono text-[10px] text-zinc-600">{n.time}</span>
                  </span>
                  {!n.read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const LOG_STYLE: Record<LogEntry["level"], { tag: string; c: string; dot: string }> = {
  info: { tag: "Thinking", c: "text-zinc-400", dot: "bg-zinc-500" },
  action: { tag: "Action", c: "text-indigo-300", dot: "bg-indigo-400" },
  api: { tag: "API", c: "text-sky-300", dot: "bg-sky-400" },
  warn: { tag: "Warning", c: "text-amber-300", dot: "bg-amber-400" },
  success: { tag: "Done", c: "text-emerald-300", dot: "bg-emerald-400" },
};

function LiveActivityDrawer({ open, onClose, logs, paused, setPaused }: { open: boolean; onClose: () => void; logs: LogEntry[]; paused: boolean; setPaused: (v: boolean) => void }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [logs.length]);

  return (
    <>
      {open && <div className="mrd-fade fixed inset-0 z-40 bg-black/50 xl:hidden" onClick={onClose} />}
      <aside
        className={cx(
          "fixed inset-y-0 right-0 z-50 flex w-[340px] max-w-[90vw] flex-col border-l border-white/[.07] bg-[#0b0b0d]/95 backdrop-blur-md transition-all duration-300 xl:static xl:z-auto",
          open ? "translate-x-0 xl:w-[340px]" : "translate-x-full xl:w-0 xl:translate-x-0 xl:overflow-hidden xl:border-l-0",
        )}
      >
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-white/[.07] px-4">
          <Terminal className="size-4 text-indigo-400" />
          <p className="text-sm font-medium whitespace-nowrap text-zinc-100">Meridian Live Activity</p>
          <span className="ml-1 flex items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
            <span className={cx("size-1.5 rounded-full bg-emerald-400", !paused && "animate-pulse")} />
            {paused ? "PAUSED" : "LIVE"}
          </span>
          <button onClick={onClose} className="ml-auto rounded-md p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200" aria-label="Close live activity">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {logs.map((l, i) => (
            <div key={l.id} className="mrd-in flex gap-3">
              <div className="flex flex-col items-center">
                <span className={cx("mt-[5px] size-2 shrink-0 rounded-full", LOG_STYLE[l.level].dot)} />
                {i < logs.length - 1 && <span className="w-px flex-1 bg-white/[.07]" />}
              </div>
              <div className="min-w-0 pb-4">
                <p className="text-[13px] leading-snug break-words text-zinc-300">{l.text}</p>
                <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                  {l.time} · <span className={LOG_STYLE[l.level].c}>{LOG_STYLE[l.level].tag}</span>
                </p>
              </div>
            </div>
          ))}
          <div ref={endRef} className="flex items-center gap-2 pl-0.5 text-zinc-600">
            <LoaderCircle className={cx("size-3 text-indigo-400", !paused && "animate-spin")} />
            <span className="text-xs">{paused ? "Paused" : "Listening for events…"}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between border-t border-white/[.07] px-4 py-2.5 font-mono text-[10px] text-zinc-500">
          <span>{logs.length} events · ws://core.meridian</span>
          <button onClick={() => setPaused(!paused)} className="rounded border border-white/[.07] px-2 py-0.5 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200">
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </aside>
    </>
  );
}

function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: string) => void }) {
  const icon: Record<ToastTone, { I: LucideIcon; c: string }> = {
    success: { I: CircleCheck, c: "text-emerald-400" },
    info: { I: Activity, c: "text-sky-400" },
    warn: { I: TriangleAlert, c: "text-amber-400" },
    error: { I: CircleX, c: "text-rose-400" },
    ai: { I: Sparkles, c: "text-indigo-400" },
  };
  return (
    <div className="pointer-events-none fixed top-16 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-4 sm:translate-x-0">
      {toasts.map((t) => {
        const { I, c } = icon[t.tone];
        return (
          <div key={t.id} className="mrd-toast pointer-events-auto flex items-start gap-3 rounded-xl border border-white/[.07] bg-zinc-900/95 p-3 shadow-2xl backdrop-blur-md">
            <I className={cx("mt-0.5 size-4 shrink-0", c)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-zinc-100">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs text-zinc-400">{t.description}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-zinc-600 hover:text-zinc-300" aria-label="Dismiss">
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 6a. MODULE — Command Center
 * ========================================================================== */

const KIND_META: Record<ApprovalKind, { icon: LucideIcon; label: string; tone: PillTone; dot: string }> = {
  email: { icon: Mail, label: "Email", tone: "indigo", dot: "bg-indigo-400" },
  travel: { icon: Plane, label: "Travel", tone: "amber", dot: "bg-amber-400" },
  video: { icon: Clapperboard, label: "Publish", tone: "emerald", dot: "bg-emerald-400" },
  payment: { icon: CircleDollarSign, label: "Payment", tone: "rose", dot: "bg-rose-400" },
  calendar: { icon: CalendarDays, label: "Calendar", tone: "zinc", dot: "bg-zinc-400" },
};

const CAROUSEL_GAP = 16; // px, must match the track's gap-4

function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cx("ml-1.5 rounded px-1 font-mono text-[10px] font-medium opacity-70", className)}>{children}</kbd>;
}

/** One approval, shown as a large focus card inside the carousel. */
function ApprovalFocusCard({ a, index, total, active, onApprove, onEdit, onReject, onSkip }: {
  a: Approval;
  index: number;
  total: number;
  active: boolean;
  onApprove: () => void;
  onEdit: () => void;
  onReject: () => void;
  onSkip: () => void;
}) {
  const k = KIND_META[a.kind];
  const executing = a.status === "executing";
  const [showDraft, setShowDraft] = useState(false);
  return (
    <section
      aria-label={`Task ${index + 1} of ${total}: ${a.title}`}
      className={cx(
        "relative flex w-full shrink-0 snap-center snap-always flex-col overflow-hidden rounded-[18px] border bg-[#131316] transition-[border-color,box-shadow,opacity] duration-300",
        active
          ? "border-indigo-500/40 shadow-[0_0_0_4px_rgba(99,102,241,.07),0_24px_60px_-24px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.05)]"
          : "border-white/[.06] opacity-50",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 px-5 pt-5 sm:px-7 sm:pt-6">
        <Pill tone={k.tone} className="px-2.5 py-1 text-xs">
          <k.icon className="size-3" />
          {k.label}
        </Pill>
        {a.due && (
          <Pill tone="rose" className="px-2.5 py-1 text-xs">
            {a.due}
          </Pill>
        )}
        {a.edited && (
          <Pill tone="indigo" className="px-2.5 py-1 text-xs">
            Edited
          </Pill>
        )}
        <span className="ml-auto font-mono text-xs text-zinc-500">
          {index + 1} of {total}
        </span>
      </div>

      <h2 className="mt-3.5 px-5 text-xl font-semibold tracking-[-0.02em] text-zinc-50 sm:px-7 sm:text-2xl">{a.title}</h2>
      <p className="mt-1.5 px-5 text-[15px] leading-relaxed text-zinc-400 sm:px-7">{a.summary}</p>

      <div className="mt-5 grid grid-cols-1 gap-2.5 px-5 sm:grid-cols-3 sm:px-7">
        {a.tiles.map((t) => (
          <div key={t.label} className="min-w-0 rounded-xl bg-[#0d0d10] p-3.5">
            <p className="text-xs text-zinc-400">{t.label}</p>
            <p className="mt-1 truncate text-[17px] font-semibold text-zinc-50">{t.value}</p>
            <p className="mt-0.5 truncate font-mono text-xs text-zinc-400">{t.sub}</p>
          </div>
        ))}
        <div className="rounded-xl bg-[#0d0d10] p-3.5">
          <p className="text-xs text-zinc-400">Confidence</p>
          <p className="mt-1 text-[17px] font-semibold text-zinc-50">{a.confidence}%</p>
          <div className="mt-2.5 h-1 rounded-full bg-white/[.08]">
            <div className="h-1 rounded-full bg-indigo-400" style={{ width: `${a.confidence}%` }} />
          </div>
        </div>
      </div>

      <div className="mx-5 mt-4 flex gap-2.5 rounded-xl border border-indigo-500/20 bg-indigo-500/[.07] px-4 py-3 text-sm leading-relaxed text-indigo-100/90 sm:mx-7">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-indigo-400" />
        <p>
          <span className="font-medium text-indigo-200">Why Meridian picked this: </span>
          {a.why}
        </p>
      </div>

      <div className="mt-3 px-5 pb-4 sm:px-7">
        <button onClick={() => setShowDraft((s) => !s)} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200">
          <ChevronRight className={cx("size-3.5 transition-transform", showDraft && "rotate-90")} />
          {showDraft ? "Hide" : "View"} exactly what will be executed
        </button>
        {showDraft && <pre className="mrd-in mt-2 max-h-44 overflow-auto rounded-xl bg-[#0d0d10] p-3.5 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-zinc-300">{a.draft}</pre>}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-white/[.06] px-5 py-4 sm:px-7">
        <Button variant="primary" icon={Check} loading={executing} onClick={onApprove} className="h-11 rounded-[11px] px-5 text-[15px]">
          {executing ? "Executing…" : "Approve & Execute"}
          {!executing && <Kbd>A</Kbd>}
        </Button>
        <Button icon={Pencil} disabled={executing} onClick={onEdit} className="h-11 rounded-[11px] px-4 text-[15px]">
          Edit Draft<Kbd className="text-zinc-400">E</Kbd>
        </Button>
        <Button variant="danger" icon={X} disabled={executing} onClick={onReject} className="h-11 rounded-[11px] px-4 text-[15px]">
          Reject<Kbd>R</Kbd>
        </Button>
        {index < total - 1 && (
          <button onClick={onSkip} disabled={executing} className="ml-auto flex h-11 items-center gap-1 rounded-lg px-2 text-[13px] text-zinc-400 hover:text-zinc-100 disabled:opacity-50">
            Skip for now <ChevronRight className="size-3.5" />
          </button>
        )}
      </div>
      {executing && <div className="mrd-scan absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />}
    </section>
  );
}

function StatTile({ label, value, tone, onClick }: { label: string; value: ReactNode; tone?: "rose" | "emerald"; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group rounded-2xl border border-white/[.06] bg-[#111113] p-3.5 text-left transition-colors hover:border-white/[.12]">
      <p className="flex items-center justify-between text-xs text-zinc-400">
        {label}
        <ArrowUpRight className="size-3.5 text-zinc-600 transition-colors group-hover:text-zinc-300" />
      </p>
      <p className={cx("mt-1 text-2xl font-semibold tracking-[-0.02em] tabular-nums", tone === "rose" ? "text-rose-400" : tone === "emerald" ? "text-emerald-400" : "text-zinc-50")}>{value}</p>
    </button>
  );
}

function CommandCenter() {
  const { approvals, setApprovals, emails, events, videos, tasksExecuted, toast, log, addHoursSaved, goTo, notify } = useShell();
  const [editing, setEditing] = useState<Approval | null>(null);
  const [draftText, setDraftText] = useState("");
  const [saving, setSaving] = useState(false);
  const [showResolved, setShowResolved] = useState(false);
  const [current, setCurrent] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const pending = approvals.filter((a) => a.status === "pending" || a.status === "executing");
  const resolved = approvals.filter((a) => a.status === "approved" || a.status === "rejected");
  const idx = Math.min(current, Math.max(0, pending.length - 1));
  const urgentUnread = emails.filter((e) => e.priority === "Urgent" && e.unread).length;
  const rendering = videos.find((v) => v.stage === "Generating/Editing");
  const today = events.filter((e) => e.day === 2).sort((a, b) => a.start - b.start);

  /* --- carousel --- */
  const scrollToIndex = useCallback((i: number, smooth = true) => {
    const el = trackRef.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (el && child) el.scrollTo({ left: child.offsetLeft, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const go = (i: number) => {
    const n = Math.max(0, Math.min(pending.length - 1, i));
    setCurrent(n);
    scrollToIndex(n);
  };

  const onScroll = () => {
    const el = trackRef.current;
    const first = el?.children[0] as HTMLElement | undefined;
    if (!el || !first) return;
    const i = Math.round(el.scrollLeft / (first.offsetWidth + CAROUSEL_GAP));
    if (i !== current) setCurrent(i);
  };

  // When a task leaves the queue, keep the carousel aligned to the current card.
  const prevLen = useRef(pending.length);
  useEffect(() => {
    if (prevLen.current !== pending.length) {
      prevLen.current = pending.length;
      scrollToIndex(idx, false);
    }
  }, [pending.length, idx, scrollToIndex]);

  /* --- actions --- */
  const setStatus = (id: string, status: ApprovalStatus) => setApprovals((as) => as.map((a) => (a.id === id ? { ...a, status } : a)));

  const approve = async (a: Approval) => {
    if (a.status !== "pending") return;
    setStatus(a.id, "executing");
    log(`Executing ${a.id}: ${a.title}`, "action");
    const res = await meridianApi.executeApproval(a.id);
    setStatus(a.id, "approved");
    addHoursSaved(0.6);
    log(`${res.executionId} completed · ${a.title}`, "success");
    notify(`Executed: ${a.title}`, "command");
    toast("Approved & executed", a.title, "success");
  };

  const reject = async (a: Approval) => {
    if (a.status !== "pending") return;
    setStatus(a.id, "rejected");
    await meridianApi.rejectApproval(a.id);
    log(`Rejected ${a.id} — learning from feedback`, "warn");
    toast("Action rejected", "Meridian will learn from this decision.", "warn");
  };

  const undo = (a: Approval) => {
    setStatus(a.id, "pending");
    toast("Moved back to queue", a.title, "info");
  };

  const openEdit = (a: Approval) => {
    if (a.status !== "pending") return;
    setEditing(a);
    setDraftText(a.draft);
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    await meridianApi.updateApproval(editing.id, draftText);
    setApprovals((as) => as.map((a) => (a.id === editing.id ? { ...a, draft: draftText, edited: true } : a)));
    setSaving(false);
    log(`Draft updated for ${editing.id} by human`, "info");
    toast("Draft updated", "Changes saved. Still awaiting approval.", "info");
    setEditing(null);
  };

  const approveAll = async () => {
    const lowRisk = pending.filter((a) => a.status === "pending" && a.risk === "low");
    if (!lowRisk.length) return toast("No low-risk items", "Every remaining action needs individual review.", "info");
    await Promise.all(lowRisk.map(approve));
  };

  // Keyboard: ←/→ (or J/K) browse · A approve · E edit · R reject
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (editing || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      const a = pending[idx];
      const k = e.key.toLowerCase();
      if (k === "arrowright" || k === "j") go(idx + 1);
      else if (k === "arrowleft" || k === "k") go(idx - 1);
      else if (a && k === "a") approve(a);
      else if (a && k === "e") openEdit(a);
      else if (a && k === "r") reject(a);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const minutes = Math.max(1, Math.round(pending.length * 0.4));

  return (
    <div>
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] text-zinc-400">
            Wednesday 16 December · <span className="text-emerald-400">Meridian online</span> · {tasksExecuted} tasks handled this week
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-[32px] sm:leading-tight">
            {pending.length ? `${pending.length} decision${pending.length > 1 ? "s" : ""}, about ${minutes} minute${minutes > 1 ? "s" : ""}` : "You're all caught up"}
          </h1>
        </div>
        {pending.length > 0 && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" icon={ListChecks} onClick={approveAll}>
              Approve all low-risk
            </Button>
            <div className="flex gap-1">
              <button onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous task" className="grid size-9 place-items-center rounded-lg border border-white/[.08] text-zinc-300 transition-colors hover:bg-white/[.05] disabled:opacity-30">
                <ChevronRight className="size-4 rotate-180" />
              </button>
              <button onClick={() => go(idx + 1)} disabled={idx >= pending.length - 1} aria-label="Next task" className="grid size-9 place-items-center rounded-lg border border-white/[.08] text-zinc-300 transition-colors hover:bg-white/[.05] disabled:opacity-30">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Progress through the queue: one segment per task, click to jump */}
      {pending.length > 0 && (
        <div className="mt-4 flex gap-1.5">
          {pending.map((a, i) => (
            <button key={a.id} onClick={() => go(i)} aria-label={`Go to task ${i + 1}: ${a.title}`} className="group flex-1 py-2">
              <span className={cx("block h-1 rounded-full transition-colors", i === idx ? "bg-indigo-500" : "bg-white/10 group-hover:bg-white/25")} />
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Carousel of every pending task */}
        <div className="min-w-0">
          {pending.length === 0 ? (
            <Card className="flex flex-col items-center px-6 py-20 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-400">
                <CircleCheck className="size-7" />
              </span>
              <p className="mt-4 text-lg font-semibold text-zinc-100">Queue clear</p>
              <p className="mt-1 max-w-sm text-sm text-zinc-400">Meridian will put new actions here as it prepares them. Ask for something in the bar above to get started.</p>
            </Card>
          ) : (
            <>
              <div ref={trackRef} onScroll={onScroll} className="mrd-track relative flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1">
                {pending.map((a, i) => (
                  <ApprovalFocusCard
                    key={a.id}
                    a={a}
                    index={i}
                    total={pending.length}
                    active={i === idx}
                    onApprove={() => approve(a)}
                    onEdit={() => openEdit(a)}
                    onReject={() => reject(a)}
                    onSkip={() => go(i + 1)}
                  />
                ))}
              </div>
              <p className="mt-3 hidden text-xs text-zinc-500 sm:block">Swipe or scroll sideways to browse · ← → to move · A approve · E edit · R reject</p>
            </>
          )}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {rendering && (
              <Card className="p-4">
                <div className="flex items-center gap-2">
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                  <h2 className="text-[13px] font-semibold text-zinc-300">Meridian is working on</h2>
                </div>
                <p className="mt-2 text-[13px] text-zinc-300">Rendering “{rendering.title}” · {rendering.progress}%</p>
                <div className="mt-2">
                  <ProgressBar value={rendering.progress} tone="amber" />
                </div>
                <button onClick={() => goTo("studio")} className="mt-3 text-xs text-indigo-400 hover:text-indigo-300">
                  Open Video Studio →
                </button>
              </Card>
            )}

            <Card className="p-2">
              <div className="flex items-center justify-between px-2 pt-1.5 pb-1">
                <h2 className="text-[13px] font-semibold text-zinc-300">Today</h2>
                <button onClick={() => goTo("bookings")} className="text-xs text-indigo-400 hover:text-indigo-300">
                  Calendar →
                </button>
              </div>
              {today.map((e) => (
                <div key={e.id} className="flex items-center gap-3 rounded-xl px-2.5 py-2">
                  <span className="w-10 font-mono text-[11px] text-zinc-500">{fmtHour(e.start)}</span>
                  <span className={cx("h-7 w-0.5 rounded-full", EVENT_STYLE[e.type].bar)} />
                  <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-300">{e.title}</span>
                  {e.aiBooked && <Sparkles className="size-3 text-indigo-400" />}
                </div>
              ))}
            </Card>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-4">
          <Card className="p-2">
            <div className="flex items-center justify-between px-2 pt-1.5 pb-2">
              <h2 className="text-[13px] font-semibold text-zinc-300">All tasks</h2>
              <span className="text-xs text-zinc-500">{pending.length} pending</span>
            </div>
            <div className="max-h-[300px] space-y-0.5 overflow-y-auto">
              {pending.map((a, i) => (
                <button
                  key={a.id}
                  onClick={() => go(i)}
                  aria-current={i === idx ? "true" : undefined}
                  className={cx("flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors", i === idx ? "bg-indigo-500/[.12]" : "hover:bg-white/[.04]")}
                >
                  <span className={cx("size-2 shrink-0 rounded-full", KIND_META[a.kind].dot)} />
                  <span className="min-w-0 flex-1">
                    <span className={cx("block truncate text-[13px]", i === idx ? "text-zinc-50" : "text-zinc-300")}>{a.title}</span>
                    <span className={cx("block truncate text-[11px]", a.due ? "text-rose-300/90" : "text-zinc-500")}>{a.due ?? a.meta}</span>
                  </span>
                  {a.status === "executing" ? <LoaderCircle className="size-3.5 animate-spin text-indigo-400" /> : <span className="font-mono text-[10px] text-zinc-600">{i + 1}</span>}
                </button>
              ))}
              {pending.length === 0 && <p className="px-2.5 py-3 text-xs text-zinc-500">Nothing waiting on you.</p>}
            </div>
            {resolved.length > 0 && (
              <div className="mt-1 border-t border-white/[.05] pt-1">
                <button onClick={() => setShowResolved((s) => !s)} className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-zinc-400 hover:text-zinc-200">
                  <span>Resolved today ({resolved.length})</span>
                  <ChevronRight className={cx("size-3.5 transition-transform", showResolved && "rotate-90")} />
                </button>
                {showResolved && (
                  <div className="space-y-0.5 pb-1">
                    {resolved.map((a) => (
                      <div key={a.id} className="mrd-in flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px]">
                        {a.status === "approved" ? <CircleCheck className="size-3.5 shrink-0 text-emerald-400" /> : <CircleX className="size-3.5 shrink-0 text-rose-400" />}
                        <span className={cx("flex-1 truncate", a.status === "rejected" ? "text-zinc-500 line-through" : "text-zinc-400")}>{a.title}</span>
                        {a.status === "rejected" && (
                          <button onClick={() => undo(a)} className="text-xs text-indigo-400 hover:text-indigo-300">
                            Undo
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>

          <div className="grid grid-cols-2 gap-2.5">
            <StatTile label="Urgent emails" value={urgentUnread} tone={urgentUnread ? "rose" : undefined} onClick={() => goTo("inbox")} />
            <StatTile label="Bookings" value={events.filter((e) => e.type !== "focus").length} onClick={() => goTo("bookings")} />
            <StatTile label="Videos scheduled" value={videos.filter((v) => v.stage === "Ready to Upload" || v.scheduledFor).length} onClick={() => goTo("studio")} />
            <StatTile label="Tasks executed" value={tasksExecuted} tone="emerald" onClick={() => toast("Task ledger", `${tasksExecuted} tasks executed this week without intervention.`, "ai")} />
          </div>

        </div>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing ? `Edit draft · ${editing.id}` : ""}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" icon={Check} loading={saving} onClick={saveEdit}>
              Save changes
            </Button>
          </>
        }
      >
        {editing && (
          <>
            <p className="text-sm font-medium text-zinc-200">{editing.title}</p>
            <p className="mt-0.5 font-mono text-[11px] text-zinc-500">{editing.meta}</p>
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={10}
              className="mt-3 w-full resize-none rounded-xl border border-white/[.08] bg-[#0d0d10] p-3 font-mono text-[12.5px] leading-relaxed text-zinc-200 focus:border-indigo-500/60 focus:outline-none"
            />
            <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400">
              <Sparkles className="size-3 text-indigo-400" /> Meridian will execute exactly what you save here once approved.
            </p>
          </>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================================
 * 6b. MODULE — Inbox & Email AI
 * ========================================================================== */

const INBOX_FILTERS: ("All" | Priority)[] = ["All", "Urgent", "Needs Reply", "FYI", "Auto-Archived"];
const TONES: Tone[] = ["Executive", "Friendly", "Direct", "Follow-Up"];

function InboxModule() {
  const { emails, setEmails, toast, log, addHoursSaved, notify } = useShell();
  const [filter, setFilter] = useState<(typeof INBOX_FILTERS)[number]>("All");
  const [selectedId, setSelectedId] = useState<string>(emails[0]?.id);
  const [tone, setTone] = useState<Tone>("Executive");
  const [draft, setDraft] = useState(DRAFTS_BY_TONE[emails[0]?.id]?.Executive ?? DRAFTS_BY_TONE.default.Executive);
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "thread">("list");
  const streamRef = useRef<number | null>(null);

  const visible = emails.filter((e) => (filter === "All" ? e.priority !== "Auto-Archived" : e.priority === filter));
  const selected = emails.find((e) => e.id === selectedId) ?? emails[0];
  const counts = useMemo(() => {
    const c: Record<string, number> = { All: 0 };
    emails.forEach((e) => {
      c[e.priority] = (c[e.priority] ?? 0) + (e.unread ? 1 : 0);
      if (e.priority !== "Auto-Archived" && e.unread) c.All++;
    });
    return c;
  }, [emails]);

  // Simulated token streaming for the AI draft
  const streamDraft = useCallback((full: string) => {
    if (streamRef.current) window.clearInterval(streamRef.current);
    let i = 0;
    setDraft("");
    streamRef.current = window.setInterval(() => {
      i += 4;
      setDraft(full.slice(0, i));
      if (i >= full.length && streamRef.current) {
        window.clearInterval(streamRef.current);
        streamRef.current = null;
        setDrafting(false);
      }
    }, 12);
  }, []);
  useEffect(() => () => void (streamRef.current && window.clearInterval(streamRef.current)), []);

  const regenerate = async (emailId: string, t: Tone) => {
    setDrafting(true);
    const text = await meridianApi.draftReply(emailId, t);
    streamDraft(text);
  };

  const openEmail = (e: Email) => {
    setSelectedId(e.id);
    setMobileView("thread");
    if (e.unread) setEmails((es) => es.map((x) => (x.id === e.id ? { ...x, unread: false } : x)));
    regenerate(e.id, tone);
  };

  const pickTone = (t: Tone) => {
    setTone(t);
    if (selected) {
      log(`Rewriting draft for ${selected.from} in ${t} tone`, "info");
      regenerate(selected.id, t);
    }
  };

  const send = async () => {
    if (!selected || !draft.trim()) return;
    setSending(true);
    const res = await meridianApi.sendEmail(selected.id, draft);
    setEmails((es) => es.map((x) => (x.id === selected.id ? { ...x, replied: true, unread: false, priority: x.priority === "Urgent" || x.priority === "Needs Reply" ? "FYI" : x.priority } : x)));
    setSending(false);
    addHoursSaved(0.2);
    log(`POST gmail/send → 200 · ${res.messageId} to ${selected.fromEmail}`, "api");
    notify(`Sent reply to ${selected.from}`, "inbox");
    toast("Sent via Meridian", `Reply delivered to ${selected.from}.`, "success");
  };

  const archive = () => {
    if (!selected) return;
    setEmails((es) => es.map((x) => (x.id === selected.id ? { ...x, priority: "Auto-Archived", unread: false } : x)));
    log(`Archived "${selected.subject}"`, "action");
    toast("Archived", selected.subject, "info");
  };

  const retriage = async () => {
    toast("Re-triaging inbox…", "Meridian is re-scoring every thread.", "ai");
    log("Re-triage requested: scoring 8 threads", "action");
    await sleep(1200);
    log("Triage complete: 2 urgent, 2 needs reply, 2 FYI, 2 archived", "success");
    toast("Inbox re-triaged", "Priorities refreshed.", "success");
  };

  return (
    <div className="flex h-full flex-col">
      <SectionTitle
        eyebrow="Gmail · alex@meridianworks.io"
        title="Inbox & Comms"
        right={
          <Button size="sm" icon={RefreshCw} onClick={retriage}>
            Re-triage
          </Button>
        }
      />
      <Card className="flex min-h-[640px] flex-1 overflow-hidden">
        {/* Left pane: list */}
        <div className={cx("w-full flex-col border-r border-white/[.07] md:flex md:w-[360px] md:shrink-0", mobileView === "list" ? "flex" : "hidden")}>
          <div className="flex gap-1 overflow-x-auto border-b border-white/[.07] p-2">
            {INBOX_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cx("flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors", filter === f ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-200")}
              >
                {f}
                {counts[f] ? <span className="font-mono text-[10px] text-zinc-400">{counts[f]}</span> : null}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto">
            {visible.length === 0 && <p className="p-8 text-center text-sm text-zinc-500">Nothing here. ✨</p>}
            {visible.map((e) => (
              <button
                key={e.id}
                onClick={() => openEmail(e)}
                className={cx(
                  "relative w-full border-b border-white/[.05] px-4 py-3 text-left transition-colors",
                  selected?.id === e.id ? "bg-indigo-500/[.07]" : "hover:bg-zinc-800/30",
                )}
              >
                {selected?.id === e.id && <span className="absolute inset-y-0 left-0 w-0.5 bg-indigo-400" />}
                <div className="flex items-center gap-2">
                  {e.unread && <span className="size-1.5 shrink-0 rounded-full bg-indigo-400" />}
                  <span className={cx("flex-1 truncate text-sm", e.unread ? "font-semibold text-zinc-50" : "text-zinc-300")}>{e.from}</span>
                  <span className="font-mono text-[10px] text-zinc-600">{e.time}</span>
                </div>
                <p className={cx("mt-0.5 truncate text-[13px]", e.unread ? "text-zinc-200" : "text-zinc-400")}>{e.subject}</p>
                <p className="mt-0.5 truncate text-xs text-zinc-500">{e.preview}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <Pill tone={PRIORITY_TONE[e.priority]}>{e.priority}</Pill>
                  {e.replied && (
                    <Pill tone="emerald">
                      <Reply className="size-2.5" /> Replied
                    </Pill>
                  )}
                  {e.attachments && <Paperclip className="size-3 text-zinc-600" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right pane: thread + co-pilot */}
        <div className={cx("min-w-0 flex-1 flex-col md:flex", mobileView === "thread" ? "flex" : "hidden")}>
          {selected && (
            <>
              <div className="flex items-start gap-3 border-b border-white/[.07] px-5 py-4">
                <button onClick={() => setMobileView("list")} className="rounded-md p-1 text-zinc-500 hover:text-zinc-200 md:hidden" aria-label="Back to inbox">
                  <ChevronRight className="size-4 rotate-180" />
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-zinc-50">{selected.subject}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span className="text-zinc-300">{selected.from}</span>
                    <span className="font-mono">&lt;{selected.fromEmail}&gt;</span>
                    <span>· {selected.company}</span>
                  </div>
                </div>
                <Pill tone={PRIORITY_TONE[selected.priority]} dot>
                  {selected.priority}
                </Pill>
                <Button size="sm" variant="ghost" onClick={archive} title="Archive">
                  Archive
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                <div className="mb-4 flex gap-2.5 rounded-lg border border-indigo-500/20 bg-indigo-500/[.06] p-3">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-indigo-400" />
                  <div>
                    <p className="text-xs font-medium text-indigo-300">Meridian summary</p>
                    <p className="mt-0.5 text-sm text-zinc-300">{selected.aiSummary}</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm leading-relaxed whitespace-pre-line text-zinc-300">
                  {selected.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                {selected.attachments && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selected.attachments.map((a) => (
                      <button key={a} onClick={() => toast("Preview unavailable in prototype", a, "info")} className="flex items-center gap-2 rounded-lg border border-white/[.07] bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:border-zinc-700">
                        <FileText className="size-3.5 text-zinc-500" /> {a}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Co-Pilot Draft Box */}
              <div className="border-t border-white/[.07] bg-zinc-950/50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                    <Bot className="size-3.5 text-indigo-400" /> AI Co-Pilot
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {TONES.map((t) => (
                      <button
                        key={t}
                        onClick={() => pickTone(t)}
                        disabled={drafting}
                        className={cx(
                          "rounded-full border px-2.5 py-0.5 text-[11px] transition-all disabled:opacity-60",
                          tone === t ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200" : "border-white/[.07] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  {drafting && (
                    <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-indigo-300">
                      <LoaderCircle className="size-3 animate-spin" /> rewriting…
                    </span>
                  )}
                </div>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={6}
                  className="mt-3 w-full resize-none rounded-lg border border-white/[.07] bg-zinc-900 p-3 text-sm leading-relaxed text-zinc-200 focus:border-indigo-500/60 focus:outline-none"
                  placeholder="Meridian is drafting…"
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-zinc-600">
                    {draft.length} chars · tone: {tone.toLowerCase()}
                  </span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" icon={RefreshCw} disabled={drafting} onClick={() => regenerate(selected.id, tone)}>
                      Regenerate
                    </Button>
                    <Button size="sm" variant="primary" icon={Send} loading={sending} disabled={drafting || !draft.trim()} onClick={send}>
                      Send via Meridian
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ============================================================================
 * 6c. MODULE — Bookings & Logistics
 * ========================================================================== */

const DAYS = ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"];
const HOUR_START = 7;
const HOUR_END = 21;
const HOUR_PX = 44;

const EVENT_STYLE: Record<CalendarEvent["type"], { box: string; bar: string; icon: LucideIcon }> = {
  meeting: { box: "border-indigo-500/30 bg-indigo-500/10 text-indigo-100", bar: "bg-indigo-400", icon: Users },
  call: { box: "border-sky-500/30 bg-sky-500/10 text-sky-100", bar: "bg-sky-400", icon: MessageSquare },
  travel: { box: "border-amber-500/30 bg-amber-500/10 text-amber-100", bar: "bg-amber-400", icon: Plane },
  dinner: { box: "border-emerald-500/30 bg-emerald-500/10 text-emerald-100", bar: "bg-emerald-400", icon: Utensils },
  focus: { box: "border-zinc-700 bg-zinc-800/60 text-zinc-300", bar: "bg-zinc-500", icon: Timer },
};

const fmtHour = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, "0") : "00"}`;

const CONCIERGE_PRESETS = [
  { icon: Utensils, text: "Book client dinner in Sydney CBD for 4 guests" },
  { icon: Plane, text: "Flight to Melbourne Wednesday morning" },
  { icon: Hotel, text: "Hotel near Canva Melbourne, 2 nights" },
  { icon: Car, text: "Airport transfer on arrival in Melbourne" },
];

/** Maps a booked option to a calendar slot. */
const OPTION_TO_EVENT: Record<string, Omit<CalendarEvent, "id" | "title" | "location">> = {
  dinner: { day: 3, start: 19, end: 21, type: "dinner" },
  flight: { day: 2, start: 7, end: 8.5, type: "travel" },
  hotel: { day: 2, start: 15, end: 15.75, type: "travel" },
  car: { day: 2, start: 10.1, end: 10.85, type: "travel" },
};

function BookingsModule() {
  const { events, setEvents, toast, log, addHoursSaved, notify, conciergeQuery } = useShell();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<{ kind: string; options: BookingOption[] } | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [booked, setBooked] = useState<Record<string, string>>({});
  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);

  const search = useCallback(
    async (q: string) => {
      if (!q.trim()) return;
      setQuery(q);
      setSearching(true);
      setResults(null);
      log(`Concierge search: "${q}"`, "action");
      const res = await meridianApi.searchOptions(q);
      setResults(res);
      setSearching(false);
      log(`Found ${res.options.length} ${res.kind} options · ranked by policy + preference`, "success");
    },
    [log],
  );

  // Handle requests routed in from the global command bar
  const lastNonce = useRef<number | null>(null);
  useEffect(() => {
    if (conciergeQuery && conciergeQuery.nonce !== lastNonce.current) {
      lastNonce.current = conciergeQuery.nonce;
      const t = window.setTimeout(() => search(conciergeQuery.text), 0);
      return () => window.clearTimeout(t);
    }
  }, [conciergeQuery, search]);

  const book = async (opt: BookingOption) => {
    if (!results) return;
    setBookingId(opt.id);
    const res = await meridianApi.bookOption(opt.id);
    setBookingId(null);
    setBooked((b) => ({ ...b, [opt.id]: res.confirmation }));
    const slot = OPTION_TO_EVENT[results.kind];
    setEvents((es) => [...es, { ...slot, id: uid("ev"), title: `${opt.vendor}`, location: opt.detail, aiBooked: true }]);
    addHoursSaved(0.5);
    log(`Booked ${opt.vendor} · $${opt.price} · conf ${res.confirmation}`, "success");
    log(`POST calendar/v3/events → 201 · added to ${DAYS[slot.day]}`, "api");
    notify(`Booked ${opt.vendor} (${res.confirmation})`, "bookings");
    toast("Booked with one click", `${opt.vendor} · ${opt.time} · ${res.confirmation}`, "success");
  };

  const removeEvent = (ev: CalendarEvent) => {
    setEvents((es) => es.filter((e) => e.id !== ev.id));
    setActiveEvent(null);
    log(`Cancelled "${ev.title}" and notified attendees`, "action");
    toast("Event cancelled", ev.title, "warn");
  };

  const hours = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i);

  return (
    <div>
      <SectionTitle eyebrow="Google Calendar · Week 51" title="Bookings & Logistics" right={<Pill tone="indigo"><Sparkles className="size-3" /> {events.filter((e) => e.aiBooked).length} booked by Meridian</Pill>} />
      <div className="grid gap-4 @5xl:grid-cols-5">
        {/* Weekly timeline */}
        <Card className="overflow-hidden @5xl:col-span-3">
          <CardHeader icon={CalendarDays} title="Weekly schedule" subtitle="14 – 18 December" right={<div className="hidden gap-3 sm:flex">{(["meeting", "call", "travel", "dinner"] as const).map((t) => <span key={t} className="flex items-center gap-1 text-[11px] text-zinc-500 capitalize"><span className={cx("size-1.5 rounded-full", EVENT_STYLE[t].bar)} />{t}</span>)}</div>} />
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-[52px_repeat(5,1fr)] border-b border-white/[.07]">
                <div />
                {DAYS.map((d, i) => (
                  <div key={d} className={cx("border-l border-white/[.05] py-2 text-center text-xs", i === 2 ? "text-indigo-300" : "text-zinc-400")}>
                    {d}
                    {i === 2 && <span className="ml-1.5 rounded bg-indigo-500/20 px-1 font-mono text-[9px]">TODAY</span>}
                  </div>
                ))}
              </div>
              <div className="relative grid grid-cols-[52px_repeat(5,1fr)]" style={{ height: hours.length * HOUR_PX }}>
                <div>
                  {hours.map((h) => (
                    <div key={h} className="pr-2 text-right font-mono text-[10px] text-zinc-600" style={{ height: HOUR_PX }}>
                      {fmtHour(h)}
                    </div>
                  ))}
                </div>
                {DAYS.map((d, day) => (
                  <div key={d} className={cx("relative border-l border-white/[.05]", day === 2 && "bg-indigo-500/[.02]")}>
                    {hours.map((h) => (
                      <div key={h} className="border-t border-white/[.05]" style={{ height: HOUR_PX }} />
                    ))}
                    {day === 2 && (
                      <div className="absolute inset-x-0 z-10 flex items-center" style={{ top: (14.4 - HOUR_START) * HOUR_PX }}>
                        <span className="size-2 -translate-x-1 rounded-full bg-rose-500" />
                        <span className="h-px flex-1 bg-rose-500/70" />
                      </div>
                    )}
                    {events
                      .filter((e) => e.day === day)
                      .map((e) => {
                        const S = EVENT_STYLE[e.type];
                        return (
                          <button
                            key={e.id}
                            onClick={() => setActiveEvent(e)}
                            className={cx("mrd-in absolute inset-x-1 overflow-hidden rounded-md border px-1.5 py-1 text-left transition-all hover:z-20 hover:brightness-125", S.box)}
                            style={{ top: (e.start - HOUR_START) * HOUR_PX + 1, height: Math.max(22, (e.end - e.start) * HOUR_PX - 2) }}
                          >
                            <p className="flex items-center gap-1 truncate text-[11px] font-medium">
                              {e.aiBooked && <Sparkles className="size-2.5 shrink-0 text-indigo-300" />}
                              {e.title}
                            </p>
                            {e.end - e.start >= 1 && <p className="truncate font-mono text-[9.5px] opacity-70">{fmtHour(e.start)}–{fmtHour(e.end)}</p>}
                          </button>
                        );
                      })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Concierge */}
        <div className="space-y-4 @5xl:col-span-2">
          <Card>
            <CardHeader icon={Briefcase} title="AI Travel & Vendor Concierge" subtitle="Policy-aware · preferences learned from 214 bookings" />
            <div className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  search(query);
                }}
                className="flex gap-2"
              >
                <div className="flex flex-1 items-center gap-2 rounded-lg border border-white/[.07] bg-zinc-950 px-3 focus-within:border-indigo-500/60">
                  <MapPin className="size-3.5 shrink-0 text-zinc-500" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Flight to Melbourne Wednesday" className="h-9 min-w-0 flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none" />
                </div>
                <Button type="submit" variant="primary" icon={Sparkles} loading={searching} disabled={!query.trim()}>
                  Find Options
                </Button>
              </form>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CONCIERGE_PRESETS.map((p) => (
                  <button key={p.text} onClick={() => search(p.text)} disabled={searching} className="flex items-center gap-1.5 rounded-full border border-white/[.07] px-2.5 py-1 text-[11px] text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-50">
                    <p.icon className="size-3" />
                    {p.text}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {searching && (
            <div className="space-y-3">
              <p className="flex items-center gap-2 font-mono text-[11px] text-indigo-300">
                <LoaderCircle className="size-3 animate-spin" /> Querying vendors · checking policy · comparing prices…
              </p>
              {[0, 1, 2].map((i) => (
                <Card key={i} className="animate-pulse p-4">
                  <div className="h-3 w-1/3 rounded bg-zinc-800" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-zinc-800/70" />
                  <div className="mt-4 h-7 w-full rounded bg-zinc-800/50" />
                </Card>
              ))}
            </div>
          )}

          {results && !searching && (
            <div className="space-y-3">
              <p className="font-mono text-[11px] text-zinc-500">
                {results.options.length} options · <span className="capitalize">{results.kind}</span> · sorted by fit
              </p>
              {results.options.map((o) => {
                const conf = booked[o.id];
                return (
                  <Card key={o.id} className={cx("mrd-in p-4 transition-colors", conf ? "border-emerald-500/40" : "hover:border-zinc-700")}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-zinc-100">{o.vendor}</p>
                          {o.tag && <Pill tone={o.tag === "Best match" ? "indigo" : "zinc"}>{o.tag}</Pill>}
                        </div>
                        <p className="mt-0.5 text-sm text-zinc-400">{o.title}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg font-semibold text-zinc-50">${o.price.toLocaleString()}</p>
                        <p className="font-mono text-[10px] text-zinc-500">AUD</p>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded-md bg-zinc-950 px-2 py-1.5">
                        <p className="text-[10px] text-zinc-600">Time</p>
                        <p className="truncate font-mono text-zinc-300">{o.time}</p>
                      </div>
                      <div className="col-span-2 rounded-md bg-zinc-950 px-2 py-1.5">
                        <p className="text-[10px] text-zinc-600">Details</p>
                        <p className="truncate text-zinc-300">{o.detail}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-amber-300">★ {o.rating}</span>
                      {conf ? (
                        <Pill tone="emerald">
                          <Check className="size-3" /> Booked · {conf}
                        </Pill>
                      ) : (
                        <Button size="sm" variant="primary" icon={Zap} loading={bookingId === o.id} disabled={!!bookingId} onClick={() => book(o)}>
                          One-Click Book
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!activeEvent}
        onClose={() => setActiveEvent(null)}
        title="Event details"
        footer={
          activeEvent && (
            <>
              <Button variant="danger" icon={X} onClick={() => removeEvent(activeEvent)}>
                Cancel event
              </Button>
              <Button variant="primary" onClick={() => setActiveEvent(null)}>
                Done
              </Button>
            </>
          )
        }
      >
        {activeEvent && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {(() => {
                const I = EVENT_STYLE[activeEvent.type].icon;
                return <I className="size-4 text-zinc-400" />;
              })()}
              <p className="text-base font-medium text-zinc-100">{activeEvent.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-zinc-950 p-2.5">
                <p className="text-[11px] text-zinc-500">When</p>
                <p className="font-mono text-zinc-200">
                  {DAYS[activeEvent.day]} · {fmtHour(activeEvent.start)}–{fmtHour(activeEvent.end)}
                </p>
              </div>
              <div className="rounded-lg bg-zinc-950 p-2.5">
                <p className="text-[11px] text-zinc-500">Where</p>
                <p className="truncate text-zinc-200">{activeEvent.location ?? "—"}</p>
              </div>
            </div>
            {activeEvent.aiBooked && (
              <p className="flex items-center gap-1.5 text-xs text-indigo-300">
                <Sparkles className="size-3" /> Booked autonomously by Meridian
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================================
 * 6d. MODULE — Video Production & Upload Studio
 * ========================================================================== */

const STAGES: VideoStage[] = ["Scripting", "Generating/Editing", "Ready to Upload", "Published"];
const STAGE_TONE: Record<VideoStage, PillTone> = { Scripting: "zinc", "Generating/Editing": "amber", "Ready to Upload": "indigo", Published: "emerald" };
const PLATFORMS: { id: PlatformId; label: string; icon: LucideIcon }[] = [
  { id: "youtube", label: "YouTube", icon: Play },
  { id: "linkedin", label: "LinkedIn", icon: Briefcase },
  { id: "x", label: "X / Twitter", icon: AtSign },
  { id: "tiktok", label: "TikTok", icon: Film },
];

function Thumb({ hue, title, small }: { hue: number; title: string; small?: boolean }) {
  return (
    <div
      className={cx("relative overflow-hidden rounded-lg border border-white/5", small ? "aspect-video" : "aspect-video")}
      style={{ background: `radial-gradient(120% 120% at 0% 0%, hsl(${hue} 80% 55% / .55), transparent 60%), linear-gradient(135deg, hsl(${hue} 50% 18%), hsl(${(hue + 40) % 360} 60% 10%))` }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(transparent_0,rgba(0,0,0,.65)_100%)]" />
      <p className={cx("absolute bottom-2 left-2.5 right-2.5 font-semibold leading-tight text-white", small ? "text-[11px]" : "text-base")}>{title}</p>
      {!small && (
        <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur">
          <Play className="size-5 fill-white text-white" />
        </span>
      )}
    </div>
  );
}

function VideoStudio() {
  const { videos, setVideos, toast, log, addHoursSaved, notify } = useShell();
  const [selectedId, setSelectedId] = useState("vid_101");
  const [titleIdx, setTitleIdx] = useState<Record<string, number>>({});
  const [platforms, setPlatforms] = useState<Record<PlatformId, boolean>>({ youtube: true, linkedin: true, x: false, tiktok: false });
  const [tagInput, setTagInput] = useState("");
  const [upload, setUpload] = useState<{ running: boolean; progress: Partial<Record<PlatformId, number>> }>({ running: false, progress: {} });
  const [regenLoading, setRegenLoading] = useState(false);
  const [when, setWhen] = useState("2026-12-17T09:00");

  const v = videos.find((x) => x.id === selectedId) ?? videos[0];
  const patch = (p: Partial<Video>) => setVideos((vs) => vs.map((x) => (x.id === v.id ? { ...x, ...p } : x)));

  // Simulated render progress for anything in Generating/Editing
  useEffect(() => {
    const t = window.setInterval(() => {
      setVideos((vs) => vs.map((x) => (x.stage === "Generating/Editing" && x.progress < 96 ? { ...x, progress: x.progress + 1 } : x)));
    }, 2500);
    return () => window.clearInterval(t);
  }, [setVideos]);

  const advance = (vid: Video) => {
    const i = STAGES.indexOf(vid.stage);
    if (i >= STAGES.length - 2) return;
    const next = STAGES[i + 1];
    setVideos((vs) => vs.map((x) => (x.id === vid.id ? { ...x, stage: next, progress: next === "Ready to Upload" ? 100 : Math.max(x.progress, 30) } : x)));
    log(`'${vid.title}' advanced → ${next}`, "action");
    toast(`Moved to ${next}`, vid.title, "info");
  };

  const regenHook = async () => {
    setRegenLoading(true);
    const res = await meridianApi.regenerateHook(v.id);
    patch({ hook: res.hook });
    setRegenLoading(false);
    log(`Regenerated hook for '${v.title}'`, "info");
    toast("New hook generated", res.hook, "ai");
  };

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "");
    if (!t || v.tags.includes(t)) return setTagInput("");
    patch({ tags: [...v.tags, t] });
    setTagInput("");
  };

  const selectedPlatforms = PLATFORMS.filter((p) => platforms[p.id]);

  const scheduleUpload = async () => {
    if (!selectedPlatforms.length) return toast("Select a platform", "Choose at least one destination.", "warn");
    if (v.stage !== "Ready to Upload") return toast("Not ready yet", `'${v.title}' is still in ${v.stage}.`, "warn");
    setUpload({ running: true, progress: Object.fromEntries(selectedPlatforms.map((p) => [p.id, 0])) });
    log(`Upload started: '${v.title}' → ${selectedPlatforms.map((p) => p.label).join(", ")}`, "action");
    // Each platform uploads at a slightly different speed
    for (let step = 0; step <= 20; step++) {
      await sleep(140);
      setUpload((u) => ({
        ...u,
        progress: Object.fromEntries(selectedPlatforms.map((p, i) => [p.id, Math.min(100, Math.round(step * (5 + i * 0.6) + (step === 20 ? 100 : 0)))])),
      }));
    }
    selectedPlatforms.forEach((p) => log(`POST ${p.id}/upload → 200 · scheduled ${when.replace("T", " ")}`, "api"));
    const scheduled = new Date(when);
    const label = isNaN(scheduled.getTime()) ? when : scheduled.toLocaleString("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    patch({ stage: "Published", scheduledFor: `Scheduled ${label} · ${selectedPlatforms.length} platform${selectedPlatforms.length > 1 ? "s" : ""}`, title: v.titleOptions[titleIdx[v.id] ?? 0] ?? v.title });
    setUpload({ running: false, progress: {} });
    addHoursSaved(1.5);
    notify(`Scheduled '${v.title}' on ${selectedPlatforms.length} platforms`, "studio");
    toast("Scheduled & auto-uploaded", `${selectedPlatforms.map((p) => p.label).join(", ")} · ${label}`, "success");
  };

  return (
    <div>
      <SectionTitle eyebrow="Content pipeline" title="Video Production & Upload Studio" right={<Button size="sm" icon={Plus} onClick={() => {
        const nv: Video = { id: uid("vid"), title: "Untitled idea", stage: "Scripting", duration: "—", progress: 5, hook: "Meridian is drafting a hook…", script: "[Outline pending]", titleOptions: ["Untitled idea"], description: "", tags: [], thumbHue: Math.floor(Math.random() * 360) };
        setVideos((vs) => [...vs, nv]);
        setSelectedId(nv.id);
        log("New video project created → Scripting", "action");
        toast("New project", "Added to Scripting.", "info");
      }}>New project</Button>} />

      {/* Kanban */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage, si) => {
          const items = videos.filter((x) => x.stage === stage);
          return (
            <div key={stage} className="rounded-xl border border-white/[.07] bg-zinc-900/40 p-2">
              <div className="flex items-center justify-between px-1.5 pt-0.5 pb-2">
                <p className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  <span className="font-mono text-[10px] text-zinc-600">0{si + 1}</span>
                  {stage}
                </p>
                <span className="font-mono text-[10px] text-zinc-500">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.map((x) => (
                  <button
                    key={x.id}
                    onClick={() => setSelectedId(x.id)}
                    className={cx("mrd-in block w-full rounded-lg border bg-zinc-900 p-2 text-left transition-all hover:border-zinc-700", x.id === v.id ? "border-indigo-500/60 ring-1 ring-indigo-500/30" : "border-white/[.07]")}
                  >
                    <Thumb hue={x.thumbHue} title={x.title} small />
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-zinc-500">{x.duration}</span>
                      <Pill tone={STAGE_TONE[x.stage]}>{x.stage === "Generating/Editing" ? `${x.progress}%` : x.stage === "Published" ? "Live" : x.stage.split(" ")[0]}</Pill>
                    </div>
                    {x.stage === "Generating/Editing" && (
                      <div className="mt-1.5">
                        <ProgressBar value={x.progress} tone="amber" />
                      </div>
                    )}
                    {x.scheduledFor && <p className="mt-1.5 truncate font-mono text-[10px] text-emerald-400">{x.scheduledFor}</p>}
                  </button>
                ))}
                {items.length === 0 && <p className="rounded-lg border border-dashed border-white/[.07] py-6 text-center text-xs text-zinc-600">Empty</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Prep card */}
      {v && (
        <Card className="mt-5">
          <CardHeader
            icon={Clapperboard}
            title={`Video prep · ${v.title}`}
            subtitle={`${v.id} · ${v.duration}`}
            right={
              <div className="flex items-center gap-2">
                <Pill tone={STAGE_TONE[v.stage]} dot>
                  {v.stage}
                </Pill>
                {STAGES.indexOf(v.stage) < 2 && (
                  <Button size="sm" variant="ghost" icon={ChevronRight} onClick={() => advance(v)}>
                    Advance
                  </Button>
                )}
              </div>
            }
          />
          <div className="grid gap-5 p-4 lg:grid-cols-2">
            {/* Left: script */}
            <div className="space-y-4">
              <Thumb hue={v.thumbHue} title={v.titleOptions[titleIdx[v.id] ?? 0] ?? v.title} />
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-400">AI Hook</label>
                  <Button size="sm" variant="ghost" icon={Sparkles} loading={regenLoading} onClick={regenHook}>
                    Regenerate
                  </Button>
                </div>
                <p className="mt-1 rounded-lg border border-indigo-500/20 bg-indigo-500/[.06] p-3 text-[15px] font-medium text-zinc-100">“{v.hook}”</p>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400">Script</label>
                <textarea value={v.script} onChange={(e) => patch({ script: e.target.value })} rows={8} className="mt-1 w-full resize-none rounded-lg border border-white/[.07] bg-zinc-950 p-3 font-mono text-[12px] leading-relaxed text-zinc-300 focus:border-indigo-500/60 focus:outline-none" />
              </div>
            </div>

            {/* Right: metadata + publish */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-400">Title options</label>
                <div className="mt-1 space-y-1.5">
                  {v.titleOptions.map((t, i) => {
                    const active = (titleIdx[v.id] ?? 0) === i;
                    return (
                      <label key={t} className={cx("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors", active ? "border-indigo-500/50 bg-indigo-500/10 text-zinc-100" : "border-white/[.07] text-zinc-400 hover:border-zinc-700")}>
                        <input type="radio" name={`title-${v.id}`} checked={active} onChange={() => setTitleIdx((m) => ({ ...m, [v.id]: i }))} className="sr-only" />
                        <span className={cx("grid size-4 shrink-0 place-items-center rounded-full border", active ? "border-indigo-400" : "border-zinc-600")}>{active && <span className="size-2 rounded-full bg-indigo-400" />}</span>
                        <span className="flex-1">{t}</span>
                        <span className="font-mono text-[10px] text-zinc-600">{t.length}/100</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400">SEO description</label>
                <textarea value={v.description} onChange={(e) => patch({ description: e.target.value })} rows={4} className="mt-1 w-full resize-none rounded-lg border border-white/[.07] bg-zinc-950 p-3 text-[13px] leading-relaxed text-zinc-300 focus:border-indigo-500/60 focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400">Tags</label>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 rounded-lg border border-white/[.07] bg-zinc-950 p-2">
                  {v.tags.map((t) => (
                    <span key={t} className="group flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                      <Tag className="size-2.5 text-zinc-500" />
                      {t}
                      <button onClick={() => patch({ tags: v.tags.filter((x) => x !== t) })} className="text-zinc-500 hover:text-rose-300" aria-label={`Remove ${t}`}>
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add tag…"
                    className="min-w-[80px] flex-1 bg-transparent px-1 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/[.07] bg-zinc-950/60 p-3">
                <p className="text-xs font-medium text-zinc-400">Destinations</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {PLATFORMS.map((p) => (
                    <div key={p.id} className={cx("flex items-center gap-2 rounded-lg border px-2.5 py-2 transition-colors", platforms[p.id] ? "border-indigo-500/30 bg-indigo-500/5" : "border-white/[.07]")}>
                      <p.icon className={cx("size-3.5", platforms[p.id] ? "text-indigo-300" : "text-zinc-500")} />
                      <span className="flex-1 text-xs text-zinc-300">{p.label}</span>
                      <Toggle checked={platforms[p.id]} onChange={(val) => setPlatforms((s) => ({ ...s, [p.id]: val }))} label={p.label} />
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="h-9 rounded-lg border border-white/[.07] bg-zinc-900 px-2.5 font-mono text-xs text-zinc-300 [color-scheme:dark] focus:border-indigo-500/60 focus:outline-none" />
                  <Button variant="primary" icon={Upload} loading={upload.running} disabled={v.stage === "Published"} onClick={scheduleUpload} className="flex-1">
                    {v.stage === "Published" ? "Already scheduled" : upload.running ? "Uploading…" : "Schedule & Auto-Upload"}
                  </Button>
                </div>
                {upload.running && (
                  <div className="mt-3 space-y-2">
                    {selectedPlatforms.map((p) => (
                      <div key={p.id} className="mrd-in">
                        <div className="mb-1 flex justify-between font-mono text-[10px] text-zinc-500">
                          <span>{p.label}</span>
                          <span>{upload.progress[p.id] ?? 0}%</span>
                        </div>
                        <ProgressBar value={upload.progress[p.id] ?? 0} tone={(upload.progress[p.id] ?? 0) >= 100 ? "emerald" : "indigo"} />
                      </div>
                    ))}
                  </div>
                )}
                {v.stage !== "Ready to Upload" && v.stage !== "Published" && (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-300/80">
                    <TriangleAlert className="size-3" /> Advance this project to “Ready to Upload” before scheduling.
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

/* ============================================================================
 * 6e. MODULE — Integrations & Developer Hooks
 * ========================================================================== */

function IntegrationCard({ integ, onChange }: { integ: Integration; onChange: (p: Partial<Integration>) => void }) {
  const { toast, log } = useShell();
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [lastTest, setLastTest] = useState<{ ok: boolean; latency: number } | null>(null);

  const status = !integ.connected ? "disconnected" : integ.status;
  const statusStyle = { healthy: ["emerald", "Healthy"], degraded: ["amber", "Degraded"], disconnected: ["zinc", "Disconnected"] } as const;

  const toggle = (val: boolean) => {
    if (val && !integ.apiKey.trim()) return toast("API key required", `Add a key for ${integ.name} before connecting.`, "warn");
    onChange({ connected: val, status: val ? "healthy" : "disconnected", lastEvent: val ? nowHHMMSS() : integ.lastEvent });
    log(`${integ.name} ${val ? "connected" : "disconnected"}`, val ? "success" : "warn");
    toast(val ? `${integ.name} connected` : `${integ.name} disconnected`, val ? "Webhook subscription registered." : "Meridian will stop using this integration.", val ? "success" : "warn");
  };

  const test = async () => {
    setTesting(true);
    const res = await meridianApi.testWebhook(integ.id);
    setTesting(false);
    setLastTest(res);
    if (res.ok) onChange({ lastEvent: nowHHMMSS(), status: "healthy" });
    log(`POST ${integ.webhookUrl.replace(/^https?:\/\//, "")} → ${res.ok ? "200" : "502"} (${res.latency}ms)`, res.ok ? "api" : "warn");
    toast(res.ok ? "Webhook responded" : "Webhook failed", `${res.ok ? "200 OK" : "502 Bad Gateway"} · ${res.latency}ms`, res.ok ? "success" : "error");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(integ.webhookUrl);
      toast("Copied endpoint", integ.webhookUrl, "info");
    } catch {
      toast("Copy failed", "Clipboard unavailable in this context.", "error");
    }
  };

  return (
    <Card className={cx("flex flex-col transition-colors", integ.connected ? "hover:border-zinc-700" : "opacity-90")}>
      <div className="flex items-start gap-3 p-4">
        <span className={cx("grid size-10 shrink-0 place-items-center rounded-lg border", integ.connected ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300" : "border-white/[.07] bg-zinc-950 text-zinc-500")}>
          <integ.icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-100">{integ.name}</p>
          <p className="mt-0.5 text-xs text-zinc-500">{integ.description}</p>
        </div>
        <Toggle checked={integ.connected} onChange={toggle} label={`Connect ${integ.name}`} />
      </div>
      <div className="space-y-3 border-t border-white/[.07] p-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Key className="size-3" /> API key
          </label>
          <div className="mt-1 flex items-center gap-1 rounded-lg border border-white/[.07] bg-zinc-950 pr-1 focus-within:border-indigo-500/60">
            <input
              type={showKey ? "text" : "password"}
              value={integ.apiKey}
              onChange={(e) => onChange({ apiKey: e.target.value })}
              placeholder="Paste key…"
              className="h-8 min-w-0 flex-1 bg-transparent px-2.5 font-mono text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none"
            />
            <button onClick={() => setShowKey((s) => !s)} className="rounded p-1 text-zinc-500 hover:text-zinc-200" aria-label={showKey ? "Hide key" : "Show key"}>
              {showKey ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            </button>
          </div>
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Webhook className="size-3" /> Webhook endpoint
          </label>
          <div className="mt-1 flex items-center gap-1 rounded-lg border border-white/[.07] bg-zinc-950 pr-1 focus-within:border-indigo-500/60">
            <input value={integ.webhookUrl} onChange={(e) => onChange({ webhookUrl: e.target.value })} className="h-8 min-w-0 flex-1 bg-transparent px-2.5 font-mono text-xs text-zinc-300 focus:outline-none" />
            <button onClick={copy} className="rounded p-1 text-zinc-500 hover:text-zinc-200" aria-label="Copy endpoint">
              <Copy className="size-3.5" />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {integ.scopes.map((s) => (
            <span key={s} className="rounded bg-zinc-800/70 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-white/[.07] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Pill tone={statusStyle[status][0]} dot>
            {statusStyle[status][1]}
          </Pill>
          <span className="font-mono text-[10px] text-zinc-600">{lastTest ? `${lastTest.latency}ms` : `last: ${integ.lastEvent}`}</span>
        </div>
        <Button size="sm" variant="ghost" icon={Zap} loading={testing} disabled={!integ.connected} onClick={test}>
          Test
        </Button>
      </div>
    </Card>
  );
}

function IntegrationsModule() {
  const { toast, log } = useShell();
  const [integrations, setIntegrations] = useState<Integration[]>(MOCK_INTEGRATIONS);
  const [rules, setRules] = useState([
    { id: "r1", text: "Auto-archive newsletters & low-value notifications", on: true },
    { id: "r2", text: "Auto-approve payments under $500 matching a PO", on: true },
    { id: "r3", text: "Require approval for any travel over $800", on: true },
    { id: "r4", text: "Auto-reply to scheduling requests with Calendly link", on: false },
    { id: "r5", text: "Post daily digest to Slack #ops-meridian at 17:30", on: false },
  ]);

  const connected = integrations.filter((i) => i.connected).length;
  const update = (id: string, p: Partial<Integration>) => setIntegrations((is) => is.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const exportConfig = async () => {
    const cfg = integrations.map(({ id, connected: c, webhookUrl, scopes }) => ({ id, connected: c, webhookUrl, scopes }));
    try {
      await navigator.clipboard.writeText(JSON.stringify(cfg, null, 2));
      toast("Config copied", "integrations.json copied to clipboard (keys excluded).", "success");
    } catch {
      toast("Config ready", "Clipboard unavailable — see console.", "info");
      console.log(cfg);
    }
    log("Exported integration config (secrets redacted)", "info");
  };

  return (
    <div>
      <SectionTitle
        eyebrow="Developer"
        title="Automations & API Hooks"
        right={
          <div className="flex items-center gap-2">
            <Pill tone="emerald" dot>
              {connected}/{integrations.length} connected
            </Pill>
            <Button size="sm" icon={Copy} onClick={exportConfig}>
              Export config
            </Button>
          </div>
        }
      />
      <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {integrations.map((i) => (
          <IntegrationCard key={i.id} integ={i} onChange={(p) => update(i.id, p)} />
        ))}
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader icon={Rocket} title="Autonomy rules" subtitle="Guardrails Meridian follows when acting without you" />
          <div className="divide-y divide-white/[.05]">
            {rules.map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex-1 text-sm text-zinc-300">{r.text}</span>
                <Toggle
                  checked={r.on}
                  label={r.text}
                  onChange={(on) => {
                    setRules((rs) => rs.map((x) => (x.id === r.id ? { ...x, on } : x)));
                    log(`Rule ${on ? "enabled" : "disabled"}: ${r.text}`, "info");
                    toast(on ? "Rule enabled" : "Rule disabled", r.text, on ? "success" : "info");
                  }}
                />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={Terminal} title="Wiring guide" subtitle="Replace mocks with live endpoints" />
          <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-zinc-400">
            <span className="text-zinc-600">{"// 1. Swap MOCK_* constants for fetches"}</span>
            {"\n"}
            <span className="text-indigo-300">const</span> emails = <span className="text-indigo-300">await</span> fetch(<span className="text-emerald-300">&quot;/api/gmail/threads&quot;</span>).then(r =&gt; r.json());
            {"\n\n"}
            <span className="text-zinc-600">{"// 2. Replace meridianApi.* bodies"}</span>
            {"\n"}
            <span className="text-sky-300">executeApproval</span>: (id) =&gt; fetch(<span className="text-emerald-300">{"`/api/approvals/${id}/execute`"}</span>, {"{"} method: <span className="text-emerald-300">&quot;POST&quot;</span> {"}"}),
            {"\n\n"}
            <span className="text-zinc-600">{"// 3. Stream logs into the Live Activity drawer"}</span>
            {"\n"}
            <span className="text-indigo-300">new</span> EventSource(<span className="text-emerald-300">&quot;/api/meridian/stream&quot;</span>).onmessage = (e) =&gt; log(e.data);
          </pre>
        </Card>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6f. MERIDIAN ASSISTANT — floating chat helper
 *
 *  `buildAssistantReply` is the "brain". It reads live app state and returns
 *  text plus optional one-click actions. To wire a real model, replace its
 *  body with an LLM call (pass the same snapshot as context and map tool
 *  calls to the action list).
 * ========================================================================== */

interface ChatAction {
  label: string;
  icon?: LucideIcon;
  run: () => void | Promise<void>;
}
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  actions?: ChatAction[];
}

interface AssistantSnapshot {
  tab: TabId;
  approvals: Approval[];
  emails: Email[];
  events: CalendarEvent[];
  videos: Video[];
  hoursSaved: number;
}
interface AssistantTools {
  goTo: (t: TabId) => void;
  route: (prompt: string) => Promise<void>;
  approve: (id: string) => Promise<void>;
}

const TAB_HELP: Record<TabId, string> = {
  command: "You're on the Command Center. Scroll sideways through the cards, or press A, E or R to approve, edit or reject the one in focus.",
  inbox: "You're in the Inbox. Pick an email, then click a tone (Executive, Friendly, Direct, Follow-Up) to have me rewrite the reply.",
  bookings: "You're in Bookings. Type a request into the concierge, like \"Hotel in Melbourne for 2 nights\", and I'll find three options you can book in one click.",
  studio: "You're in the Video Studio. Select a project, pick a title, toggle the platforms and hit Schedule & Auto-Upload.",
  integrations: "You're in Automations. Paste an API key, flip the toggle to connect, then hit Test to ping its webhook.",
};

const ASSISTANT_SUGGESTIONS = ["What needs my approval?", "Summarise my inbox", "What's on today?", "Book dinner for 4 in Sydney CBD", "How does this page work?"];

function buildAssistantReply(input: string, s: AssistantSnapshot, t: AssistantTools): Omit<ChatMessage, "id" | "role"> {
  const q = input.toLowerCase();
  const pending = s.approvals.filter((a) => a.status === "pending");

  if (/^(hi|hey|hello|yo)\b/.test(q)) {
    return { text: `Hi Alex. You have ${pending.length} decisions waiting and ${s.emails.filter((e) => e.priority === "Urgent" && e.unread).length} urgent emails. What can I help with?` };
  }
  if (/help|how (does|do)|what can you|this page|where/.test(q)) {
    return {
      text: `${TAB_HELP[s.tab]}\n\nI can also:\n• tell you what's waiting on you\n• summarise your inbox or calendar\n• approve tasks for you\n• book travel and restaurants\n• draft emails`,
    };
  }
  if (/flight|qf11|los angeles|lax/.test(q)) {
    const f = pending.find((a) => a.kind === "travel");
    if (!f) return { text: "Your flight request has already been handled. Nothing is waiting on you there." };
    return {
      text: `**${f.title}**\n${f.summary}\n${f.due ? `Heads up: ${f.due.toLowerCase()}.` : ""}`,
      actions: [
        { label: "Approve & book", icon: Check, run: () => t.approve(f.id) },
        { label: "Show it", icon: ArrowUpRight, run: () => t.goTo("command") },
      ],
    };
  }
  if (/approv|pending|queue|decision|waiting|need.*me/.test(q)) {
    if (!pending.length) return { text: "Nothing needs your approval right now. You're all caught up." };
    const lines = pending.map((a, i) => `${i + 1}. ${a.title}${a.due ? ` (${a.due.toLowerCase()})` : ""}`).join("\n");
    const top = pending.find((a) => a.due) ?? pending[0];
    return {
      text: `**${pending.length} tasks** need your sign-off:\n${lines}\n\nI'd start with "${top.title}".`,
      actions: [
        { label: `Approve "${top.title.slice(0, 28)}${top.title.length > 28 ? "…" : ""}"`, icon: Check, run: () => t.approve(top.id) },
        { label: "Open queue", icon: ArrowUpRight, run: () => t.goTo("command") },
      ],
    };
  }
  if (/draft|write|reply to|email to|send .*email/.test(q)) {
    return {
      text: "I'll draft that and put it in your approval queue so you can check the wording before anything is sent.",
      actions: [{ label: "Draft it", icon: Pencil, run: () => t.route(input) }],
    };
  }
  if (/inbox|email|mail|unread|urgent/.test(q)) {
    const urgent = s.emails.filter((e) => e.priority === "Urgent" && e.unread);
    const reply = s.emails.filter((e) => e.priority === "Needs Reply" && !e.replied);
    const lines = [...urgent, ...reply].slice(0, 4).map((e) => `• **${e.from}**: ${e.aiSummary}`).join("\n");
    return {
      text: `${urgent.length} urgent, ${reply.length} waiting on a reply.\n${lines || "Nothing pressing."}`,
      actions: [{ label: "Open inbox", icon: Inbox, run: () => t.goTo("inbox") }],
    };
  }
  if (/book|dinner|restaurant|hotel|car|uber|transfer|melbourne|travel/.test(q)) {
    return {
      text: "On it. I'll search vendors that fit your travel policy and show you three options to compare.",
      actions: [{ label: "Find options", icon: Sparkles, run: () => t.route(input) }],
    };
  }
  if (/today|calendar|schedule|meeting|agenda|week/.test(q)) {
    const today = s.events.filter((e) => e.day === 2).sort((a, b) => a.start - b.start);
    return {
      text: `Today you have ${today.length} things:\n${today.map((e) => `• ${fmtHour(e.start)} ${e.title}${e.location ? `, ${e.location}` : ""}`).join("\n")}`,
      actions: [{ label: "Open calendar", icon: CalendarDays, run: () => t.goTo("bookings") }],
    };
  }
  if (/video|youtube|render|publish|upload|content/.test(q)) {
    const lines = s.videos.map((v) => `• ${v.title}: ${v.stage}${v.stage === "Generating/Editing" ? ` (${v.progress}%)` : ""}`).join("\n");
    return { text: `Here's your content pipeline:\n${lines}`, actions: [{ label: "Open Video Studio", icon: Clapperboard, run: () => t.goTo("studio") }] };
  }
  if (/saved|hours|time|productiv/.test(q)) {
    return { text: `I've saved you **${s.hoursSaved.toFixed(1)} hours** this week, mostly on email triage, scheduling and invoice matching. That's 18% more than last week.` };
  }
  if (/api|integration|webhook|connect|stripe|slack|gmail/.test(q)) {
    return { text: "Integrations live in Automations & API Hooks. Slack is the only one not connected yet. Add a webhook key there to turn it on.", actions: [{ label: "Open integrations", icon: Webhook, run: () => t.goTo("integrations") }] };
  }
  return {
    text: "I'm not sure about that one yet. Try asking what needs your approval, for a summary of your inbox or calendar, or to book something.",
  };
}

/** Renders **bold** segments; newlines are kept by whitespace-pre-line. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-zinc-50">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function MeridianAssistant({ tab, hoursSaved, drawerOpen, onRoute }: { tab: TabId; hoursSaved: number; drawerOpen: boolean; onRoute: (p: string) => Promise<void> }) {
  const { approvals, setApprovals, emails, events, videos, goTo, log, toast, notify, addHoursSaved } = useShell();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m0",
      role: "assistant",
      text: "Hi Alex, I'm Meridian. Your flight fare hold expires in 6 hours, and Sarah Jenkins needs the term sheet by Friday. Ask me anything, or tap a suggestion below.",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const streamRef = useRef<number | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);
  useEffect(() => () => void (streamRef.current && window.clearInterval(streamRef.current)), []);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const say = (text: string) => setMessages((m) => [...m, { id: uid("m"), role: "assistant", text }]);

  const tools: AssistantTools = {
    goTo: (t) => {
      goTo(t);
      if (window.innerWidth < 640) setOpen(false);
    },
    route: async (p) => {
      if (window.innerWidth < 640) setOpen(false);
      await onRoute(p);
    },
    approve: async (id) => {
      const a = approvals.find((x) => x.id === id);
      if (!a || a.status !== "pending") return say("That one has already been handled.");
      setApprovals((as) => as.map((x) => (x.id === id ? { ...x, status: "executing" } : x)));
      log(`Executing ${a.id} from assistant: ${a.title}`, "action");
      const res = await meridianApi.executeApproval(id);
      setApprovals((as) => as.map((x) => (x.id === id ? { ...x, status: "approved" } : x)));
      addHoursSaved(0.6);
      log(`${res.executionId} completed · ${a.title}`, "success");
      notify(`Executed: ${a.title}`, "command");
      toast("Approved & executed", a.title, "success");
      say(`Done. "${a.title}" is executed.`);
    },
  };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || typing) return;
    setInput("");
    setMessages((m) => [...m, { id: uid("m"), role: "user", text }]);
    setTyping(true);
    await sleep(800); // simulated model latency
    const reply = buildAssistantReply(text, { tab, approvals, emails, events, videos, hoursSaved }, tools);
    const id = uid("m");
    setTyping(false);
    setMessages((m) => [...m, { id, role: "assistant", text: "" }]);
    // Simulated token streaming
    let i = 0;
    if (streamRef.current) window.clearInterval(streamRef.current);
    streamRef.current = window.setInterval(() => {
      i += 3;
      const done = i >= reply.text.length;
      setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: reply.text.slice(0, i), actions: done ? reply.actions : undefined } : x)));
      if (done && streamRef.current) {
        window.clearInterval(streamRef.current);
        streamRef.current = null;
      }
    }, 14);
  };

  const reset = () => {
    setMessages([{ id: uid("m"), role: "assistant", text: "Fresh start. What do you need?" }]);
  };

  const pendingCount = approvals.filter((a) => a.status === "pending").length;

  return (
    <>
      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Meridian assistant"
          className={cx(
            "mrd-pop fixed inset-x-3 bottom-3 z-[66] flex h-[min(600px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-white/[.08] bg-[#111113]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl sm:inset-x-auto sm:right-5 sm:bottom-24 sm:h-[min(600px,calc(100dvh-8rem))] sm:w-[380px]",
            drawerOpen && "xl:right-[360px]",
          )}
        >
          <div className="flex items-center gap-3 border-b border-white/[.06] px-4 py-3">
            <MeridianLogo />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-50">Meridian Assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-400" /> Online · sees your whole workspace
              </p>
            </div>
            <button onClick={reset} className="grid size-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/[.06] hover:text-zinc-100" aria-label="Start a new chat" title="New chat">
              <RotateCcw className="size-4" />
            </button>
            <button onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/[.06] hover:text-zinc-100" aria-label="Minimise assistant">
              <Minus className="size-4" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="mrd-in flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-indigo-500 px-3.5 py-2 text-sm leading-relaxed whitespace-pre-line text-white">{m.text}</p>
                </div>
              ) : (
                <div key={m.id} className="mrd-in flex gap-2.5">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-indigo-500/15 text-indigo-300">
                    <Sparkles className="size-3" />
                  </span>
                  <div className="min-w-0 max-w-[88%]">
                    <div className="rounded-2xl rounded-tl-md bg-white/[.05] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line text-zinc-300">
                      <RichText text={m.text} />
                    </div>
                    {m.actions && (
                      <div className="mrd-in mt-2 flex flex-wrap gap-1.5">
                        {m.actions.map((a) => (
                          <button
                            key={a.label}
                            onClick={() => a.run()}
                            className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-200 transition-colors hover:bg-indigo-500/20"
                          >
                            {a.icon && <a.icon className="size-3.5" />}
                            {a.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {typing && (
              <div className="mrd-in flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded-full bg-indigo-500/15 text-indigo-300">
                  <Sparkles className="size-3" />
                </span>
                <span className="flex gap-1 rounded-2xl bg-white/[.05] px-3.5 py-3">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </span>
              </div>
            )}
          </div>

          {messages.length < 3 && (
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2">
              {ASSISTANT_SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="shrink-0 rounded-full border border-white/[.08] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-white/[.16] hover:text-zinc-50">
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="border-t border-white/[.06] p-3"
          >
            <div className="flex items-end gap-2 rounded-xl border border-white/[.08] bg-[#0d0d10] p-1.5 pl-3 focus-within:border-indigo-500/50">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder="Ask Meridian…"
                aria-label="Message Meridian"
                className="max-h-28 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-base text-zinc-100 placeholder:text-zinc-500 focus:outline-none sm:text-sm"
              />
              <button type="submit" disabled={!input.trim() || typing} aria-label="Send message" className="grid size-9 shrink-0 place-items-center rounded-lg bg-indigo-500 text-white transition-colors hover:bg-indigo-400 disabled:bg-white/[.06] disabled:text-zinc-500">
                <ArrowUp className="size-4" />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] text-zinc-500">Meridian asks before it sends, pays or books anything.</p>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => {
          setOpen((o) => !o);
          setUnread(false);
        }}
        aria-label={open ? "Close Meridian assistant" : "Open Meridian assistant"}
        aria-expanded={open}
        className={cx(
          "fixed right-5 bottom-5 z-[66] grid size-14 place-items-center rounded-full bg-indigo-500 text-white shadow-[0_12px_32px_-8px_rgba(99,102,241,.8),inset_0_1px_0_rgba(255,255,255,.25)] transition-all duration-200 hover:scale-105 hover:bg-indigo-400 active:scale-95",
          drawerOpen && "xl:right-[360px]",
          open && "max-sm:hidden",
        )}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open && unread && (
          <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-[#09090b] bg-rose-500 px-1 text-[10px] font-bold">
            {Math.min(pendingCount, 9) || 1}
          </span>
        )}
      </button>
    </>
  );
}

/* ============================================================================
 * 7. ROOT COMPONENT
 * ========================================================================== */

export default function MeridianOS() {
  const [tab, setTab] = useState<TabId>("command");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [paused, setPaused] = useState(false);

  const [approvals, setApprovals] = useState<Approval[]>(MOCK_APPROVALS);
  const [emails, setEmails] = useState<Email[]>(MOCK_EMAILS);
  const [events, setEvents] = useState<CalendarEvent[]>(MOCK_BOOKINGS);
  const [videos, setVideos] = useState<Video[]>(MOCK_VIDEOS);
  const [logs, setLogs] = useState<LogEntry[]>(MOCK_ACTIVITY);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hoursSaved, setHoursSaved] = useState(31.4);
  const [tasksExecuted, setTasksExecuted] = useState(247);
  const [conciergeQuery, setConciergeQuery] = useState<{ text: string; nonce: number } | null>(null);

  // Close the drawer by default on smaller screens (runs once on mount)
  useEffect(() => {
    if (window.innerWidth < 1280) {
      const t = window.setTimeout(() => setDrawerOpen(false), 0);
      return () => window.clearTimeout(t);
    }
  }, []);

  /* --- shell actions --- */
  const dismissToast = useCallback((id: string) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (title: string, description?: string, tone: ToastTone = "success") => {
      const id = uid("t");
      setToasts((ts) => [...ts.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );
  const log = useCallback((text: string, level: LogEntry["level"] = "info") => {
    setLogs((ls) => [...ls.slice(-120), { id: uid("lg"), time: nowHHMM(), level, text }]);
    if (level === "action" || level === "success") setTasksExecuted((n) => n + 1);
  }, []);
  const notify = useCallback((title: string, t: TabId) => setNotifications((ns) => [{ id: uid("nt"), title, time: nowHHMM(), tab: t, read: false }, ...ns].slice(0, 12)), []);
  const addHoursSaved = useCallback((h: number) => setHoursSaved((x) => Math.round((x + h) * 10) / 10), []);
  const goTo = useCallback((t: TabId) => {
    setTab(t);
    setSidebarOpen(false);
  }, []);

  // Ambient background "thoughts"
  useEffect(() => {
    if (paused) return;
    let i = 0;
    const t = window.setInterval(() => {
      const th = AMBIENT_THOUGHTS[i++ % AMBIENT_THOUGHTS.length];
      setLogs((ls) => [...ls.slice(-120), { ...th, id: uid("lg"), time: nowHHMM() }]);
    }, 6500);
    return () => window.clearInterval(t);
  }, [paused]);

  // Number keys 1–5 switch tabs (when not typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= NAV.length) setTab(NAV[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Global command-bar intent router. Replace with an LLM tool-call later. */
  const routePrompt = useCallback(
    async (prompt: string) => {
      const p = prompt.toLowerCase();
      log(`User prompt: "${prompt}"`, "info");
      toast("Meridian is on it", "Parsing intent…", "ai");

      if (/flight|fly|hotel|dinner|restaurant|book|travel|car|uber|transfer/.test(p)) {
        await sleep(500);
        goTo("bookings");
        setConciergeQuery({ text: prompt, nonce: Date.now() });
        return;
      }
      if (/email|reply|draft|inbox|send|follow[- ]?up/.test(p)) {
        await sleep(900);
        const target = /acme/.test(p) ? "Acme Corp" : /sarah|lumen/.test(p) ? "Sarah Jenkins" : "recipient";
        const a: Approval = {
          id: uid("apv"),
          kind: "email",
          title: `Send email: ${prompt.replace(/^(please\s+)?(draft|write|send)\s+(an?\s+)?/i, "")}`,
          summary: `Drafted from your prompt. Addressed to ${target}, executive tone.`,
          draft: (DRAFTS_BY_TONE[/acme/.test(p) ? "em_02" : "default"] as Record<Tone, string>)["Follow-Up"],
          meta: `To: ${target} · drafted ${nowHHMM()}`,
          tiles: [
            { label: "Recipient", value: target, sub: "From your prompt" },
            { label: "Tone", value: "Follow-up", sub: "Editable before sending" },
          ],
          why: "You asked for this just now. Review the wording, then approve to send it from your Gmail.",
          confidence: 86,
          risk: "low",
          createdAt: nowHHMM(),
          status: "pending",
        };
        setApprovals((as) => [a, ...as]);
        log(`Drafted email → added to approval queue (${a.id})`, "action");
        goTo("command");
        toast("Draft ready for approval", a.title, "success");
        return;
      }
      if (/video|youtube|tiktok|upload|publish|linkedin|script|queue/.test(p)) {
        await sleep(700);
        goTo("studio");
        log("Opened Video Studio for publish workflow", "action");
        toast("Video Studio ready", "Pick a project and destinations to schedule.", "ai");
        return;
      }
      if (/api|integration|webhook|key|stripe|slack|connect/.test(p)) {
        await sleep(400);
        goTo("integrations");
        toast("Opened integrations", "Configure keys and webhooks here.", "ai");
        return;
      }
      if (/approv|queue|pending/.test(p)) {
        goTo("command");
        return;
      }
      const answer = await meridianApi.ask(prompt);
      log(answer, "action");
      toast("Meridian", answer, "ai");
    },
    [goTo, log, toast],
  );

  const pendingCount = approvals.filter((a) => a.status === "pending" || a.status === "executing").length;
  const unreadUrgent = emails.filter((e) => e.priority === "Urgent" && e.unread).length;

  const ctx: ShellCtx = {
    toast,
    log,
    notify,
    addHoursSaved,
    approvals,
    setApprovals,
    emails,
    setEmails,
    events,
    setEvents,
    videos,
    setVideos,
    tasksExecuted,
    goTo,
    conciergeQuery,
  };

  return (
    <Shell.Provider value={ctx}>
      {/* Local keyframes — keeps the component self-contained */}
      <style>{`
        @keyframes mrd-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
        @keyframes mrd-pop { from { opacity: 0; transform: translateY(-4px) scale(.98) } to { opacity: 1; transform: none } }
        @keyframes mrd-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes mrd-toast { from { opacity: 0; transform: translateY(8px) scale(.97) } to { opacity: 1; transform: none } }
        @keyframes mrd-scan { 0% { transform: translateX(-100%) } 100% { transform: translateX(100%) } }
        .mrd-in { animation: mrd-in .28s ease-out both }
        .mrd-pop { animation: mrd-pop .16s ease-out both }
        .mrd-fade { animation: mrd-fade .2s ease-out both }
        .mrd-toast { animation: mrd-toast .25s cubic-bezier(.2,.9,.3,1.2) both }
        .mrd-scan { animation: mrd-scan 1.1s linear infinite }
        .mrd-root .font-mono { font-family: var(--font-geist-mono), "Geist Mono", ui-monospace, monospace }
        .mrd-track { scrollbar-width: none } .mrd-track::-webkit-scrollbar { display: none }
        @media (prefers-reduced-motion: reduce) { .mrd-root *, .mrd-root *::before { animation: none !important; transition: none !important; scroll-behavior: auto !important } }
        .mrd-scroll::-webkit-scrollbar, .mrd-root ::-webkit-scrollbar { width: 8px; height: 8px }
        .mrd-root ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 8px }
        .mrd-root ::-webkit-scrollbar-track { background: transparent }
      `}</style>

      <div style={{ fontFamily: "var(--font-geist), Geist, system-ui, sans-serif" }} className="mrd-root flex h-dvh w-full overflow-hidden bg-[#09090b] text-zinc-200 antialiased selection:bg-indigo-500/30">
        {/* ambient glow */}
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_50%_-10%,rgba(99,102,241,.12),transparent)]" />

        <Sidebar tab={tab} onSelect={goTo} hoursSaved={hoursSaved} pending={pendingCount} unreadUrgent={unreadUrgent} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="relative flex min-w-0 flex-1 flex-col">
          <CommandBar onRoute={routePrompt} onMenu={() => setSidebarOpen(true)} drawerOpen={drawerOpen} onToggleDrawer={() => setDrawerOpen((o) => !o)} notifications={notifications} setNotifications={setNotifications} />
          <main className="flex-1 overflow-y-auto">
            <div key={tab} className="mrd-in @container mx-auto max-w-[1400px] p-4 sm:p-6">
              {tab === "command" && <CommandCenter />}
              {tab === "inbox" && <InboxModule />}
              {tab === "bookings" && <BookingsModule />}
              {tab === "studio" && <VideoStudio />}
              {tab === "integrations" && <IntegrationsModule />}
            </div>
          </main>
        </div>

        <LiveActivityDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} logs={logs} paused={paused} setPaused={setPaused} />
      </div>

      <MeridianAssistant tab={tab} hoursSaved={hoursSaved} drawerOpen={drawerOpen} onRoute={routePrompt} />
      <ToastStack toasts={toasts} dismiss={dismissToast} />
    </Shell.Provider>
  );
}
