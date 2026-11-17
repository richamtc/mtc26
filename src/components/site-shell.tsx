import { Link } from "@tanstack/react-router";
import { Menu, MessageCircle, Phone, Users, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HireTalentDialog } from "@/components/hire-talent-dialog";
import { useIsAdmin } from "@/lib/openings";
import logoAsset from "@/assets/myway-logo.png.asset.json";
import footerLogo from "@/assets/myway-logo-footer.png.asset.json";

const nav = [
  { label: "Home", to: "/" as const },
  { label: "Why Choose Us", to: "/why-choose-us" as const },
  { label: "AI Hiring Assistant", to: "/hiring-assistant" as const },
  { label: "Current Openings", to: "/openings" as const },
  { label: "Careers", to: "/careers" as const },
  { label: "Contact", to: "/contact" as const },
];

export function Brand({ logoClassName = "h-11 w-auto max-w-56 object-contain" }: { logoClassName?: string }) {
  return <Link to="/" aria-label="Myway Technical Consultants home" className="flex items-center gap-3">
    <img src={logoAsset.url} alt="Myway Technical Consultants" className={logoClassName} />
  </Link>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { isAdmin, isTeam } = useIsAdmin();
  const teamHref = isTeam ? (isAdmin ? "/admin/dashboard" : "/admin/openings") : "/auth";
  const teamLabel = isTeam ? (isAdmin ? "Team Dashboard" : "Manage Openings") : "Team Sign In";
  return <header className="sticky top-0 z-40 border-b border-border/70 bg-card shadow-[0_2px_18px_-12px_rgba(17,17,17,0.25)]">
    <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:h-24 lg:px-8">
      <Brand logoClassName="h-12 w-auto max-w-[46vw] object-contain sm:h-14 sm:max-w-64 lg:h-20" />
      <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
        {nav.map((item) => <Link key={item.to} to={item.to} activeProps={{ className: "text-primary" }} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">{item.label}</Link>)}
      </nav>
      <div className="hidden items-center gap-2 lg:flex"><Button variant="hero" size="sm" asChild><Link to={teamHref}><Users />{teamLabel}</Link></Button><HireTalentDialog><Button variant="ocean" size="sm"><Phone />Hire talent</Button></HireTalentDialog></div>
      <div className="mr-1 lg:hidden"><Button variant="hero" size="sm" asChild><Link to={teamHref} aria-label={teamLabel} title={teamLabel}><Users /><span className="hidden min-[420px]:inline">{isTeam ? (isAdmin ? "Dashboard" : "Openings") : "Team Sign In"}</span><span className="min-[420px]:hidden">Team</span></Link></Button></div>
      <Button variant="ghost" size="icon" className="size-14 [&_svg]:size-9! lg:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X className="size-9" /> : <Menu className="size-9" />}</Button>
    </div>
    {open && <nav aria-label="Mobile navigation" className="border-t border-border bg-background px-5 py-5 lg:hidden">
      <div className="flex flex-col gap-1">{nav.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 font-semibold text-foreground hover:bg-muted">{item.label}</Link>)}</div>
      <div className="mt-3 grid gap-2 border-t border-border pt-4"><Button variant="hero" asChild><Link to={teamHref} onClick={() => setOpen(false)}><Users />{teamLabel}</Link></Button><HireTalentDialog><Button variant="ocean" className="w-full"><Phone />Hire talent</Button></HireTalentDialog></div>
    </nav>}
  </header>;
}

export function SiteFooter() {
  return <footer className="bg-ink-soft text-primary-foreground">
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
      <div><img src={footerLogo.url} alt="Myway Technical Consultants" className="h-28 w-auto object-contain md:h-36" /><p className="mt-5 max-w-sm text-sm leading-7 text-primary-foreground/70">Delivering the Right Talent, Globally — across India, the UAE, and the Middle East.</p></div>
      <div><h3 className="text-sm font-bold uppercase text-primary">Explore</h3><div className="mt-4 flex flex-col gap-3 text-sm">{nav.map((item) => <Link key={item.to} to={item.to} className="text-primary-foreground/70 hover:text-primary-foreground">{item.label}</Link>)}</div></div>
      <div><h3 className="text-sm font-bold uppercase text-primary">Connect</h3><div className="mt-4 flex flex-col gap-3 text-sm text-primary-foreground/70"><a href="tel:+918743863895">+91 8743863895</a><a href="mailto:mywaytechnicals@gmail.com">mywaytechnicals@gmail.com</a></div></div>
    </div>
    <div className="border-t border-primary-foreground/10 px-5 py-5 text-center text-xs text-primary-foreground/55">© 2026 Myway Technical Consultants. All rights reserved.</div>
  </footer>;
}

export function WhatsAppButton() {
  return <a href="https://wa.me/918743863895" target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp" className="pulse-soft fixed bottom-5 right-5 z-50 grid size-14 place-items-center rounded-full bg-chart-2 text-primary-foreground shadow-soft transition-transform hover:-translate-y-1"><MessageCircle className="size-7" /></a>;
}