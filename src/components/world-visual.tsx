import { MapPin, Plane } from "lucide-react";

export function WorldVisual() {
  return <div className="relative mx-auto aspect-[5/4] w-full max-w-2xl" aria-label="Recruitment route from India to the UAE">
    <div className="absolute inset-0 rounded-full bg-ocean-soft opacity-70" />
    <svg viewBox="0 0 700 520" className="absolute inset-0 h-full w-full" role="img" aria-hidden="true">
      <g fill="none" stroke="currentColor" className="text-secondary/16" strokeWidth="1.2">
        <ellipse cx="350" cy="260" rx="300" ry="190"/><ellipse cx="350" cy="260" rx="240" ry="190"/><ellipse cx="350" cy="260" rx="140" ry="190"/><path d="M55 210h590M55 310h590M95 150h510M95 370h510"/>
      </g>
      <g fill="currentColor" className="text-secondary/20">
        <path d="M118 160l62-52 88 7 43 38-28 37-78 12-32 43-57-18-33-42zM188 256l69 4 41 61-12 99-40 28-32-75-46-60z"/>
        <path d="M334 115l79-38 117 34 62 54-34 40-73-4-29 49-53 11-30-49-65-34zM422 279l47-20 53 30-16 49-52 43-30-36z"/>
      </g>
      <path d="M447 248 Q 385 166 327 281" fill="none" stroke="currentColor" className="route-line text-primary" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="447" cy="248" r="8" fill="currentColor" className="text-primary"/><circle cx="327" cy="281" r="8" fill="currentColor" className="text-secondary"/>
    </svg>
    <div className="absolute left-[43%] top-[46%] rounded-md bg-glass px-3 py-2 text-xs font-bold text-secondary shadow-soft backdrop-blur-xl"><MapPin className="mr-1 inline size-3"/>India</div>
    <div className="absolute left-[65%] top-[39%] rounded-md bg-glass px-3 py-2 text-xs font-bold text-primary shadow-soft backdrop-blur-xl"><MapPin className="mr-1 inline size-3"/>UAE</div>
    <Plane className="float-plane absolute left-[56%] top-[33%] size-9 rotate-[-28deg] fill-primary text-primary" />
    <div className="absolute bottom-[12%] left-[6%] max-w-52 rounded-md border border-glass-border bg-glass p-4 shadow-soft backdrop-blur-xl"><span className="text-2xl font-bold text-secondary">2</span><span className="ml-2 text-xs font-bold uppercase text-muted-foreground">Global regions</span><p className="mt-1 text-xs text-muted-foreground">PAN India & Middle East</p></div>
  </div>;
}