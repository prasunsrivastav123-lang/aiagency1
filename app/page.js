import Link from 'next/link'
import { MapPin, Search, Star, Phone, Globe, Check } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'

export const metadata = {
  title: 'AgencyOS — find local businesses without a website and win them',
  description: 'Search any Indian city for businesses that need a website, score them, send a ready-made demo site on WhatsApp, and track every deal.',
}

// What the hero search "finds" — illustrative rows that look like real results.
const RESULTS = [
  { name: 'Glow Studio Unisex Salon', area: 'Golghar', rating: 4.6, reviews: 212, site: false, score: 91 },
  { name: 'Shringar Beauty Parlour', area: 'Betiahata', rating: 4.3, reviews: 88, site: false, score: 84 },
  { name: 'The Barber Room', area: 'Civil Lines', rating: 4.7, reviews: 301, site: true, score: 46 },
  { name: 'Roop Sajja Bridal Makeup', area: 'Mohaddipur', rating: 4.5, reviews: 140, site: false, score: 79 },
]

const STEPS = [
  { title: 'Search a city', body: 'Type “dentists in Lucknow” or “cafés in Pune”. You get every match on the map with phone, address and whether they have a website.' },
  { title: 'See who needs you', body: 'Each business gets a 0–100 score: no website, good reviews and a reachable phone number push it up.' },
  { title: 'Send a demo site', body: 'One click builds a branded website for that business. Share its link on WhatsApp before your first call.' },
  { title: 'Close it in the pipeline', body: 'Move leads from New to Won, log calls, schedule follow-ups and export a proposal PDF.' },
]

const PLANS = [
  { name: 'Freelancer', price: '₹0', note: 'for your first 25 leads', items: ['Lead search in any city', '5 demo websites', 'CRM pipeline'] },
  { name: 'Studio', price: '₹1,499', note: 'per month', items: ['Unlimited searches', 'Unlimited demo websites', 'AI outreach in 8 languages', 'WhatsApp campaigns'], featured: true },
  { name: 'Agency', price: '₹3,999', note: 'per month, 5 seats', items: ['Everything in Studio', 'Shared pipeline', 'Call scripts and call log', 'Priority support'] },
]

const FAQ = [
  ['Where does the business data come from?', 'Public map listings (OpenStreetMap via Geoapify), plus anything published on the business’s own website, such as phone numbers, email and social links.'],
  ['Are the demo websites real pages?', 'Yes. Each demo gets its own link you can open on a phone and send on WhatsApp. When the client says yes, you build the real site from it.'],
  ['Do I need a WhatsApp Business API account?', 'No. Without it, campaigns open a ready-written WhatsApp message for each lead. Connect the API later to send in bulk.'],
  ['Can I write outreach in Hindi?', 'Yes — email, WhatsApp and call scripts can be written in English, Hindi, Hinglish and five other Indian languages.'],
]

function HeroSearch() {
  return (
    <div className="surface relative overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <Search className="h-4 w-4 text-muted-foreground" aria-hidden />
        <span className="caret text-sm">salons in Gorakhpur without a website</span>
      </div>
      <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted-foreground">
        <span>38 businesses found</span>
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" aria-hidden /> within 10 km</span>
      </div>
      <ul className="p-2">
        {RESULTS.map((r, i) => (
          <li
            key={r.name}
            className="result-in flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50"
            style={{ animationDelay: `${0.35 + i * 0.18}s` }}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-muted text-sm font-semibold text-muted-foreground">
              {r.name[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{r.name}</p>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{r.area}</span>
                <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-current" aria-hidden />{r.rating} ({r.reviews})</span>
              </p>
            </div>
            {r.site ? (
              <span className="hidden text-[11px] text-[#2BB3A3] sm:block">Has website</span>
            ) : (
              <span className="hidden rounded-full border border-primary/40 px-2 py-0.5 text-[11px] text-primary sm:block">No website</span>
            )}
            <span className={`score-chip ${r.score < 60 ? 'bg-muted text-muted-foreground' : ''}`}>{r.score}</span>
          </li>
        ))}
      </ul>
      <div className="result-in flex items-center justify-between gap-3 border-t bg-muted/30 px-4 py-3" style={{ animationDelay: '1.25s' }}>
        <p className="text-xs text-muted-foreground">Demo site ready for <span className="text-foreground">Glow Studio</span></p>
        <span className="flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
          <Phone className="h-3 w-3" aria-hidden /> Send on WhatsApp
        </span>
      </div>
    </div>
  )
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="AgencyOS home"><Logo /></Link>
          <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#faq" className="hover:text-foreground">Questions</a>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm hover:bg-muted">Log in</Link>
            <Link href="/register" className="rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Start free</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 md:pt-20 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <h1 className="font-display text-[2.6rem] font-bold leading-[0.98] sm:text-6xl lg:text-[4.4rem]">
            Every shop in your city that still has no website.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-muted-foreground">
            AgencyOS finds them, tells you which ones are worth calling, and builds each one a demo site you can send on WhatsApp before you pick up the phone.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="rounded-lg bg-primary px-5 py-3 text-center font-medium text-primary-foreground hover:bg-primary/90">Create your free account</Link>
            <Link href="/login" className="rounded-lg border px-5 py-3 text-center font-medium hover:bg-muted">I already have an account</Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Free for your first 25 leads. No card needed.</p>
        </div>
        <HeroSearch />
      </header>

      {/* HOW IT WORKS — a real sequence, so it's numbered */}
      <section id="how" className="border-t">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-xl font-display text-3xl font-semibold leading-tight md:text-[2.6rem]">From a city name to a signed client in four moves.</h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius)] border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="bg-background p-6">
                <span className="font-display text-4xl font-bold text-primary">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DEMO CALLOUT */}
      <section className="border-t bg-card/40">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold leading-tight md:text-[2.6rem]">Show them their website before you ask for the job.</h2>
            <p className="mt-5 max-w-md text-muted-foreground">
              Owners say yes to something they can see. Each demo uses the business’s real name, address, phone and reviews, with a layout suited to the trade — a clinic doesn’t look like a sweet shop.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {['30 trades, each with its own design', 'One-tap call and WhatsApp buttons', 'A shareable link that opens on any phone'].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-[290px] rounded-[2rem] border-[6px] border-[#24324A] bg-[#FBF7F0] p-0 text-[#2A1C12] shadow-2xl">
            <div className="rounded-t-[1.6rem] bg-[#B5482A] px-5 pb-7 pt-8 text-[#FBF7F0]">
              <p className="text-[10px] opacity-80">Since 1998 · Golghar, Gorakhpur</p>
              <p className="mt-2 font-display text-2xl font-bold leading-tight">Bhojan Thali House</p>
              <p className="mt-2 text-xs opacity-90">Home-style thalis, made fresh every morning.</p>
              <span className="mt-4 inline-block rounded-full bg-[#E8B24D] px-3 py-1.5 text-[11px] font-semibold text-[#231712]">Reserve a table</span>
            </div>
            <div className="space-y-2 px-5 py-5 text-xs">
              {['Lunch thali — ₹180', 'Dinner thali — ₹220', 'Family pack — ₹650'].map((m) => (
                <p key={m} className="flex justify-between border-b border-[#2A1C12]/10 pb-2"><span>{m.split(' — ')[0]}</span><span className="font-semibold">{m.split(' — ')[1]}</span></p>
              ))}
              <p className="flex items-center gap-1.5 pt-1 text-[#B5482A]"><Globe className="h-3 w-3" aria-hidden /> bhojan-thali.agencyos.app</p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="border-t">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-semibold md:text-[2.6rem]">Priced for one-person studios.</h2>
          <p className="mt-3 text-muted-foreground">One new client pays for a year.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.name} className={`rounded-[var(--radius)] border p-6 ${p.featured ? 'border-primary bg-card' : ''}`}>
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-4"><span className="font-display text-4xl font-bold">{p.price}</span> <span className="text-sm text-muted-foreground">{p.note}</span></p>
                <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                  {p.items.map((it) => <li key={it} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />{it}</li>)}
                </ul>
                <Link href="/register" className={`mt-7 block rounded-lg px-4 py-2.5 text-center text-sm font-medium ${p.featured ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border hover:bg-muted'}`}>
                  Start with {p.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_1.6fr]">
          <h2 className="font-display text-3xl font-semibold md:text-[2.6rem]">Questions agencies ask us</h2>
          <div className="divide-y border-y">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}<span className="text-xl text-muted-foreground transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-prose text-sm text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <Logo />
          <p>© {new Date().getFullYear()} AgencyOS. Built for web studios across India.</p>
        </div>
      </footer>
    </div>
  )
}
