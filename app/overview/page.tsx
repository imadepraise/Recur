"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check,
  ChevronDown, CircleHelp, CreditCard, LayoutDashboard, Menu, Plus,
  Search, Settings, ShieldCheck, Sparkles, Wallet, X, MoreHorizontal, AlertTriangle, BellRing, Sun, Moon, UserRound,
  Pencil, Trash2, ExternalLink, Clock3, AppWindow, Download, Pause, Play, CalendarClock, ChevronLeft, ChevronRight, TrendingUp, PieChart, Send, Bot
} from "lucide-react";

type AvatarConfig = { presentation: "female" | "male"; skin: string; hair: string; hairColor: string; outfit: string; accessory: "none" | "glasses" | "earrings" };
const defaultAvatar: AvatarConfig = { presentation: "female", skin: "#9B6048", hair: "coils", hairColor: "#211923", outfit: "#A879C9", accessory: "none" };
const skinTones = ["#F5D7C2", "#E8B99A", "#C98D6B", "#9B6048", "#70432F", "#482B22"];
const hairStyles = ["short", "fade", "bob", "long", "coils", "braids", "locs", "bun"] as const;
const hairColors = ["#211923", "#3D2922", "#70452E", "#B8793E", "#D6B56C", "#6B4B8A", "#B65B78", "#D8D8E2"];
const outfitColors = ["#A879C9", "#536DAA", "#347B70", "#C47B83", "#D19A52", "#343344"];

type Subscription = {
  id: string; name: string; category: string; amount: number; currency: string;
  cycle: "Monthly" | "Yearly" | "Weekly"; nextDate: string; status: "Active" | "Paused";
  serviceId?: string; payment: string;
};

const starter: Subscription[] = [
  { id: "1", name: "Netflix", category: "Entertainment", amount: 4500, currency: "NGN", cycle: "Monthly", nextDate: "2026-12-18", status: "Active", serviceId: "netflix", payment: "Debit card" },
  { id: "2", name: "Spotify", category: "Music", amount: 1600, currency: "NGN", cycle: "Monthly", nextDate: "2026-12-20", status: "Active", serviceId: "spotify", payment: "Debit card" },
  { id: "3", name: "Canva Pro", category: "Productivity", amount: 7500, currency: "NGN", cycle: "Monthly", nextDate: "2026-12-23", status: "Active", serviceId: "canva-pro", payment: "Web payment" },
  { id: "4", name: "iCloud+", category: "Cloud storage", amount: 900, currency: "NGN", cycle: "Monthly", nextDate: "2026-12-27", status: "Active", serviceId: "icloud-plus", payment: "Apple" },
  { id: "5", name: "Notion", category: "Productivity", amount: 96000, currency: "NGN", cycle: "Yearly", nextDate: "2027-02-04", status: "Paused", serviceId: "notion", payment: "Web payment" },
];


type ServiceOption = {
  id: string;
  name: string;
  category: string;
  iconSlug?: string;
  iconDomain?: string;
  iconColor?: string;
  tileColor: string;
  aliases: string[];
};

// Brand marks are loaded as small SVGs from Simple Icons. Services without a
// Simple Icons entry use their official website favicon instead.
const serviceCatalog: ServiceOption[] = [
  { id: "netflix", name: "Netflix", category: "Entertainment", iconSlug: "netflix", iconColor: "E50914", tileColor: "#240D12", aliases: ["netflix premium"] },
  { id: "spotify", name: "Spotify", category: "Music", iconSlug: "spotify", iconColor: "1DB954", tileColor: "#10251A", aliases: ["spotify premium"] },
  { id: "youtube-premium", name: "YouTube Premium", category: "Entertainment", iconSlug: "youtube", iconColor: "FF0033", tileColor: "#2A1118", aliases: ["youtube", "yt premium"] },
  { id: "youtube-music", name: "YouTube Music", category: "Music", iconSlug: "youtubemusic", iconColor: "FF0033", tileColor: "#2A1118", aliases: ["yt music"] },
  { id: "apple-music", name: "Apple Music", category: "Music", iconSlug: "applemusic", iconColor: "FC3C44", tileColor: "#2B1119", aliases: [] },
  { id: "apple-tv", name: "Apple TV+", category: "Entertainment", iconSlug: "appletv", iconColor: "FFFFFF", tileColor: "#20202A", aliases: ["apple tv"] },
  { id: "icloud-plus", name: "iCloud+", category: "Cloud storage", iconSlug: "icloud", iconColor: "3693F3", tileColor: "#10213A", aliases: ["icloud", "icloud storage"] },
  { id: "google-one", name: "Google One", category: "Cloud storage", iconDomain: "one.google.com", tileColor: "#20243A", aliases: ["google one storage"] },
  { id: "canva-pro", name: "Canva Pro", category: "Productivity", iconDomain: "canva.com", tileColor: "#142C3B", aliases: ["canva"] },
  { id: "chatgpt-plus", name: "ChatGPT Plus", category: "Productivity", iconDomain: "chatgpt.com", tileColor: "#102B28", aliases: ["chatgpt", "openai"] },
  { id: "claude-pro", name: "Claude Pro", category: "Productivity", iconSlug: "claude", iconColor: "D97757", tileColor: "#2A1B17", aliases: ["claude"] },
  { id: "microsoft-365", name: "Microsoft 365", category: "Productivity", iconDomain: "microsoft.com", tileColor: "#14283B", aliases: ["office 365", "ms 365"] },
  { id: "adobe-cc", name: "Adobe Creative Cloud", category: "Productivity", iconDomain: "adobe.com", tileColor: "#351416", aliases: ["adobe", "creative cloud"] },
  { id: "notion", name: "Notion", category: "Productivity", iconSlug: "notion", iconColor: "111111", tileColor: "#FFFFFF", aliases: ["notion plus"] },
  { id: "dropbox", name: "Dropbox", category: "Cloud storage", iconSlug: "dropbox", iconColor: "0061FF", tileColor: "#10203B", aliases: ["dropbox plus"] },
  { id: "grammarly", name: "Grammarly", category: "Productivity", iconSlug: "grammarly", iconColor: "15C39A", tileColor: "#102B26", aliases: ["grammarly premium"] },
  { id: "duolingo", name: "Duolingo", category: "Education", iconSlug: "duolingo", iconColor: "58CC02", tileColor: "#1B3011", aliases: ["duolingo super", "duolingo max"] },
  { id: "zoom-pro", name: "Zoom Pro", category: "Productivity", iconSlug: "zoom", iconColor: "2D8CFF", tileColor: "#10233B", aliases: ["zoom"] },
  { id: "figma", name: "Figma", category: "Productivity", iconSlug: "figma", iconColor: "F24E1E", tileColor: "#2D1714", aliases: ["figma pro"] },
  { id: "github-copilot", name: "GitHub Copilot", category: "Productivity", iconSlug: "githubcopilot", iconColor: "FFFFFF", tileColor: "#292631", aliases: ["copilot"] },
  { id: "crunchyroll", name: "Crunchyroll", category: "Entertainment", iconSlug: "crunchyroll", iconColor: "F47521", tileColor: "#2D1D12", aliases: ["crunchyroll premium"] },
  { id: "showmax", name: "Showmax", category: "Entertainment", iconDomain: "showmax.com", tileColor: "#20152D", aliases: ["showmax mobile"] },
  { id: "dstv-stream", name: "DStv Stream", category: "Entertainment", iconDomain: "dstv.com", tileColor: "#10243C", aliases: ["dstv now", "dstv"] },
  { id: "prime-video", name: "Prime Video", category: "Entertainment", iconDomain: "primevideo.com", tileColor: "#10243B", aliases: ["amazon prime video", "prime"] },
  { id: "disney-plus", name: "Disney+", category: "Entertainment", iconDomain: "disneyplus.com", tileColor: "#111B3A", aliases: ["disney plus"] },
  { id: "snapchat-plus", name: "Snapchat+", category: "Lifestyle", iconSlug: "snapchat", iconColor: "FFFC00", tileColor: "#30300E", aliases: ["snapchat plus", "snap"] },
  { id: "playstation-plus", name: "PlayStation Plus", category: "Gaming", iconSlug: "playstation", iconColor: "0070D1", tileColor: "#10223A", aliases: ["ps plus", "psn"] },
  { id: "max", name: "Max", category: "Entertainment", iconSlug: "max", iconColor: "FFFFFF", tileColor: "#1C183A", aliases: ["hbo max"] },
  { id: "deezer", name: "Deezer", category: "Music", iconSlug: "deezer", iconColor: "A238FF", tileColor: "#251638", aliases: ["deezer premium"] },
  { id: "tidal", name: "Tidal", category: "Music", iconSlug: "tidal", iconColor: "FFFFFF", tileColor: "#20202A", aliases: ["tidal hi-fi"] },
];

const normalizeServiceName = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function findService(name: string, serviceId?: string) {
  if (serviceId) {
    const byId = serviceCatalog.find(service => service.id === serviceId);
    if (byId) return byId;
  }
  const normalized = normalizeServiceName(name);
  if (!normalized) return undefined;
  return serviceCatalog.find(service => [service.name, ...service.aliases].some(alias => normalizeServiceName(alias) === normalized));
}

function serviceIconUrl(service: ServiceOption) {
  if (service.iconSlug) return `https://cdn.simpleicons.org/${service.iconSlug}/${service.iconColor || "FFFFFF"}`;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(service.iconDomain || "")}&sz=128`;
}

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);

const emptyForm = {
  name: "", category: "Entertainment", amount: "", currency: "NGN",
  cycle: "Monthly" as Subscription["cycle"], nextDate: "", payment: "Debit card"
};

export default function Home() {
  const router = useRouter();
  const [items, setItems] = useState<Subscription[]>(starter);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [avatar, setAvatar] = useState<AvatarConfig>(defaultAvatar);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => monthKey(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderLead, setReminderLead] = useState(3);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState<{role:"user"|"assistant";content:string}[]>([
    { role: "assistant", content: "Hi! I'm Recur Assistant. I can help you understand your subscriptions, upcoming renewals and spending. What would you like to know?" }
  ]);

  useEffect(() => {
    const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
    if (configured) { createClient().auth.getUser().then(({ data }) => { if (!data.user) router.replace("/login"); }); }
  }, [router]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("recur-theme");
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      const savedAvatar = localStorage.getItem("recur-avatar-config");
      if (savedAvatar) setAvatar({ ...defaultAvatar, ...JSON.parse(savedAvatar) });
    } catch {}
    try {
      const saved = localStorage.getItem("recur-subscriptions");
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    try {
      const prefs = localStorage.getItem("recur-notification-preferences");
      if (prefs) {
        const parsed = JSON.parse(prefs);
        setRemindersEnabled(Boolean(parsed.enabled));
        setReminderLead([1, 3, 7].includes(parsed.lead) ? parsed.lead : 3);
      }
    } catch {}
    if ("Notification" in window) setNotificationPermission(Notification.permission);
    else setNotificationPermission("unsupported");
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (ready) localStorage.setItem("recur-theme", theme);
  }, [theme, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem("recur-avatar-config", JSON.stringify(avatar));
  }, [avatar, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem("recur-subscriptions", JSON.stringify(items));
  }, [items, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem("recur-notification-preferences", JSON.stringify({ enabled: remindersEnabled, lead: reminderLead }));
  }, [remindersEnabled, reminderLead, ready]);

  const active = items.filter(x => x.status === "Active");
  const monthlyTotal = active.filter(x => x.currency === "NGN").reduce((sum, x) => sum + (x.cycle === "Yearly" ? x.amount / 12 : x.cycle === "Weekly" ? x.amount * 4.33 : x.amount), 0);
  const annualTotal = monthlyTotal * 12;
  const upcoming = [...active].sort((a,b) => a.nextDate.localeCompare(b.nextDate)).slice(0, 4);
  const calendarEntries = useMemo(() => buildMonthEntries(active, calendarMonth), [items, calendarMonth]);
  const selectedPayments = calendarEntries.filter(entry => entry.date === selectedDate);
  const trendMonths = useMemo(() => buildTrend(active), [items]);
  const categoryTotals = useMemo(() => buildCategoryTotals(active), [items]);
  const duplicateGroups = useMemo(() => findDuplicateGroups(items), [items]);
  const reminderCandidates = useMemo(() => active.filter(item => {
    const days = daysUntil(item.nextDate);
    return days >= 0 && days <= reminderLead;
  }), [active, reminderLead]);
  const filtered = useMemo(() => items.filter(x =>
    (filter === "All" || x.status === filter) &&
    `${x.name} ${x.category}`.toLowerCase().includes(query.toLowerCase())
  ), [items, filter, query]);
  const matchingServices = useMemo(() => {
    const term = normalizeServiceName(form.name);
    if (!term) return [];
    return serviceCatalog.filter(service => [service.name, ...service.aliases].some(alias => normalizeServiceName(alias).includes(term) || term.includes(normalizeServiceName(alias))));
  }, [form.name]);
  const suggestedServices = matchingServices.length
    ? matchingServices.slice(0, 8)
    : serviceCatalog.slice(0, form.name.trim() ? 6 : 8);

  async function enableReminders() {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      setNotice("This browser does not support desktop notifications");
      window.setTimeout(() => setNotice(""), 3000);
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === "granted") {
      setRemindersEnabled(true);
      setNotice("Renewal reminders enabled on this device");
    } else {
      setRemindersEnabled(false);
      setNotice(permission === "denied" ? "Notifications are blocked in browser settings" : "Notification permission was not granted");
    }
    window.setTimeout(() => setNotice(""), 3000);
  }

  useEffect(() => {
    if (!ready || !remindersEnabled || notificationPermission !== "granted") return;
    const due = active.filter(item => {
      const days = daysUntil(item.nextDate);
      return days >= 0 && days <= reminderLead;
    });
    due.forEach(item => {
      const key = `recur-notified-${item.id}-${item.nextDate}-${dateKey(new Date())}`;
      if (localStorage.getItem(key)) return;
      const days = daysUntil(item.nextDate);
      const timing = days === 0 ? "is due today" : days === 1 ? "is due tomorrow" : `is due in ${days} days`;
      new Notification(`${item.name} renewal reminder`, { body: `${money(item.amount, item.currency)} ${timing}.` });
      localStorage.setItem(key, "1");
    });
  }, [ready, remindersEnabled, reminderLead, notificationPermission, items]);

  function selectService(service: ServiceOption) {
    setForm(current => ({ ...current, name: service.name, category: service.category }));
    setSuggestionsOpen(false);
  }

  function openAdd() {
    setEditing(null); setForm(emptyForm); setSuggestionsOpen(true); setModal(true);
  }
  function openEdit(item: Subscription) {
    setEditing(item.id);
    setForm({ name: item.name, category: item.category, amount: String(item.amount), currency: item.currency, cycle: item.cycle, nextDate: item.nextDate, payment: item.payment });
    setSuggestionsOpen(false);
    setModal(true);
  }
  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.amount || Number(form.amount) <= 0 || !form.nextDate) return;
    const service = findService(form.name);
    const category = service?.category ?? form.category;
    if (editing) {
      setItems(prev => prev.map(x => x.id === editing ? { ...x, ...form, category, serviceId: service?.id, amount: Number(form.amount) } : x));
      setNotice("Subscription updated");
    } else {
      setItems(prev => [{ id: crypto.randomUUID(), ...form, category, serviceId: service?.id, amount: Number(form.amount), status: "Active" }, ...prev]);
      setNotice("Subscription added");
    }
    setModal(false);
    window.setTimeout(() => setNotice(""), 2600);
  }
  function remove(id: string) {
    if (window.confirm("Delete this subscription from Recur?")) {
      setItems(prev => prev.filter(x => x.id !== id));
      setNotice("Subscription deleted");
      window.setTimeout(() => setNotice(""), 2600);
    }
  }
  function toggleStatus(id: string) {
    setItems(prev => prev.map(x => x.id === id ? { ...x, status: x.status === "Active" ? "Paused" : "Active" } : x));
    setNotice("Subscription status updated");
    window.setTimeout(() => setNotice(""), 2600);
  }

  async function askAssistant(e: React.FormEvent) {
    e.preventDefault();
    const question = assistantInput.trim();
    if (!question || assistantBusy) return;
    const nextMessages = [...assistantMessages, { role: "user" as const, content: question }];
    setAssistantMessages(nextMessages);
    setAssistantInput("");
    setAssistantBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-12), subscriptions: items.map(({name,category,amount,currency,cycle,nextDate,status})=>({name,category,amount,currency,cycle,nextDate,status})) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Assistant is unavailable right now.");
      setAssistantMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setAssistantMessages(prev => [...prev, { role: "assistant", content: error instanceof Error ? error.message : "I couldn't reach the assistant. Please try again." }]);
    } finally { setAssistantBusy(false); }
  }

  function exportSubscriptions() {
    const headers = ["Service", "Category", "Amount", "Currency", "Billing cycle", "Next payment", "Status", "Payment method"];
    const rows = items.map(item => [item.name, item.category, item.amount, item.currency, item.cycle, item.nextDate, item.status, item.payment]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "recur-subscriptions.csv"; link.click();
    URL.revokeObjectURL(url);
    setNotice("Your subscription list was exported");
    window.setTimeout(() => setNotice(""), 2600);
  }

  return (
    <main className="min-h-screen bg-[#0B0B12] md:flex">
      <aside className={`${menuOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-40 flex h-dvh w-[260px] flex-col overflow-y-auto overscroll-contain border-r border-[#302A43] bg-[#171525] px-5 py-6 transition-transform md:sticky md:top-0 md:translate-x-0`}>
        <div className="mb-12 flex items-center justify-between px-2">
          <a href="/overview" className="text-[27px] font-black tracking-[-1.8px]">recur<span className="text-[#C4B5FD]">.</span></a>
          <button className="md:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={20}/></button>
        </div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.6px] text-[#827B98]">Workspace</p>
        <nav className="space-y-1">
          <a className="flex items-center gap-3 rounded-xl bg-[#28213D] px-3 py-3 text-sm font-semibold text-[#C4B5FD]" href="#"><LayoutDashboard size={18}/> Overview</a>
          <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A6A0B8] hover:bg-[#211D30]" href="/subscriptions"><CreditCard size={18}/> Subscriptions <span className="ml-auto rounded-md bg-[#29253A] px-2 py-0.5 text-xs">{items.length}</span></a>
          <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A6A0B8] hover:bg-[#211D30]" href="/calendar"><CalendarDays size={18}/> Payment calendar</a>
          <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A6A0B8] hover:bg-[#211D30]" href="/insights"><Activity size={18}/> Spending insights</a>
        </nav>
        <div className="mt-10">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.6px] text-[#827B98]">Preferences</p>
          <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A6A0B8] hover:bg-[#211D30]" href="/settings"><Settings size={18}/> Settings</a>
          <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A6A0B8] hover:bg-[#211D30]" href="mailto:hello@recur.app"><CircleHelp size={18}/> Help & support</a>
        </div>
        <div className="mt-auto rounded-2xl bg-[#211B32] p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#171525] text-[#C4B5FD]"><Sparkles size={18}/></div>
          <p className="text-sm font-bold">Stay in control.</p>
          <p className="mt-1 text-xs leading-5 text-[#A6A0B8]">Know what you pay for, before it renews.</p>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-[#302A43] pt-5">
          <ProfileAvatar avatar={avatar} size="h-10 w-10" />
          <div><p className="text-sm font-semibold">Your workspace</p><p className="text-xs text-[#A6A0B8]">Personal account</p></div>
          <MoreHorizontal className="ml-auto text-[#A6A0B8]" size={18}/>
        </div>
      </aside>

      {menuOpen && <button className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setMenuOpen(false)} aria-label="Close navigation overlay"/>}

      <section className="min-h-screen min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#302A43] bg-[#171525]/90 px-5 backdrop-blur md:px-10">
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
            <div><p className="text-xs text-[#A6A0B8]">{new Date().toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p><h1 className="font-display text-xl font-bold tracking-tight">Overview</h1></div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setTheme(value => value === "dark" ? "light" : "dark")} className="flex items-center gap-2 rounded-xl border border-[#302A43] px-3 py-2.5 text-xs font-semibold text-[#A6A0B8] hover:border-[#625477]" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}<span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span></button>
            <button onClick={() => { window.location.href = "/notifications"; }} className="relative rounded-xl border border-[#302A43] p-2.5 text-[#A6A0B8] hover:border-[#625477] hover:text-white" aria-label="Open notifications"><Bell size={18}/>{reminderCandidates.length > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8B5CF6] px-1 text-[9px] font-bold text-white">{reminderCandidates.length}</span>}</button>
            <button onClick={openAdd} className="flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6253E8]"><Plus size={17}/> <span className="hidden sm:inline">Add subscription</span><span className="sm:hidden">Add</span></button>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] px-5 py-7 md:px-10 md:py-9">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-[.16em] text-[#A99BCB]">Your money, at a glance</p><h2 className="font-display text-[30px] font-bold tracking-[-1.4px] md:text-[38px]">{greeting()}<span className="text-[#C4B5FD]">.</span></h2></div>
            <p className="text-xs text-[#A6A0B8]">A clearer picture of your recurring payments.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat title="Monthly spending (NGN)" value={money(monthlyTotal, "NGN")} note="NGN subscriptions only; no FX conversion" icon={<Wallet size={18}/>} trend={<ArrowUpRight size={15}/>} />
            <Stat title="Yearly projection (NGN)" value={money(annualTotal, "NGN")} note="NGN subscriptions only; no FX conversion" icon={<Activity size={18}/>} />
            <Stat title="Active subscriptions" value={String(active.length).padStart(2,"0")} note={`${items.length - active.length} paused`} icon={<CreditCard size={18}/>} />
            <Stat title="Next payment" value={upcoming[0] ? money(upcoming[0].amount, upcoming[0].currency) : "—"} note={upcoming[0] ? `${upcoming[0].name} · ${dateLabel(upcoming[0].nextDate)}` : "Nothing scheduled"} icon={<CalendarDays size={18}/>} />
          </div>

          <section id="calendar" className="panel-card mt-6 rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft md:p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div><div className="flex items-center gap-2"><span className="rounded-lg bg-[#8B5CF6]/15 p-2 text-[#C4B5FD]"><CalendarDays size={17}/></span><h3 className="font-display text-lg font-bold">Billing calendar</h3></div><p className="mt-2 text-xs text-[#A6A0B8]">See scheduled renewals by date. Select a day to view its payments.</p></div>
              <div className="flex items-center gap-2 self-start rounded-xl border border-[#302A43] bg-[#100F19] p-1">
                <button type="button" onClick={() => { const d = monthDate(calendarMonth); const next = new Date(d.getFullYear(), d.getMonth()-1, 1, 12); setCalendarMonth(monthKey(next)); setSelectedDate(dateKey(next)); }} className="rounded-lg p-2 text-[#BDB2D8] hover:bg-[#29253A]" aria-label="Previous month"><ChevronLeft size={17}/></button>
                <span className="min-w-[125px] text-center text-sm font-semibold">{monthLabel(calendarMonth)}</span>
                <button type="button" onClick={() => { const d = monthDate(calendarMonth); const next = new Date(d.getFullYear(), d.getMonth()+1, 1, 12); setCalendarMonth(monthKey(next)); setSelectedDate(dateKey(next)); }} className="rounded-lg p-2 text-[#BDB2D8] hover:bg-[#29253A]" aria-label="Next month"><ChevronRight size={17}/></button>
                <button type="button" onClick={() => { const today = new Date(); setCalendarMonth(monthKey(today)); setSelectedDate(dateKey(today)); }} className="mr-1 rounded-lg bg-[#8B5CF6]/15 px-2.5 py-2 text-[11px] font-semibold text-[#D2C3FF] hover:bg-[#8B5CF6]/25">Today</button>
              </div>
            </div>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#8B5CF6]/20 bg-gradient-to-r from-[#2B2140] to-[#1A1728] px-3 py-3"><p className="text-[10px] font-medium text-[#AFA2CA]">Scheduled this month</p><p className="mt-1 font-display text-lg font-bold text-[#F5F0FF]">{calendarEntries.length}</p><p className="text-[9px] text-[#9D91B6]">upcoming renewals</p></div>
              <div className="rounded-xl border border-[#302A43] bg-[#100F19]/70 px-3 py-3"><p className="text-[10px] font-medium text-[#AFA2CA]">Expected NGN total</p><p className="mt-1 font-display text-lg font-bold text-[#D2C3FF]">{money(calendarEntries.filter(x=>x.currency==="NGN").reduce((sum,x)=>sum+x.amount,0),"NGN")}</p><p className="text-[9px] text-[#9D91B6]">active subscriptions only</p></div>
              <div className="col-span-2 rounded-xl border border-[#302A43] bg-[#100F19]/70 px-3 py-3 sm:col-span-1"><p className="text-[10px] font-medium text-[#AFA2CA]">Calendar guide</p><div className="mt-2 flex items-center gap-2 text-[10px] text-[#BDB2D8]"><span className="h-2 w-2 rounded-full bg-[#C4B5FD]"/> Renewal scheduled</div><p className="mt-1 text-[9px] text-[#827B98]">Select any date for details</p></div>
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => <div key={day} className="pb-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#827B98]">{day}</div>)}
              {calendarCells(calendarMonth).map((cell, index) => {
                const payments = calendarEntries.filter(entry => entry.date === cell.date);
                const selected = selectedDate === cell.date;
                const dayTotal = payments.filter(entry => entry.currency === "NGN").reduce((sum, entry) => sum + entry.amount, 0);
                const today = cell.date === dateKey(new Date());
                return <button key={`${cell.date}-${index}`} type="button" disabled={!cell.inMonth} onClick={() => setSelectedDate(cell.date)} aria-pressed={selected} aria-label={`${dateLabel(cell.date)}${payments.length ? `, ${payments.length} renewals, ${money(dayTotal,"NGN")}` : ", no renewals"}`} className={`group relative flex min-h-[82px] flex-col overflow-hidden rounded-xl border p-2 text-left transition-all duration-200 sm:min-h-[112px] sm:p-2.5 ${!cell.inMonth ? 'border-transparent opacity-20' : selected ? 'border-[#B79AFF] bg-gradient-to-br from-[#49336D] to-[#29203F] shadow-[0_8px_24px_rgba(139,92,246,.18)] ring-1 ring-[#A78BFA]/30' : payments.length ? 'border-[#594574] bg-gradient-to-br from-[#211A32] to-[#151321] hover:-translate-y-0.5 hover:border-[#A78BFA]/70 hover:shadow-lg' : 'border-[#302A43] bg-[#100F19]/75 hover:border-[#625477] hover:bg-[#211D30]'}`}>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-bold ${today ? 'bg-[#8B5CF6] text-white' : selected ? 'bg-white/10 text-white' : 'text-[#C9C3D8]'}`}>{cell.day}</span>
                  {payments.length > 0 ? <><span className="mt-2 hidden w-full truncate text-[10px] font-semibold text-[#E5D9FF] sm:block">{payments[0].name}{payments.length > 1 ? ` +${payments.length-1}` : ""}</span><span className="mt-auto hidden text-[10px] font-bold text-[#C4B5FD] sm:block">{dayTotal ? money(dayTotal,"NGN") : `${payments.length} due`}</span><span className="mt-auto flex items-center gap-1 sm:hidden"><span className="h-1.5 w-1.5 rounded-full bg-[#C4B5FD]"/><span className="text-[9px] font-semibold text-[#D2C3FF]">{payments.length}</span></span></> : <span className="mt-auto hidden text-[9px] text-[#716985] sm:block">No renewals</span>}
                  {payments.length > 0 && <span className="absolute right-2 top-3 h-1.5 w-1.5 rounded-full bg-[#C4B5FD] shadow-[0_0_8px_#C4B5FD]"/>}
                </button>;
              })}
            </div>
            <div className="mt-5 rounded-xl border border-[#302A43] bg-[#100F19]/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-2"><div><p className="text-sm font-semibold">{dateLabel(selectedDate)}</p><p className="mt-0.5 text-[11px] text-[#A6A0B8]">Scheduled payments</p></div><span className="rounded-full bg-[#8B5CF6]/15 px-2.5 py-1 text-[10px] font-semibold text-[#C4B5FD]">{selectedPayments.length} {selectedPayments.length===1?'payment':'payments'}</span></div>
              {selectedPayments.length ? <div className="space-y-3">{selectedPayments.map((entry, index) => <div key={`${entry.id}-${index}`} className="flex items-center gap-3"><ServiceIcon service={findService(entry.name,entry.serviceId)} className="h-9 w-9"/><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{entry.name}</p><p className="text-[10px] text-[#A6A0B8]">{entry.cycle} · {entry.status}</p></div><p className="text-xs font-semibold">{money(entry.amount,entry.currency)}</p></div>)}</div> : <p className="py-2 text-xs text-[#827B98]">Your day is clear. No renewals are scheduled here.</p>}
            </div>
            <p className="mt-3 text-[10px] leading-5 text-[#827B98]">Calendar dates are projected from each subscription’s next payment date and billing cycle. Paused subscriptions are excluded.</p>
          </section>

          <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
            <section id="subscriptions" className="panel-card rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft md:p-6">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div><h3 className="font-display text-lg font-bold">Your subscriptions</h3><p className="mt-1 text-xs text-[#A6A0B8]">Everything you pay for, all in one place.</p></div>
                <div className="flex items-center gap-3"><button onClick={exportSubscriptions} className="flex items-center gap-1.5 self-start rounded-lg px-2 py-2 text-xs font-semibold text-[#BDB2D8] transition hover:bg-white/5 hover:text-white"><Download size={14}/> Export</button><button onClick={openAdd} className="flex items-center gap-1.5 self-start rounded-lg bg-[#8B5CF6]/15 px-3 py-2 text-xs font-semibold text-[#D2C3FF] transition hover:bg-[#8B5CF6]/25"><Plus size={15}/> Add new</button></div>
              </div>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#827B98]" size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search subscriptions..." className="h-10 w-full rounded-xl border border-[#302A43] bg-[#100F19] pl-9 pr-3 text-sm outline-none focus:border-[#8B5CF6]"/></div>
                <select value={filter} onChange={e=>setFilter(e.target.value)} className="h-10 rounded-xl border border-[#302A43] bg-[#171525] px-3 text-sm text-[#A6A0B8] outline-none focus:border-[#8B5CF6]"><option>All</option><option>Active</option><option>Paused</option></select>
              </div>
              <div className="hidden grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr_76px] gap-3 border-b border-[#302A43] px-2 pb-3 text-[10px] font-bold uppercase tracking-[1px] text-[#827B98] sm:grid"><span>Service</span><span>Amount</span><span>Next billing</span><span>Status</span><span/></div>
              <div className="divide-y divide-[#302A43]">
                {filtered.map(item => <div key={item.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr_76px] sm:items-center sm:px-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <ServiceIcon service={findService(item.name, item.serviceId)} className="h-10 w-10" />
                    <div className="min-w-0"><p className="truncate text-sm font-semibold">{item.name}</p><p className="mt-0.5 text-xs text-[#A6A0B8]">{item.category}</p></div>
                  </div>
                  <div><p className="text-sm font-semibold">{money(item.amount,item.currency)}</p><p className="text-[11px] text-[#A6A0B8]">{item.cycle}</p></div>
                  <div><p className="text-sm font-medium">{dateLabel(item.nextDate)}</p><p className="text-[11px] text-[#A6A0B8]">{item.payment}</p></div>
                  <div><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === "Active" ? "bg-[#173526] text-[#6EE7A4]" : "bg-[#29253A] text-gray-500"}`}>{item.status}</span></div>
                  <div className="flex items-center gap-1 sm:justify-end">
                    <button onClick={()=>toggleStatus(item.id)} title={item.status === "Active" ? "Pause subscription" : "Resume subscription"} aria-label={item.status === "Active" ? "Pause subscription" : "Resume subscription"} className="rounded-lg p-2 text-[#A6A0B8] transition hover:bg-[#29253A] hover:text-[#D2C3FF]">{item.status === "Active" ? <Pause size={14}/> : <Play size={14}/>}</button>
                    <button onClick={()=>openEdit(item)} title="Edit" aria-label="Edit subscription" className="rounded-lg p-2 text-[#A6A0B8] transition hover:bg-[#29253A] hover:text-[#F5F3FF]"><Pencil size={15}/></button>
                    <button onClick={()=>remove(item.id)} title="Delete" aria-label="Delete subscription" className="rounded-lg p-2 text-[#A6A0B8] transition hover:bg-[#3A202B] hover:text-[#F87171]"><Trash2 size={15}/></button>
                  </div>
                </div>)}
                {filtered.length === 0 && <div className="py-10 text-center"><p className="text-sm font-semibold">No subscriptions found</p><p className="mt-1 text-xs text-[#A6A0B8]">Try another search or add a subscription.</p></div>}
              </div>
              <p className="mt-3 border-t border-[#302A43] pt-4 text-[11px] leading-5 text-[#A6A0B8]">Sample subscriptions are shown to demonstrate Recur. Replace them with your own entries.</p>
            </section>

            <div className="space-y-5">
              <section id="upcoming" className="panel-card rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft md:p-6">
                <div className="mb-5 flex items-center justify-between"><div><h3 className="font-display text-lg font-bold">Coming up</h3><p className="mt-1 text-xs text-[#A6A0B8]">Your next renewal dates.</p></div><div className="rounded-xl bg-[#8B5CF6]/15 p-2.5 text-[#C4B5FD]"><CalendarClock size={18}/></div></div>
                <div className="space-y-4">
                  {upcoming.map(item => <div key={item.id} className="flex items-center gap-3">
                    <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl bg-[#28213D] text-[#C4B5FD]"><span className="text-[9px] font-bold uppercase">{new Date(item.nextDate+"T12:00:00").toLocaleDateString("en",{month:"short"})}</span><span className="text-base font-bold leading-4">{new Date(item.nextDate+"T12:00:00").getDate()}</span></div>
                    <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><ServiceIcon service={findService(item.name, item.serviceId)} className="h-7 w-7" /><p className="truncate text-sm font-semibold">{item.name}</p></div><p className={`mt-1 text-xs ${renewalLabel(item.nextDate).includes("overdue") ? "text-[#F59EAA]" : "text-[#A6A0B8]"}`}>{item.cycle} renewal · {renewalLabel(item.nextDate)}</p></div>
                    <p className="text-sm font-semibold">{money(item.amount,item.currency)}</p>
                  </div>)}
                  {upcoming.length===0 && <p className="py-5 text-center text-sm text-[#A6A0B8]">No upcoming payments.</p>}
                </div>
                <a href="/subscriptions" className="mt-5 flex items-center justify-center gap-1 border-t border-[#302A43] pt-4 text-xs font-semibold text-[#C4B5FD]">View all subscriptions <ExternalLink size={13}/></a>
              </section>

              <section id="insights" className="panel-card rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft md:p-6">
                <div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#A99BCB]">Spending insights</p><h3 className="font-display mt-1 text-lg font-bold">Your monthly outlook</h3></div><span className="rounded-xl bg-[#8B5CF6]/15 p-2.5 text-[#C4B5FD]"><TrendingUp size={18}/></span></div>
                <div className="mb-5 rounded-xl bg-gradient-to-br from-[#33264D] to-[#211B32] p-4"><p className="text-[11px] text-[#D2C3FF]">Estimated monthly commitment · NGN</p><p className="font-display mt-1 text-2xl font-bold tracking-tight">{money(monthlyTotal,"NGN")}</p><p className="mt-1 text-[10px] text-white/55">Based on active NGN subscriptions, normalised by billing cycle.</p></div>
                <div className="mb-5"><div className="mb-3 flex items-center justify-between"><h4 className="flex items-center gap-2 text-xs font-semibold"><Activity size={14} className="text-[#C4B5FD]"/> Upcoming 6-month projection</h4><span className="text-[9px] text-[#827B98]">NGN only</span></div>
                  <div className="flex h-32 items-end gap-2 border-b border-[#302A43] pb-1">{trendMonths.map(month => <div key={month.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><div className="flex h-full w-full items-end"><div title={money(month.total,'NGN')} className="mx-auto w-full max-w-[34px] rounded-t-md bg-gradient-to-t from-[#7046C8] to-[#B7A0FF] transition-all" style={{height:`${Math.max(month.total > 0 ? 7 : 0, month.max ? month.total/month.max*100 : 0)}%`}}/></div><span className="text-[9px] text-[#827B98]">{month.label}</span></div>)}</div>
                </div>
                <div><h4 className="mb-3 flex items-center gap-2 text-xs font-semibold"><PieChart size={14} className="text-[#C4B5FD]"/> Monthly cost by category</h4>
                  {categoryTotals.length ? <div className="space-y-3">{categoryTotals.slice(0,5).map((category,index) => <div key={category.name}><div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]"><span className="truncate text-[#D8D2E5]">{category.name}</span><span className="shrink-0 font-semibold">{money(category.total,'NGN')}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#302A43]"><div className="h-full rounded-full bg-gradient-to-r from-[#7046C8] to-[#B7A0FF]" style={{width:`${categoryTotals[0].total ? category.total/categoryTotals[0].total*100 : 0}%`}}/></div></div>)}</div> : <p className="text-xs text-[#827B98]">Add active NGN subscriptions to see your category breakdown.</p>}
                </div>
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#302A43] bg-[#100F19]/70 p-3 text-[10px] leading-5 text-[#A6A0B8]"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#AFA6FF]"/> Estimates use your saved billing dates and cycles. Foreign currencies are excluded rather than converted at an assumed exchange rate.</div>
              </section>
            </div>
          </div>
          <section id="profile" className="panel-card mt-6 rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-xl bg-[#8B5CF6]/15 p-2.5 text-[#C4B5FD]"><UserRound size={18}/></span>
              <div><h3 className="font-display text-lg font-bold">Avatar studio</h3><p className="mt-1 text-xs text-[#A6A0B8]">Create a character that feels like yours. Mix hairstyles, tones, colours and accessories.</p></div>
            </div>
            <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#302A43] bg-[#100F19]/70 p-5">
                <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full border border-[#BDA7FF]/25 bg-[radial-gradient(circle,#3B2B58_0%,#1A1528_68%)] p-3 shadow-[0_0_45px_rgba(139,92,246,.17)]"><ProfileAvatar avatar={avatar} size="h-36 w-36" /></div>
                <p className="mt-3 text-sm font-semibold">Your Recur avatar</p>
                <p className="mt-1 text-[11px] text-[#A6A0B8]">Saved on this device</p>
              </div>
              <div className="space-y-5">
                <div><p className="mb-2 text-xs font-semibold text-[#A6A0B8]">Character</p><div className="flex flex-wrap gap-2">{(["female","male"] as const).map(value=><button key={value} type="button" onClick={()=>setAvatar(a=>({...a,presentation:value, hair:value==="male"?(a.hair==="long"||a.hair==="braids"?"fade":a.hair):a.hair}))} aria-pressed={avatar.presentation===value} className={`rounded-xl border px-4 py-2.5 text-xs font-semibold capitalize ${avatar.presentation===value?"border-[#9B7AF2] bg-[#8B5CF6]/15 text-[#D2C3FF]":"border-[#302A43] text-[#A6A0B8]"}`}>{value}</button>)}</div></div>
                <div><p className="mb-2 text-xs font-semibold text-[#A6A0B8]">Skin tone</p><div className="flex flex-wrap gap-2">{skinTones.map(color=><button key={color} type="button" onClick={()=>setAvatar(a=>({...a,skin:color}))} aria-label={`Skin tone ${color}`} aria-pressed={avatar.skin===color} className={`h-9 w-9 rounded-full border-2 ${avatar.skin===color?"border-[#BDA7FF] ring-2 ring-[#8B5CF6]/40":"border-white/20"}`} style={{backgroundColor:color}} />)}</div></div>
                <div><p className="mb-2 text-xs font-semibold text-[#A6A0B8]">Hairstyle</p><div className="flex flex-wrap gap-2">{hairStyles.map(style=><button key={style} type="button" onClick={()=>setAvatar(a=>({...a,hair:style}))} aria-pressed={avatar.hair===style} className={`rounded-lg border px-3 py-2 text-[11px] capitalize ${avatar.hair===style?"border-[#9B7AF2] bg-[#8B5CF6]/15 text-[#D2C3FF]":"border-[#302A43] text-[#A6A0B8]"}`}>{style}</button>)}</div></div>
                <div><p className="mb-2 text-xs font-semibold text-[#A6A0B8]">Hair colour</p><div className="flex flex-wrap gap-2">{hairColors.map(color=><button key={color} type="button" onClick={()=>setAvatar(a=>({...a,hairColor:color}))} aria-label={`Hair colour ${color}`} aria-pressed={avatar.hairColor===color} className={`h-8 w-8 rounded-full border-2 ${avatar.hairColor===color?"border-[#BDA7FF] ring-2 ring-[#8B5CF6]/40":"border-white/20"}`} style={{backgroundColor:color}} />)}</div></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="mb-2 block text-xs font-semibold text-[#A6A0B8]">Outfit colour</label><div className="flex flex-wrap gap-2">{outfitColors.map(color=><button key={color} type="button" onClick={()=>setAvatar(a=>({...a,outfit:color}))} aria-label={`Outfit colour ${color}`} className={`h-8 w-8 rounded-full border-2 ${avatar.outfit===color?"border-[#BDA7FF] ring-2 ring-[#8B5CF6]/40":"border-white/20"}`} style={{backgroundColor:color}} />)}</div></div>
                  <div><label htmlFor="avatar-accessory" className="mb-2 block text-xs font-semibold text-[#A6A0B8]">Accessories</label><select id="avatar-accessory" value={avatar.accessory} onChange={e=>setAvatar(a=>({...a,accessory:e.target.value as AvatarConfig["accessory"]}))} className="field"><option value="none">None</option><option value="glasses">Glasses</option><option value="earrings">Earrings</option></select></div>
                </div>
                <button type="button" onClick={()=>setAvatar(defaultAvatar)} className="rounded-xl border border-[#302A43] px-4 py-2.5 text-xs font-semibold text-[#A6A0B8] hover:border-[#625477]">Reset avatar</button>
              </div>
            </div>
            <p className="mt-4 text-[10px] leading-5 text-[#827B98]">Your custom avatar is stored in this browser for now. Account-based syncing and personal photo uploads will be connected when authentication is implemented.</p>
          </section>

          <section id="settings" className="panel-card mt-6 rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft md:p-6">
            <div className="mb-5 flex items-start gap-3">
              <span className="rounded-xl bg-[#8B5CF6]/15 p-2.5 text-[#C4B5FD]"><BellRing size={18}/></span>
              <div><h3 className="font-display text-lg font-bold">Renewal reminders</h3><p className="mt-1 text-xs text-[#A6A0B8]">Choose when Recur should alert you about upcoming payments on this device.</p></div>
            </div>
            <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
              <div className="rounded-xl border border-[#302A43] bg-[#100F19]/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold">Browser notifications</p><p className="mt-1 text-[11px] text-[#A6A0B8]">Permission: {notificationPermission === "unsupported" ? "Not supported" : notificationPermission}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${remindersEnabled ? "bg-emerald-400/10 text-emerald-300" : "bg-[#302A43] text-[#A6A0B8]"}`}>{remindersEnabled ? "Enabled" : "Off"}</span></div>
                <div className="mt-4 flex flex-wrap items-center gap-3"><label className="text-xs text-[#A6A0B8]" htmlFor="reminder-lead">Remind me</label><select id="reminder-lead" value={reminderLead} onChange={e=>setReminderLead(Number(e.target.value))} className="field !min-h-9 !w-auto !py-1"><option value={1}>1 day before</option><option value={3}>3 days before</option><option value={7}>7 days before</option></select><span className="text-[10px] text-[#827B98]">Also includes payments due today.</span></div>
              </div>
              <button onClick={enableReminders} disabled={notificationPermission === "unsupported"} className="rounded-xl bg-[#8B5CF6] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#7650D5] disabled:cursor-not-allowed disabled:opacity-50">{remindersEnabled ? "Refresh permission" : "Enable reminders"}</button>
            </div>
            {reminderCandidates.length > 0 && <div className="mt-4 rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/[.07] p-4"><p className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#D2C3FF]"><Bell size={14}/> Within your reminder window</p><div className="space-y-2">{reminderCandidates.slice(0,5).map(item=><div key={item.id} className="flex items-center justify-between gap-3 text-xs"><span className="truncate text-[#E5DFF0]">{item.name}</span><span className="shrink-0 text-[#BDB2D8]">{renewalLabel(item.nextDate)} · {money(item.amount,item.currency)}</span></div>)}</div></div>}
            <div className="mt-5 border-t border-[#302A43] pt-5">
              <div className="mb-3 flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold">Possible duplicate subscriptions</h4><p className="mt-1 text-[11px] text-[#A6A0B8]">Recur compares service names and known app identities. Review matches before deleting anything.</p></div><span className="rounded-full bg-[#302A43] px-2.5 py-1 text-[10px] font-semibold text-[#C4B5FD]">{duplicateGroups.length} found</span></div>
              {duplicateGroups.length ? <div className="space-y-2">{duplicateGroups.map((group,index)=><div key={`${group.key}-${index}`} className="flex items-start gap-3 rounded-xl border border-amber-300/15 bg-amber-300/[.04] p-3"><AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-300"/><div className="min-w-0"><p className="text-xs font-semibold text-[#F0E9FA]">{group.items.map(item=>item.name).join(" · ")}</p><p className="mt-1 text-[10px] text-[#A6A0B8]">{group.items.length} entries share the same service identity. Check whether these are separate plans or duplicate records.</p></div></div>)}</div> : <p className="rounded-xl border border-[#302A43] bg-[#100F19]/70 p-3 text-xs text-[#A6A0B8]">No likely duplicates found in your saved subscriptions.</p>}
            </div>
            <p className="mt-4 text-[10px] leading-5 text-[#827B98]">Reminder limitation: browser notifications are checked while Recur is open and this browser has granted permission. Background or closed-browser alerts require a push-notification service and server scheduling, which are not connected yet.</p>
          </section>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#302A43] py-5 text-[11px] text-[#A6A0B8] sm:flex-row"><span>© 2026 Recur. Your subscriptions, in sync.</span><span>Built by <strong className="font-semibold text-[#D2C3FF]">Imade Praise</strong> · Recur</span></footer>
        </div>
      </section>

      <div className="fixed bottom-5 right-5 z-[65] flex flex-col items-end gap-3">
        {assistantOpen && <section className="flex h-[min(570px,75dvh)] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#51416F] bg-[#171525] shadow-[0_24px_90px_rgba(0,0,0,.55)]" aria-label="Recur AI assistant">
          <div className="flex items-center gap-3 border-b border-[#302A43] bg-gradient-to-r from-[#302247] to-[#1B172A] p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/20 text-[#D2C3FF]"><Bot size={20}/></span>
            <div className="min-w-0 flex-1"><p className="text-sm font-bold">Recur Assistant</p><p className="mt-0.5 text-[10px] text-[#BDB2D8]">Your subscription companion</p></div>
            <button onClick={()=>setAssistantOpen(false)} aria-label="Close assistant" className="rounded-lg p-2 text-[#A6A0B8] hover:bg-white/10"><X size={17}/></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {assistantMessages.length === 1 && <div className="flex flex-wrap gap-2">{["Summarise my monthly spending", "What renews next?", "Find possible duplicates", "How can I save money?"] .map(prompt=><button key={prompt} type="button" onClick={()=>setAssistantInput(prompt)} className="rounded-full border border-[#51416F] px-3 py-2 text-[10px] text-[#C4B5FD] transition hover:bg-[#8B5CF6]/10">{prompt}</button>)}</div>}
            {assistantMessages.map((message,index)=><div key={index} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-3 text-xs leading-5 ${message.role==="user"?"ml-auto rounded-br-md bg-[#7046C8] text-white":"rounded-bl-md border border-[#302A43] bg-[#211D30] text-[#E8E2F2]"}`}>{message.content}</div>)}
            {assistantBusy && <div className="w-fit rounded-xl border border-[#302A43] bg-[#211D30] px-3 py-2 text-xs text-[#BDB2D8]">Thinking…</div>}
          </div>
          <form onSubmit={askAssistant} className="flex gap-2 border-t border-[#302A43] p-3">
            <input value={assistantInput} onChange={e=>setAssistantInput(e.target.value)} placeholder="Ask about your subscriptions…" className="field !min-h-11 flex-1" aria-label="Message Recur Assistant"/>
            <button disabled={!assistantInput.trim()||assistantBusy} aria-label="Send message" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6] text-white hover:bg-[#7650D5] disabled:opacity-40"><Send size={16}/></button>
          </form>
          <p className="px-4 pb-3 text-[9px] text-[#827B98]">AI responses may be inaccurate. Verify billing details with each provider.</p>
        </section>}
        <button onClick={()=>setAssistantOpen(value=>!value)} className="flex items-center gap-2 rounded-full border border-[#B49AFF]/30 bg-gradient-to-r from-[#7046C8] to-[#8B5CF6] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_35px_rgba(112,70,200,.35)] transition hover:-translate-y-0.5" aria-expanded={assistantOpen}><Sparkles size={17}/>{assistantOpen?"Close assistant":"Ask Recur AI"}</button>
      </div>

      {notice && <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl bg-[#211B32] px-4 py-3 text-sm font-medium text-white shadow-xl"><Check size={16} className="text-[#6EE7A4]"/>{notice}</div>}

      {modal && <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#08070D]/75 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}>
        <form onSubmit={save} className="max-h-[88dvh] w-full max-w-[500px] overflow-y-auto rounded-t-3xl bg-[#171525] p-6 shadow-2xl sm:rounded-3xl">
          <div className="mb-6 flex items-start justify-between"><div><h3 className="text-xl font-bold">{editing ? "Edit subscription" : "Add a subscription"}</h3><p className="mt-1 text-xs text-[#A6A0B8]">Keep the details accurate so your totals stay useful.</p></div><button type="button" onClick={()=>setModal(false)} className="rounded-lg p-2 text-[#A6A0B8] hover:bg-[#29253A]"><X size={18}/></button></div>
          <div className="space-y-4">
            <div className="block">
              <label htmlFor="service-name" className="mb-1.5 block text-xs font-semibold text-[#A6A0B8]">Service name</label>
              <div className="relative">
                <input id="service-name" required autoFocus autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={suggestionsOpen} value={form.name} onFocus={()=>setSuggestionsOpen(true)} onBlur={()=>setSuggestionsOpen(false)} onChange={e=>{setForm({...form,name:e.target.value});setSuggestionsOpen(true);}} placeholder="Search apps e.g. Netflix, Spotify, Snapchat" className="field"/>
                {suggestionsOpen && <div className="mt-2 w-full overflow-hidden rounded-xl border border-[#3A334E] bg-[#211D30] shadow-lg">
                  <div className="flex items-center justify-between gap-2 border-b border-[#3A334E] px-3 py-2"><p className="text-[10px] font-bold uppercase tracking-[1px] text-[#A6A0B8]">{matchingServices.length ? "Matching applications" : "Popular applications"}</p><span className="shrink-0 text-[10px] text-[#827B98]">Select an app</span></div>
                  <div className="max-h-44 overflow-y-auto overscroll-contain p-1.5 [scrollbar-color:#625477_#211D30] [scrollbar-width:thin]">
                    {suggestedServices.map(service => <button key={service.id} type="button" role="option" aria-selected={findService(form.name)?.id === service.id} onMouseDown={e=>e.preventDefault()} onClick={()=>selectService(service)} className="flex min-h-[54px] w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left transition hover:bg-[#302844] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]">
                      <ServiceIcon service={service} className="h-9 w-9 rounded-lg" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#F5F3FF]">{service.name}</span><span className="mt-0.5 block text-[11px] text-[#A6A0B8]">{service.category}</span></span>
                      {findService(form.name)?.id === service.id && <Check size={15} className="shrink-0 text-[#C4B5FD]" />}
                    </button>)}
                  </div>
                  {form.name.trim() && !matchingServices.length && <p className="border-t border-[#3A334E] px-3 py-2.5 text-[11px] leading-5 text-[#A6A0B8]">Not seeing your app? Keep its name typed in. You can still add a custom subscription.</p>}
                </div>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount"><input required type="number" min="1" step="any" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="4500" className="field"/></Field>
              <Field label="Currency"><select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})} className="field"><option value="NGN">NGN — Naira</option><option value="USD">USD — Dollar</option><option value="GBP">GBP — Pound</option><option value="EUR">EUR — Euro</option></select></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Billing cycle"><select value={form.cycle} onChange={e=>setForm({...form,cycle:e.target.value as Subscription["cycle"]})} className="field"><option>Monthly</option><option>Yearly</option><option>Weekly</option></select></Field>
              <Field label="Category"><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="field">{["Entertainment","Music","Productivity","Cloud storage","Education","Gaming","Lifestyle","Other"].map(x=><option key={x}>{x}</option>)}</select></Field>
            </div>
            <Field label="Next payment date"><input required type="date" value={form.nextDate} onChange={e=>setForm({...form,nextDate:e.target.value})} className="field"/></Field>
            <Field label="Payment method"><select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})} className="field">{["Debit card","Bank transfer","Google Play","Apple","Web payment","Other"].map(x=><option key={x}>{x}</option>)}</select></Field>
          </div>
          <div className="mt-7 flex gap-3"><button type="button" onClick={()=>setModal(false)} className="flex-1 rounded-xl border border-[#3A334E] py-3 text-sm font-semibold text-[#A6A0B8] hover:bg-[#211D30]">Cancel</button><button type="submit" className="flex-1 rounded-xl bg-[#8B5CF6] py-3 text-sm font-semibold text-white hover:bg-[#6253E8]">{editing ? "Save changes" : "Add subscription"}</button></div>
        </form>
      </div>}
    </main>
  );
}

function ProfileAvatar({avatar,size}:{avatar:AvatarConfig;size:string}) {
  const hairPaths: Record<string,string> = {
    short:"M28 39C25 18 38 9 50 10c17 0 23 13 18 30l-8-7-5-10c-7 9-16 13-27 16Z",
    fade:"M29 37C26 19 39 10 51 11c14 0 21 10 17 26l-8-5-5-10c-6 8-14 12-26 15Z",
    bob:"M22 57C16 27 27 9 49 9s34 17 26 49l-8 13H29Z",
    long:"M22 63C13 28 25 8 49 8s36 20 27 55l-7 18H28Z",
    coils:"M24 43C14 20 31 7 48 8c19-1 34 14 25 38l-7-7-3-16c-7 9-20 13-34 17Z",
    braids:"M23 40C20 17 33 8 49 8s29 11 25 33l-8-7-3 34-6 0 1-39c-9 9-18 11-30 12l1 27-6 0-2-30Z",
    locs:"M22 41C20 17 33 7 49 8s30 12 25 35l-7-8-2 39h-6l1-49c-8 8-19 12-31 14l1 35h-6Z",
    bun:"M27 37C24 18 37 10 50 11c14 0 22 10 18 27l-8-5-5-12c-8 9-16 12-28 16Z M39 14C34 2 47 0 55 5c8 5 5 14-2 16Z"
  };
  return <div className={`${size} relative shrink-0 overflow-hidden rounded-full border border-[#BDA7FF]/35 bg-gradient-to-br from-[#302247] via-[#211B32] to-[#11101A] shadow-[0_5px_18px_rgba(139,92,246,.18)]`} role="img" aria-label="Custom illustrated profile avatar">
    <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
      <circle cx="48" cy="48" r="47" fill="#342B49"/>
      <path d="M10 99c2-23 15-34 38-34s36 11 38 34" fill={avatar.outfit}/>
      <path d="M34 61h28v16H34z" fill={avatar.skin}/>
      <ellipse cx="27" cy="42" rx="4" ry="6" fill={avatar.skin}/><ellipse cx="69" cy="42" rx="4" ry="6" fill={avatar.skin}/>
      <ellipse cx="48" cy="40" rx={avatar.presentation === "male" ? 18 : 19} ry="23" fill={avatar.skin}/>
      <path d="M35 47q-4 3-1 6M61 47q4 3 1 6" fill="none" stroke="#8B5546" strokeWidth="1" opacity=".35"/>
      <path d="M33 36q5-4 10-1M53 35q5-3 10 1" fill="none" stroke={avatar.hairColor} strokeWidth="2.5" strokeLinecap="round"/>
      <path d={hairPaths[avatar.hair] || hairPaths.coils} fill={avatar.hairColor}/>
      <path d="M37 32q4-3 8 0M52 32q4-3 8 0" fill="none" stroke="#38242A" strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="41" cy="41" rx="2" ry="2.5" fill="#211923"/><ellipse cx="56" cy="41" rx="2" ry="2.5" fill="#211923"/>
      <circle cx="41.7" cy="40.2" r=".7" fill="#FFFFFF"/><circle cx="56.7" cy="40.2" r=".7" fill="#FFFFFF"/>
      <path d="M48 42q-2 5 1 6" fill="none" stroke="#8B5546" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M43 53q5 4 10 0" fill="none" stroke="#713F3A" strokeWidth="1.8" strokeLinecap="round"/>
      <ellipse cx="35" cy="49" rx="4" ry="2" fill="#D98C82" opacity=".18"/><ellipse cx="61" cy="49" rx="4" ry="2" fill="#D98C82" opacity=".18"/>
      {avatar.accessory==="glasses" && <g fill="none" stroke="#2B2435" strokeWidth="2"><rect x="32" y="36" width="16" height="12" rx="4"/><rect x="49" y="36" width="16" height="12" rx="4"/><path d="M48 41h1"/></g>}
      {avatar.accessory==="earrings" && <g fill="#F3CE83"><circle cx="28" cy="52" r="2.5"/><circle cx="68" cy="52" r="2.5"/></g>}
      <path d="M41 76l7 8 7-8" fill="#F4EFFF" opacity=".9"/>
    </svg>
  </div>;
}

function daysUntil(value: string) {
  if (!value) return Number.POSITIVE_INFINITY;
  const today = new Date(); today.setHours(0,0,0,0);
  const due = new Date(`${value}T00:00:00`);
  return Math.round((due.getTime() - today.getTime()) / 86400000);
}
function findDuplicateGroups(items: Subscription[]) {
  const groups = new Map<string, Subscription[]>();
  for (const item of items) {
    const service = findService(item.name, item.serviceId);
    const key = service ? `service:${service.id}` : `name:${normalizeServiceName(item.name)}`;
    if (!key || key === "name:") continue;
    const group = groups.get(key) ?? [];
    group.push(item); groups.set(key, group);
  }
  return [...groups.entries()].filter(([, group]) => group.length > 1).map(([key, group]) => ({ key, items: group }));
}

type CalendarEntry = Subscription & { date: string };
function dateKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`; }
function monthKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`; }
function monthDate(key: string) { const [year,month] = key.split("-").map(Number); return new Date(year,month-1,1,12); }
function monthLabel(key: string) { return monthDate(key).toLocaleDateString("en-NG",{month:"long",year:"numeric"}); }
function calendarCells(key: string) {
  const first = monthDate(key); const year=first.getFullYear(); const month=first.getMonth();
  const offset=(first.getDay()+6)%7; const count=new Date(year,month+1,0).getDate();
  const total=Math.ceil((offset+count)/7)*7;
  return Array.from({length:total},(_,i)=>{const day=i-offset+1;const date=new Date(year,month,day,12);return {date:dateKey(date),day:date.getDate(),inMonth:date.getMonth()===month};});
}
function addCycle(date: Date, cycle: Subscription["cycle"]) {
  const next=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
  if(cycle==="Weekly") next.setDate(next.getDate()+7);
  else if(cycle==="Yearly") { const month=next.getMonth(); next.setFullYear(next.getFullYear()+1); if(next.getMonth()!==month) next.setDate(0); }
  else { const day=next.getDate(); next.setDate(1); next.setMonth(next.getMonth()+1); const last=new Date(next.getFullYear(),next.getMonth()+1,0).getDate(); next.setDate(Math.min(day,last)); }
  return next;
}
function buildMonthEntries(items: Subscription[], key: string): CalendarEntry[] {
  const start=monthDate(key); const end=new Date(start.getFullYear(),start.getMonth()+1,0,12); const entries:CalendarEntry[]=[];
  for(const item of items){ if(item.status!=="Active" || !item.nextDate) continue; let date=new Date(item.nextDate+"T12:00:00"); let guard=0;
    while(date<start && guard++<240) date=addCycle(date,item.cycle);
    while(date<=end && guard++<260){ entries.push({...item,date:dateKey(date)}); date=addCycle(date,item.cycle); }
  }
  return entries.sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name));
}
function buildTrend(items: Subscription[]) {
  const now=new Date(); const months=Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()+i,1,12);const key=monthKey(d);const total=buildMonthEntries(items,key).filter(x=>x.currency==="NGN").reduce((sum,x)=>sum+x.amount,0);return {key,label:d.toLocaleDateString("en-NG",{month:"short"}),total};});
  const max=Math.max(...months.map(x=>x.total),0); return months.map(x=>({...x,max}));
}
function buildCategoryTotals(items: Subscription[]) {
  const totals=new Map<string,number>();
  for(const item of items.filter(x=>x.currency==="NGN")){const monthly=item.cycle==="Yearly"?item.amount/12:item.cycle==="Weekly"?item.amount*4.33:item.amount;totals.set(item.category,(totals.get(item.category)||0)+monthly);}
  return [...totals.entries()].map(([name,total])=>({name,total})).sort((a,b)=>b.total-a.total);
}

function ServiceIcon({service,className}:{service?:ServiceOption;className:string}) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => { setImageFailed(false); }, [service?.id]);

  return <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/5 ${className}`} style={{background:service?.tileColor || "#28213D"}}>
    {service && !imageFailed ? (
      <img
        src={serviceIconUrl(service)}
        alt={`${service.name} logo`}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="block h-[65%] w-[65%] object-contain"
        onError={() => setImageFailed(true)}
      />
    ) : (
      <AppWindow size={19} className="text-[#A6A0B8]" aria-hidden="true" />
    )}
  </div>;
}

function Stat({title,value,note,icon,trend}:{title:string;value:string;note:string;icon:React.ReactNode;trend?:React.ReactNode}) {
  return <div className="panel-card rounded-2xl border border-[#302A43] bg-[#171525] p-5 shadow-soft"><div className="mb-5 flex items-center justify-between"><span className="text-xs font-medium text-[#A6A0B8]">{title}</span><span className="rounded-xl bg-[#28213D] p-2.5 text-[#C4B5FD]">{icon}</span></div><div className="flex items-end justify-between"><p className="font-display text-[27px] font-bold tracking-[-1.2px]">{value}</p>{trend && <span className="mb-1 text-[#C4B5FD]">{trend}</span>}</div><p className="mt-2 text-[11px] text-[#A6A0B8]">{note}</p></div>;
}
function Field({label,children}:{label:string;children:React.ReactNode}) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#555969]">{label}</span>{children}</label>;
}
function dateLabel(value:string) {
  if (!value) return "Not set";
  return new Date(value+"T12:00:00").toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"});
}
function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
function renewalLabel(value:string) {
  if (!value) return "Date not set";
  const today = new Date(); today.setHours(0,0,0,0);
  const due = new Date(value + "T00:00:00");
  const days = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `In ${days} days`;
}
