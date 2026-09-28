const groups: { industry: string; clients: string[] }[] = [
  { industry: "Real Estate & Construction", clients: ["Ametek Buildtech India Pvt. Ltd.", "Supertech", "Workbox", "YG Estates Pvt. Ltd.", "Armstrong World Industries", "Alstrong"] },
  { industry: "Building Materials & Surfaces", clients: ["Stonelam Surfaces", "Stonex India Pvt. Ltd.", "Dev Abrasives", "Swastik Polymers"] },
  { industry: "Pipes & Industrial Manufacturing", clients: ["Atul Group (Atul Pipes)", "Miraj Pipes", "AIPL Abro", "AIPL Zorro Pvt. Ltd.", "Ajit Industries Pvt. Ltd.", "Prince Group"] },
  { industry: "Bath, Sanitary & Lighting", clients: ["Jaquar", "Ganga Bathware Products", "Eauset Bathing Solutions Pvt. Ltd.", "Ledvance (formerly OSRAM)", "Endo Lighting"] },
  { industry: "Food, Hospitality & QSR", clients: ["Chaayos (Sunshine Teahouse)", "Lite Bite Foods", "Lifestyle Food Pvt. Ltd.", "Shangri-La's Eros Hotel", "Shaantam Resort"] },
  { industry: "IT & Professional Services", clients: ["Evolutyz Corp", "Vinove Software & Services Pvt. Ltd.", "iLeads", "RMN & Associates"] },
  { industry: "Pharma & Healthcare", clients: ["Mankind Pharmaceuticals", "Biodeal Pharma Co.", "RWL Health World Ltd. (Fortis)"] },
  { industry: "International (Tanzania & Global)", clients: ["KOM Group (Tanzania)", "Pipe Industries Limited (Tanzania)", "AFIN Innovative Solutions Limited (Tanzania)", "IRC Group of Companies"] },
];

const tones = ["bg-primary text-primary-foreground", "bg-secondary text-secondary-foreground", "bg-accent text-accent-foreground"];

function initials(name: string) {
  return name.replace(/\(.*?\)/g, "").replace(/Pvt\.?|Ltd\.?|Co\.|&/gi, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function LogoTile({ name, i }: { name: string; i: number }) {
  return (
    <div className="group flex h-full items-center gap-3 rounded-md border border-border bg-card p-3 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-brand">
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-md font-display text-sm font-extrabold grayscale transition-all duration-300 group-hover:grayscale-0 ${tones[i % 3]}`}>{initials(name)}</span>
      <span className="text-sm font-bold leading-tight text-ink-soft transition-colors duration-300 group-hover:text-primary">{name}</span>
    </div>
  );
}

export function ClientsSection() {
  const all = groups.flatMap((g) => g.clients);
  return (
    <section className="overflow-hidden py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Our clients</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-extrabold text-foreground md:text-5xl">Trusted by leading brands across industries</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">From construction and manufacturing to hospitality, pharma and international markets.</p>
      </div>
      <div className="mt-10 flex w-max marquee-track gap-4 px-4">
        {[...all, ...all].map((n, i) => <div key={i} className="w-64 shrink-0"><LogoTile name={n} i={i} /></div>)}
      </div>
      <div className="mx-auto mt-14 grid max-w-7xl gap-6 px-5 md:grid-cols-2 lg:px-8">
        {groups.map((g, gi) => (
          <div key={g.industry} className="rounded-lg border border-border bg-card/60 p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-primary to-secondary" />
              <h3 className="font-display text-lg font-bold text-ink-soft">{g.industry}</h3>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {g.clients.map((c, ci) => <LogoTile key={c} name={c} i={gi + ci} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
