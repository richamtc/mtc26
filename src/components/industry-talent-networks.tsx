import { useState } from "react";
import {
  Building2,
  ChevronRight,
  Factory,
  HeartPulse,
  Hotel,
  Laptop,
  Lightbulb,
  PanelsTopLeft,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Industry = {
  name: string;
  shortName: string;
  icon: LucideIcon;
  overview: string;
  positions: string[];
  clients: string[];
};

const industries: Industry[] = [
  {
    name: "Real Estate & Construction",
    shortName: "Real Estate",
    icon: Building2,
    overview: "We support developers, contractors and workplace businesses with project-led and corporate hiring, from site execution through commercial leadership.",
    positions: ["Project Manager", "Civil Engineer", "Site Engineer", "Quantity Surveyor", "MEP Engineer", "Sales & CRM Manager", "Procurement Manager", "Facility Manager"],
    clients: ["Ametek Buildtech India Pvt. Ltd.", "Supertech", "Workbox", "YG Estates Pvt. Ltd.", "Armstrong World Industries", "Alstrong"],
  },
  {
    name: "Building Materials & Surfaces",
    shortName: "Materials & Surfaces",
    icon: PanelsTopLeft,
    overview: "Our network covers architectural surfaces, stone, abrasives and polymer products, connecting technical knowledge with strong channel and project-sales capability.",
    positions: ["Area Sales Manager", "Specification Manager", "Architect Relations Manager", "Plant Head", "Quality Manager", "Production Engineer", "Export Manager", "Supply Chain Manager"],
    clients: ["Stonelam Surfaces", "Stonex India Pvt. Ltd.", "Dev Abrasives", "Swastik Polymers"],
  },
  {
    name: "Pipes & Industrial Manufacturing",
    shortName: "Manufacturing",
    icon: Factory,
    overview: "We close plant, operations and commercial requirements for industrial manufacturers, with hiring coverage from skilled professionals to senior functional leaders.",
    positions: ["Plant Head", "Production Manager", "Maintenance Engineer", "Quality Engineer", "Tool & Die Engineer", "Purchase Manager", "Sales Manager", "Operations Head"],
    clients: ["Atul Group (Atul Pipes)", "Miraj Pipes", "AIPL Abro", "AIPL Zorro Pvt. Ltd.", "Ajit Industries Pvt. Ltd.", "Prince Group"],
  },
  {
    name: "Bath, Sanitary & Lighting",
    shortName: "Bath & Lighting",
    icon: Lightbulb,
    overview: "We understand specification-led sales, retail channels and product operations across sanitaryware, wellness and professional lighting businesses.",
    positions: ["Regional Sales Manager", "Channel Sales Manager", "Lighting Designer", "Product Manager", "Key Account Manager", "Service Engineer", "Retail Manager", "Business Development Head"],
    clients: ["Jaquar", "Ganga Bathware Products", "Eauset Bathing Solutions Pvt. Ltd.", "Ledvance (formerly OSRAM)", "Endo Lighting"],
  },
  {
    name: "Food, Hospitality & QSR",
    shortName: "Food & Hospitality",
    icon: Hotel,
    overview: "For hotels, resorts, restaurant groups and food businesses, we recruit guest-facing teams, operational specialists and multi-unit leadership.",
    positions: ["Restaurant Manager", "Executive Chef", "F&B Manager", "Hotel Sales Manager", "Front Office Manager", "Purchase Manager", "Quality Manager", "Cluster Operations Head"],
    clients: ["Chaayos (Sunshine Teahouse)", "Lite Bite Foods", "Lifestyle Food Pvt. Ltd.", "Shangri-La's Eros Hotel", "Shaantam Resort"],
  },
  {
    name: "IT & Professional Services",
    shortName: "IT & Services",
    icon: Laptop,
    overview: "We help technology and professional-services teams hire delivery, product, sales and support talent across junior, middle, senior and leadership levels.",
    positions: ["Software Engineer", "Technical Lead", "Product Manager", "Business Analyst", "UI/UX Designer", "Cloud Engineer", "Sales Manager", "Delivery Head"],
    clients: ["Evolutyz Corp", "Vinove Software & Services Pvt. Ltd.", "iLeads", "RMN & Associates"],
  },
  {
    name: "Pharma & Healthcare",
    shortName: "Pharma & Healthcare",
    icon: HeartPulse,
    overview: "Our healthcare network supports regulated manufacturing, hospital operations and commercial teams where role fit, credentials and screening are critical.",
    positions: ["Production Chemist", "QA/QC Manager", "Regulatory Affairs Manager", "Medical Representative", "Hospital Administrator", "Pharmacist", "R&D Scientist", "Business Unit Head"],
    clients: ["Mankind Pharmaceuticals", "Biodeal Pharma Co.", "RWL Health World Ltd. (Fortis)"],
  },
  {
    name: "International Recruitment",
    shortName: "International",
    icon: Waves,
    overview: "We source India-based and local-market talent for international employers, with experience supporting technical and commercial requirements in Tanzania, the UAE and the Middle East.",
    positions: ["Project Engineer", "Plant Manager", "Production Supervisor", "Sales Manager", "Finance Manager", "Procurement Specialist", "Skilled Technician", "Country Operations Head"],
    clients: ["KOM Group (Tanzania)", "Pipe Industries Limited (Tanzania)", "AFIN Innovative Solutions Limited (Tanzania)", "IRC Group of Companies"],
  },
];

export function IndustryTalentNetworks() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = industries[activeIndex] ?? industries[0];
  if (!active) return null;
  const ActiveIcon = active.icon;

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
      <div className="max-w-2xl">
        <p className="mb-3 text-sm font-bold uppercase text-primary">Industry expertise</p>
        <h2 className="text-3xl font-extrabold leading-tight text-foreground md:text-5xl">Talent networks built around your world</h2>
        <p className="mt-5 leading-7 text-muted-foreground">Choose an industry to explore our sector experience, the positions we recruit for, and the clients we have supported.</p>
      </div>

      <div className="mt-12 grid overflow-hidden rounded-md border border-border bg-card shadow-soft lg:grid-cols-[20rem_1fr]">
        <div className="min-w-0 border-b border-border bg-ocean-soft p-3 lg:border-b-0 lg:border-r">
          <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible" role="tablist" aria-label="Industries">
            {industries.map((industry, index) => {
              const Icon = industry.icon;
              const selected = index === activeIndex;
              return (
                <Button
                  key={industry.name}
                  id={`industry-tab-${index}`}
                  role="tab"
                  aria-selected={selected}
                  aria-controls="industry-detail"
                  variant="ghost"
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "h-auto min-w-max justify-start px-4 py-3 text-left lg:w-full lg:min-w-0",
                    selected ? "bg-background text-secondary shadow-sm hover:bg-background hover:text-secondary" : "text-ink-soft hover:bg-background/70",
                  )}
                >
                  <Icon className={cn("size-5", selected ? "text-primary" : "text-secondary")} />
                  <span className="whitespace-normal font-bold">{industry.shortName}</span>
                  <ChevronRight className={cn("ml-auto hidden size-4 lg:block", selected ? "text-primary" : "text-muted-foreground")} />
                </Button>
              );
            })}
          </div>
        </div>

        <div
          id="industry-detail"
          role="tabpanel"
          aria-labelledby={`industry-tab-${activeIndex}`}
          className="min-w-0 p-6 md:p-10"
        >
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground shadow-brand"><ActiveIcon className="size-6" /></span>
            <div>
              <p className="text-xs font-bold uppercase text-secondary">Sector focus</p>
              <h3 className="mt-1 text-2xl font-extrabold text-foreground md:text-3xl">{active.name}</h3>
            </div>
          </div>
          <p className="mt-6 max-w-3xl leading-7 text-muted-foreground">{active.overview}</p>

          <div className="mt-9 grid gap-9 xl:grid-cols-2">
            <div>
              <h4 className="font-display text-sm font-extrabold uppercase text-foreground">Positions we recruit for</h4>
              <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {active.positions.map((position) => (
                  <li key={position} className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
                    <span className="size-1.5 shrink-0 rounded-full bg-primary" />{position}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-display text-sm font-extrabold uppercase text-foreground">Relevant client experience</h4>
              <div className="mt-4 flex flex-wrap gap-2">
                {active.clients.map((client) => (
                  <span key={client} className="rounded-md border border-border bg-ocean-soft px-3 py-2 text-sm font-bold leading-snug text-ink-soft">{client}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}