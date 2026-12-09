import { ArrowUpRight, BookOpen, CalendarDays, Check, ChevronRight, Globe2, Menu, MessageCircle, MoveRight, Phone, X } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { branchOptions, type BranchId } from "@shared/schoolData";
import { getBranchPreference, saveBranchPreference } from "@/lib/branchPreference";

const logo = "/manus-storage/edu_logo2_df42d310.png";
const heroImage = "/manus-storage/async-images/xLEEy6MydUWsLoloIRlBII/image-1.webp";
const classroomImage = "/manus-storage/async-images/xLEEy6MydUWsLoloIRlBII/image-2.webp";
const communityImage = "/manus-storage/async-images/xLEEy6MydUWsLoloIRlBII/image-3.webp";

function Brand() {
  return (
    <Link href="/" className="logo-lockup" aria-label="Imperial Educational Centre home">
      <img src={logo} alt="Imperial Educational Centre crest" />
      <div><strong>Imperial</strong><span>Educational Centre</span></div>
    </Link>
  );
}

export default function Home() {
  const [open, setOpen] = useState(false);
  const [branch, setBranch] = useState<BranchId>(getBranchPreference);
  const updateBranch = (nextBranch: BranchId) => {
    setBranch(nextBranch);
    saveBranchPreference(nextBranch);
  };
  const selectedBranch = branchOptions.find(item => item.id === branch) ?? branchOptions[0];
  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="site-header fixed inset-x-0 top-0 z-50">
        <div className="container flex h-[78px] items-center justify-between">
          <Brand />
          <nav className="desktop-nav flex items-center gap-7" aria-label="Primary navigation">
            <a href="#about" className="nav-link">About</a>
            <a href="#academics" className="nav-link">Academics</a>
            <a href="#branches" className="nav-link">Branches</a>
            <a href="#admissions" className="nav-link">Admissions</a>
            <a href="#news" className="nav-link">News</a>
            <a href="#contact" className="nav-link">Contact</a>
          </nav>
          <div className="flex items-center gap-3">
            <label className="branch-header-control hidden sm:flex">
              <select className="branch-select" value={branch} onChange={event => updateBranch(event.target.value as BranchId)} aria-label="Select branch">
                {branchOptions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <Link href="/portal" className="button-primary hidden sm:inline-flex">Open portal <ArrowUpRight size={15} /></Link>
            <button className="rounded-full border border-[#e8dfdd] p-2 sm:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {open && <div className="border-t border-[#e8dfdd] bg-[var(--paper)] px-6 py-5 sm:hidden">
          <div className="flex flex-col gap-4 text-sm font-semibold">
            {[['#about', 'About'], ['#academics', 'Academics'], ['#branches', 'Branches'], ['#admissions', 'Admissions'], ['#news', 'News'], ['#contact', 'Contact']].map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
            <div className="branch-switcher-mobile"><span className="eyebrow text-[var(--maroon)]">Choose a branch</span><div>{branchOptions.map(item => <button key={item.id} className={branch === item.id ? "selected" : ""} onClick={() => updateBranch(item.id)}>{item.label}</button>)}</div></div>
            <Link href="/portal" className="button-primary text-center">Open portal</Link>
          </div>
        </div>}
      </header>

      <main>
        <section className="hero-grid pt-[78px]">
          <div className="hero-copy reveal">
            <div className="eyebrow flex items-center gap-3 text-[var(--gold)]"><span className="h-px w-7 bg-[var(--gold)]" /> Two branches · {selectedBranch.label}</div>
            <h1 className="font-display">A serious start for a life of learning.</h1>
            <p>Imperial Educational Centre is a warm, ambitious community where disciplined scholarship meets the confidence to ask better questions. You are viewing the {selectedBranch.label} experience.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a className="button-ghost" href="#admissions">Explore admissions <MoveRight className="ml-2" size={15} /></a>
              <a className="flex items-center gap-2 px-3 text-sm font-semibold text-white/70 hover:text-white" href="#about">Our story <ChevronRight size={15} /></a>
            </div>
            <div className="mt-20 flex gap-12 border-t border-white/20 pt-5 text-white/65">
              <div><strong className="font-display text-2xl text-white">16:1</strong><div className="mt-1 text-[.68rem] uppercase tracking-[.14em]">Student / teacher</div></div>
              <div><strong className="font-display text-2xl text-white">96%</strong><div className="mt-1 text-[.68rem] uppercase tracking-[.14em]">Daily attendance</div></div>
            </div>
          </div>
          <div className="hero-art reveal-delay">
            <img className="hero-photo" src={heroImage} alt="Imperial students in uniform gathered on campus" />
            <div className="hero-photo-wash" />
            <img className="hero-logo" src={logo} alt="Imperial Educational Centre official crest" />
            <div className="hero-caption">Knowledge is a practice. Character is a choice. Community is how we grow.</div>
            <div className="absolute right-[10%] top-[10%] text-right text-[.65rem] font-bold uppercase tracking-[.2em] text-white/50">The Imperial<br />standard</div>
          </div>
        </section>

        <div className="maroon-band">
          <div className="container marquee"><span>Curious minds · confident voices · principled action · </span><span>Curious minds · confident voices · principled action · </span></div>
        </div>

        <section id="about" className="section-pad bg-[var(--paper)]">
          <div className="container editorial-grid">
            <div><div className="section-label eyebrow">01 · Our approach</div><h2 className="font-display mt-8">More than a place to learn.</h2></div>
            <div className="max-w-[600px] pt-2">
              <p className="dropcap text-lg leading-[1.8] text-[var(--ink-soft)]">At Imperial, we believe strong results begin with strong relationships. Our classrooms are rigorous and attentive, giving every learner the structure to master the fundamentals and the freedom to develop a point of view.</p>
              <div className="mt-14 grid gap-9 sm:grid-cols-3">
                {[['01', 'High expectations', 'Clear routines and ambitious targets help learners see what they are capable of.'], ['02', 'Visible care', 'Teachers know their learners well and make progress a shared project.'], ['03', 'Wider horizons', 'Clubs, trips and conversation make the world feel close and full of possibility.']].map(([num, title, copy]) => <div className="feature-card" key={num}><div className="number">{num}</div><h3>{title}</h3><p>{copy}</p></div>)}
              </div>
            </div>
          </div>
          <div className="container showcase-grid mt-16">
            <figure className="showcase-image showcase-image-wide">
              <img src={classroomImage} alt="Imperial students learning together in a classroom" />
              <figcaption><span className="eyebrow text-[var(--gold)]">Learning in practice</span><strong className="font-display">Curiosity has a place at every table.</strong></figcaption>
            </figure>
            <figure className="showcase-image">
              <img src={communityImage} alt="Imperial students walking together across campus" />
              <figcaption><span className="eyebrow text-[var(--gold)]">Life at Imperial</span><strong className="font-display">A community that moves together.</strong></figcaption>
            </figure>
          </div>
        </section>

        <section id="branches" className="section-pad bg-[#f0eae7]">
          <div className="container grid gap-12 lg:grid-cols-[.7fr_1.3fr] lg:items-start">
            <div><div className="section-label eyebrow">02 · Our branches</div><h2 className="font-display mt-7 text-5xl leading-[1.02] tracking-[-.05em] sm:text-6xl">Two branches.<br />One standard.</h2><p className="mt-6 max-w-[330px] text-sm leading-7 text-[var(--ink-soft)]">Choose the campus that is right for your family. Both branches share the same Imperial approach, uniform and promise of visible care.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">{branchOptions.map(item => <button key={item.id} className={`branch-card ${branch === item.id ? "selected" : ""}`} onClick={() => updateBranch(item.id)}><div className="flex items-start justify-between"><span className="number">0{item.id === "matoke" ? "1" : "2"}</span><ArrowUpRight size={18} /></div><h3 className="font-display">{item.label}</h3><p>{item.description}</p><span className="mt-5 inline-flex text-[.68rem] font-bold uppercase tracking-[.12em]">{branch === item.id ? "Selected branch" : "View branch"} <ChevronRight size={14} className="ml-1" /></span></button>)}</div>
          </div>
        </section>

        <section id="academics" className="section-pad maroon-band">
          <div className="container">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><div className="section-label eyebrow text-white/80">03 · Academics</div><h2 className="font-display mt-6 max-w-[650px] text-4xl leading-[1.05] tracking-[-.04em] sm:text-6xl">Depth first. Then, direction.</h2></div><p className="max-w-[320px] text-sm leading-7 text-white/65">A broad, connected curriculum that gives learners the knowledge and habits to choose their next chapter well.</p></div>
            <div className="mt-14 grid gap-3 md:grid-cols-3">
              {[{ num: "01", title: "Early years", copy: "A secure foundation in language, number and the joy of discovery.", Icon: BookOpen }, { num: "02", title: "Primary school", copy: "Confident foundations, creative expression and the discipline to keep going.", Icon: Globe2 }, { num: "03", title: "Secondary school", copy: "Subject mastery, independent thinking and a clear line to future study.", Icon: CalendarDays }].map(({ num, title, copy, Icon }) => <div className="academic-card" key={num}><div className="flex items-center justify-between"><span className="number text-[var(--gold)]">{num}</span><Icon size={22} strokeWidth={1.4} className="text-white/65" /></div><div><h3>{title}</h3><p>{copy}</p><a href="#contact" className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-[var(--gold)]">Learn more <ArrowUpRight size={14} /></a></div></div>)}
            </div>
          </div>
        </section>

        <section id="admissions" className="section-pad">
          <div className="container grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
            <div><div className="section-label eyebrow">04 · Admissions</div><h2 className="font-display mt-7 text-5xl leading-[1.02] tracking-[-.05em] sm:text-7xl">Find your place here.</h2><p className="mt-7 max-w-[390px] leading-7 text-[var(--ink-soft)]">The best way to understand Imperial is to spend time with us. Come for a tour, stay for a conversation.</p><a href="#contact" className="button-primary mt-8 inline-flex items-center gap-2">Start a conversation <ArrowUpRight size={15} /></a></div>
            <div className="admissions-callout"><div className="eyebrow text-[var(--maroon)]">2026 / 27 entry</div><h3 className="font-display">A clear next step for your family.</h3><p className="max-w-[530px] text-sm leading-7 text-[var(--ink-soft)]">Our admissions team will guide you through visits, assessments and the questions that matter to your child’s future.</p><div className="mt-8 grid gap-4 border-t border-[var(--line)] pt-7 sm:grid-cols-2">{['Book a campus tour', 'Meet our admissions team', 'Understand entry points', 'Ask about scholarships'].map(item => <div className="flex items-center gap-3 text-sm font-semibold" key={item}><span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--maroon-soft)] text-[var(--maroon)]"><Check size={14} /></span>{item}</div>)}</div></div>
          </div>
        </section>

        <section id="news" className="section-pad bg-[#f0eae7]">
          <div className="container grid gap-12 lg:grid-cols-[.6fr_1.4fr]">
            <div><div className="section-label eyebrow">05 · From campus</div><h2 className="font-display mt-7 text-5xl tracking-[-.05em] sm:text-6xl">Notes from Imperial.</h2><p className="mt-6 max-w-[290px] text-sm leading-7 text-[var(--ink-soft)]">The moments, ideas and milestones shaping our school community this term.</p></div>
            <div>{[['01 May 2026', 'When a question becomes a habit', 'How our classrooms make space for the productive struggle behind lasting understanding.'], ['24 Apr 2026', 'Imperial athletes bring home the cup', 'A joyful afternoon of teamwork, focus and house spirit at this term’s inter-school meet.'], ['12 Apr 2026', 'A library built for lingering', 'Our refreshed library opens with more quiet corners, more conversation and a few unexpected treasures.']].map(([date, title, copy]) => <article className="news-card" key={title}><div className="eyebrow text-[var(--maroon)]">{date}</div><h3>{title}</h3><p>{copy}</p><a className="mt-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-[var(--maroon)]" href="#contact">Read story <ArrowUpRight size={14} /></a></article>)}</div>
          </div>
        </section>

        <section id="contact" className="section-pad">
          <div className="container"><div className="contact-panel grid gap-12 lg:grid-cols-[1fr_.8fr] lg:items-end"><div><div className="eyebrow text-[var(--gold)]">06 · Contact</div><h2 className="font-display mt-6 max-w-[590px] text-5xl leading-[1.04] tracking-[-.05em] sm:text-7xl">Let’s make the next step feel clear.</h2><p className="mt-7 max-w-[450px] text-sm leading-7 text-white/65">Questions about admissions, academics or daily life at Imperial? Our team would be glad to hear from you.</p></div><div className="space-y-5 border-t border-white/20 pt-6 lg:border-l lg:border-t-0 lg:pl-10"><div className="flex items-center gap-3 text-sm"><Phone size={17} className="text-[var(--gold)]" /> +234 803 000 2026</div><div className="flex items-center gap-3 text-sm"><MessageCircle size={17} className="text-[var(--gold)]" /> admissions@imperialcentre.edu</div><div className="flex items-center gap-3 text-sm"><Globe2 size={17} className="text-[var(--gold)]" /> Matoke branch · St. Stephen branch</div><a href="mailto:admissions@imperialcentre.edu" className="button-ghost mt-4 inline-flex">Send an enquiry <ArrowUpRight className="ml-2" size={15} /></a></div></div></div>
        </section>
      </main>

      <footer className="border-t border-[var(--line)] py-8"><div className="container flex flex-col justify-between gap-5 text-xs text-[var(--ink-soft)] sm:flex-row sm:items-center"><Brand /><div>© 2026 Imperial Educational Centre. Learning with purpose.</div><Link href="/portal" className="font-bold text-[var(--maroon)]">Portal login <ArrowUpRight className="ml-1 inline" size={13} /></Link></div></footer>
    </div>
  );
}
