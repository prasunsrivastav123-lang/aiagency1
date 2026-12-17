'use client'

// The demo website we send to a prospect. Rendered in two places:
//   - inside the Lead Finder dialog (mode="agency": shows the toolbar)
//   - at /demo/[id], the public link the business owner opens (mode="public")
//
// Every colour and font comes from the trade template (restaurant, clinic,
// salon…), so each demo looks like it was made for that kind of business.

import { useEffect, useMemo, useState } from 'react'
import { Phone, MessageCircle, MapPin, Star, Mail, Clock, Check, Link2, ExternalLink, Loader2, Menu, X, Send, Sparkles } from 'lucide-react'
import { TEMPLATE_ICONS } from '@/lib/demoTemplates/icons'
import { toast } from 'sonner'
import { api } from '@/lib/api'


/* ---------------- helpers ---------------- */
function DynIcon({ name, className }) {
  const C = (name && TEMPLATE_ICONS[name]) || Sparkles
  return <C className={className} aria-hidden />
}

function digits(p = '') { return String(p).replace(/[^\d+]/g, '') }

function waNumber(p = '') {
  let d = String(p).replace(/\D/g, '')
  if (d.length === 10) d = '91' + d // Indian mobile without country code
  return d
}

function waLink(phone, text) {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`
}

function luminance(hex = '#000000') {
  const h = hex.replace('#', '')
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const onColor = (hex) => (luminance(hex) > 0.4 ? '#14110F' : '#FFFFFF')

const PHOTOS = {
  restaurant: [
    'https://images.pexels.com/photos/31071253/pexels-photo-31071253.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1058277/pexels-photo-1058277.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  cafe: [
    'https://images.pexels.com/photos/1058277/pexels-photo-1058277.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1002740/pexels-photo-1002740.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  salon: [
    'https://images.pexels.com/photos/3993320/pexels-photo-3993320.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3065171/pexels-photo-3065171.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
}
PHOTOS.spa = PHOTOS.salon
PHOTOS.bakery = PHOTOS.cafe
PHOTOS.sweetshop = PHOTOS.cafe
PHOTOS.hotel = PHOTOS.restaurant

function useTemplateFonts(display, body) {
  useEffect(() => {
    const fams = [...new Set([display, body].filter(Boolean))]
    if (!fams.length) return
    const id = 'demo-fonts-' + fams.join('-').replace(/\s+/g, '')
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700`).join('&')}&display=swap`
    document.head.appendChild(link)
  }, [display, body])
}

/* ---------------- agency toolbar ---------------- */
function Toolbar({ business, demoId }) {
  const [publishing, setPublishing] = useState(false)
  const [url, setUrl] = useState(null)
  const shareUrl = url || (demoId && typeof window !== 'undefined' ? `${window.location.origin}/demo/${demoId}` : null)

  async function publish() {
    if (!demoId) return toast.error('Save this demo first.')
    setPublishing(true)
    try {
      const res = await api('/deployments', { method: 'POST', body: { business, demoId } })
      setUrl(res.liveUrl)
      await navigator.clipboard?.writeText(res.liveUrl).catch(() => {})
      toast.success('Published — link copied. Paste it into WhatsApp.')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="sticky top-0 z-[60] flex flex-wrap items-center gap-2 border-b border-[#24324A] bg-[#0F1724] px-4 py-2.5 text-[#EAE6DC]">
      <p className="mr-auto min-w-0 truncate text-sm">
        Demo site for <span className="font-semibold">{business?.name}</span>
      </p>
      {shareUrl && (
        <a href={shareUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-md border border-[#24324A] px-3 py-1.5 text-xs hover:bg-white/5">
          <ExternalLink className="h-3.5 w-3.5" /> Open
        </a>
      )}
      {business?.phone && shareUrl && (
        <a
          href={waLink(business.whatsapp || business.phone, `Hi! I made a free website demo for ${business.name}. Have a look: ${shareUrl}`)}
          target="_blank" rel="noreferrer"
          className="flex items-center gap-1.5 rounded-md border border-[#24324A] px-3 py-1.5 text-xs hover:bg-white/5"
        >
          <MessageCircle className="h-3.5 w-3.5" /> Send on WhatsApp
        </a>
      )}
      <button onClick={publish} disabled={publishing} className="flex items-center gap-1.5 rounded-md bg-[#F2A93B] px-3 py-1.5 text-xs font-semibold text-[#1A1206] disabled:opacity-60">
        {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
        {url ? 'Copy link again' : 'Publish & copy link'}
      </button>
    </div>
  )
}

/* ---------------- the site ---------------- */
export default function DemoPreview({ business = {}, demo = {}, demoId, mode = 'agency' }) {
  const brand = demo.brand || {}
  const primary = brand.primaryColor || '#1F4E79'
  const accent = brand.accentColor || '#E8B24D'
  const dark = brand.darkColor || '#1A1A1A'
  const displayFont = brand.fontDisplay || 'Fraunces'
  const bodyFont = brand.fontBody || 'Inter'
  useTemplateFonts(displayFont, bodyFont)

  const name = business.name || demo.navbar?.logoText || 'Your Business'
  const contact = demo.contact || {}
  const phone = business.phone || (contact.phone && /\d{6,}/.test(contact.phone) ? contact.phone : '')
  const whatsapp = business.whatsapp || phone
  const email = business.email || contact.email || ''
  const address = business.address || contact.address || ''
  const city = business.city || contact.city || ''
  const rating = Number(business.rating) > 0 ? Number(business.rating) : null
  const reviews = Number(business.reviewCount) > 0 ? Number(business.reviewCount) : null
  const hero = demo.hero || {}
  const photos = useMemo(() => {
    const own = [business.heroImage].filter(Boolean)
    return [...own, ...(PHOTOS[demo.category] || [])]
  }, [business.heroImage, demo.category])
  const services = (demo.services || []).slice(0, 6)
  const features = (demo.features || []).slice(0, 4)
  const testimonials = (demo.testimonials || []).slice(0, 3)
  const faq = (demo.faq || []).slice(0, 5)

  const [menu, setMenu] = useState(false)
  const [broken, setBroken] = useState({})
  const okPhotos = photos.filter((src) => !broken[src])
  const markBroken = (src) => () => setBroken((b) => ({ ...b, [src]: true }))
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [sent, setSent] = useState(false)

  const greet = `Hi ${name}, I found you on your website and would like to know more.`
  const onPrimary = onColor(primary)
  const onAccent = onColor(accent)

  async function submit(e) {
    e.preventDefault()
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: business.id || name, demoId, ...form }),
      })
    } catch {}
    setSent(true)
    if (whatsapp) {
      window.open(waLink(whatsapp, `Hi ${name}, I'm ${form.name}. ${form.message || "I'd like to know more."} My number: ${form.phone}`), '_blank')
    }
  }

  const links = [['About', 'about'], ['Services', 'services'], ['Reviews', 'reviews'], ['Contact', 'contact']]

  return (
    <div
      className="demo-site min-h-full bg-white"
      style={{ fontFamily: `'${bodyFont}', system-ui, sans-serif`, color: dark, '--p': primary, '--a': accent, '--d': dark }}
    >
      <style>{`
        .demo-site h1, .demo-site h2, .demo-site h3, .demo-site .dsp { font-family: '${displayFont}', Georgia, serif; letter-spacing: -0.015em; }
        .demo-site a:focus-visible, .demo-site button:focus-visible, .demo-site input:focus-visible, .demo-site textarea:focus-visible { outline: 2px solid ${accent}; outline-offset: 2px; }
        .demo-site .tint { background: color-mix(in srgb, ${primary} 6%, white); }
        .demo-site .line { border-color: color-mix(in srgb, ${dark} 12%, transparent); }
        .demo-site .soft { color: color-mix(in srgb, ${dark} 68%, white); }
      `}</style>

      {mode === 'agency' && <Toolbar business={business} demoId={demoId} />}

      {/* NAV */}
      <header className="sticky top-0 z-50 border-b line bg-white/95 backdrop-blur" style={mode === 'agency' ? { top: 49 } : undefined}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#top" className="dsp truncate text-xl font-bold" style={{ color: primary }}>{name}</a>
          <nav className="hidden items-center gap-7 text-sm md:flex">
            {links.map(([l, id]) => <a key={id} href={`#${id}`} className="soft hover:opacity-100">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            {phone && (
              <a href={`tel:${digits(phone)}`} className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold sm:flex" style={{ background: primary, color: onPrimary }}>
                <Phone className="h-4 w-4" /> Call now
              </a>
            )}
            <button onClick={() => setMenu((m) => !m)} className="grid h-10 w-10 place-items-center rounded-full md:hidden" aria-label="Menu">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="border-t line px-5 py-3 md:hidden">
            {links.map(([l, id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)} className="block py-2.5 text-base">{l}</a>)}
          </nav>
        )}
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            {brand.tagline && <p className="mb-4 text-sm font-medium" style={{ color: primary }}>{brand.tagline}</p>}
            <h1 className="text-[2.5rem] font-bold leading-[1.04] sm:text-5xl lg:text-6xl">{hero.headline || name}</h1>
            <p className="soft mt-5 max-w-xl text-lg leading-relaxed">{hero.subheadline}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {whatsapp ? (
                <a href={waLink(whatsapp, greet)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold" style={{ background: primary, color: onPrimary }}>
                  <MessageCircle className="h-5 w-5" /> {hero.ctaPrimary || 'Message us on WhatsApp'}
                </a>
              ) : (
                <a href="#contact" className="flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold" style={{ background: primary, color: onPrimary }}>{hero.ctaPrimary || 'Get in touch'}</a>
              )}
              <a href="#services" className="flex items-center justify-center rounded-full border-2 px-6 py-3.5 font-semibold" style={{ borderColor: primary, color: primary }}>
                {hero.ctaSecondary || 'See services'}
              </a>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              {rating && (
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4" style={{ fill: accent, color: accent }} />
                  <dt className="sr-only">Rating</dt><dd><b>{rating.toFixed(1)}</b>{reviews && <span className="soft"> from {reviews} Google reviews</span>}</dd>
                </div>
              )}
              {(address || city) && (
                <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" style={{ color: primary }} /><dt className="sr-only">Location</dt><dd className="soft max-w-[18rem] truncate">{address || city}</dd></div>
              )}
            </dl>
          </div>

          <div className="relative">
            {okPhotos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={okPhotos[0]} onError={markBroken(okPhotos[0])} alt="" className="aspect-[4/5] w-full rounded-[1.75rem] object-cover md:aspect-[4/4.6]" />
            ) : (
              <div className="flex aspect-[4/4.2] w-full flex-col justify-end rounded-[1.75rem] p-8" style={{ background: primary, color: onPrimary }}>
                <p className="dsp text-[5.5rem] font-bold leading-none opacity-90">{name.trim()[0]}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {services.slice(0, 4).map((s) => <li key={s.title} className="flex items-center gap-2"><DynIcon name={s.icon} className="h-4 w-4 opacity-80" />{s.title}</li>)}
                </ul>
              </div>
            )}
            {phone && (
              <a href={`tel:${digits(phone)}`} className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl">
                <span className="grid h-10 w-10 place-items-center rounded-full" style={{ background: accent, color: onAccent }}><Phone className="h-4 w-4" /></span>
                <span><span className="soft block text-xs">Call us</span><span className="font-semibold">{phone}</span></span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="tint">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_1.3fr]">
          <h2 className="text-3xl font-bold leading-tight md:text-[2.6rem]">{demo.about?.title || `About ${name}`}</h2>
          <div>
            <p className="soft text-lg leading-relaxed">{demo.about?.body}</p>
            {features.length > 0 && (
              <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f.title} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: primary, color: onPrimary }}><Check className="h-3.5 w-3.5" /></span>
                    <span><b className="block">{f.title}</b><span className="soft text-sm">{f.description}</span></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-lg text-3xl font-bold leading-tight md:text-[2.6rem]">What we offer</h2>
          <div className={`mt-10 grid gap-px overflow-hidden rounded-3xl border line sm:grid-cols-2 ${services.length % 3 === 0 ? 'lg:grid-cols-3' : ''}`} style={{ background: `color-mix(in srgb, ${dark} 12%, transparent)` }}>
            {services.map((s) => (
              <article key={s.title} className="bg-white p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${primary} 12%, white)`, color: primary }}>
                  <DynIcon name={s.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                <p className="soft mt-2 text-[15px] leading-relaxed">{s.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY (only when we have real photos for this trade) */}
      {okPhotos.length > 2 && (
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {okPhotos.slice(1, 5).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} onError={markBroken(src)} alt="" loading="lazy" className={`h-48 w-full rounded-2xl object-cover md:h-64 ${i % 2 ? 'md:mt-10' : ''}`} />
            ))}
          </div>
        </section>
      )}

      {/* REVIEWS */}
      {testimonials.length > 0 && (
        <section id="reviews" style={{ background: dark, color: '#fff' }}>
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-bold md:text-[2.6rem]">What customers say</h2>
              <p className="text-sm opacity-60">Sample reviews — your Google reviews go here.</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((t, i) => (
                <figure key={i} className="rounded-3xl p-7" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4" style={{ fill: accent, color: accent }} />)}</div>
                  <blockquote className="mt-4 text-[17px] leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 text-sm"><b>{t.name}</b>{t.role && <span className="opacity-60"> — {t.role}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faq.length > 0 && (
        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_1.5fr]">
          <h2 className="text-3xl font-bold leading-tight md:text-[2.6rem]">Common questions</h2>
          <div className="divide-y line border-y line">
            {faq.map((f, i) => (
              <details key={i} className="group py-5" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {f.q || f.question}
                  <span className="text-2xl transition group-open:rotate-45" style={{ color: primary }}>+</span>
                </summary>
                <p className="soft mt-3 leading-relaxed">{f.a || f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-5">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[2rem] px-8 py-12 md:flex-row md:items-center md:px-12" style={{ background: primary, color: onPrimary }}>
          <div>
            <h2 className="max-w-xl text-3xl font-bold leading-tight md:text-4xl">{demo.cta?.headline || `Visit ${name} today`}</h2>
            {demo.cta?.subheadline && <p className="mt-3 max-w-lg opacity-85">{demo.cta.subheadline}</p>}
          </div>
          <a href={whatsapp ? waLink(whatsapp, greet) : '#contact'} target={whatsapp ? '_blank' : undefined} rel="noreferrer" className="shrink-0 rounded-full px-7 py-4 font-semibold" style={{ background: accent, color: onAccent }}>
            {demo.cta?.button || 'Contact us'}
          </a>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold md:text-[2.6rem]">Find us</h2>
          <ul className="mt-8 space-y-5">
            {address && <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primary }} /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`} target="_blank" rel="noreferrer" className="hover:underline">{address}</a></li>}
            {phone && <li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primary }} /><a href={`tel:${digits(phone)}`} className="hover:underline">{phone}</a></li>}
            {email && <li className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primary }} /><a href={`mailto:${email}`} className="hover:underline">{email}</a></li>}
            <li className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primary }} /><span className="soft">Open daily — call to confirm timings</span></li>
          </ul>
          {address && (
            <iframe
              title={`Map of ${name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(`${name} ${address}`)}&z=15&output=embed`}
              className="mt-8 h-56 w-full rounded-2xl border line"
              loading="lazy"
            />
          )}
        </div>
        <form onSubmit={submit} className="tint rounded-3xl p-6 sm:p-8">
          <h3 className="text-2xl font-bold">Send us a message</h3>
          <p className="soft mt-1 text-sm">We usually reply within a few hours.</p>
          {sent ? (
            <p className="mt-8 flex items-center gap-2 rounded-2xl bg-white p-5 font-medium"><Check className="h-5 w-5" style={{ color: primary }} /> Thanks, {form.name.split(' ')[0] || 'there'} — we’ll be in touch.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {[['name', 'Your name', 'text', 'name'], ['phone', 'Phone number', 'tel', 'tel']].map(([k, label, type, ac]) => (
                <label key={k} className="block text-sm font-medium">{label}
                  <input type={type} autoComplete={ac} required value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1.5 w-full rounded-xl border line bg-white px-4 py-3 text-base" />
                </label>
              ))}
              <label className="block text-sm font-medium">How can we help?
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5 w-full rounded-xl border line bg-white px-4 py-3 text-base" />
              </label>
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 font-semibold" style={{ background: primary, color: onPrimary }}>
                <Send className="h-4 w-4" /> Send message
              </button>
            </div>
          )}
        </form>
      </section>

      <footer className="border-t line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="dsp font-bold" style={{ color: primary }}>{name}</span>
          <span className="soft">© {new Date().getFullYear()} {name}{city ? `, ${city}` : ''}</span>
        </div>
      </footer>

      {whatsapp && (
        <a
          href={waLink(whatsapp, greet)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl"
        >
          <MessageCircle className="h-7 w-7" />
        </a>
      )}
    </div>
  )
}
