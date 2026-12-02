import { useEffect, useRef, useState } from "react";
import { Portal } from "./Portal";

/* A one-minute video guide for "Tell IT about this computer": where to press, what the browser and Windows may ask, and what happens next.
   It is shown from three places that all lead to the same task: the first-time setup, the reminder on Home (for people who skipped it) and
   Your account > This computer. The files are served by this server (public/videos/: video, poster, English captions); nothing is loaded from the internet. */

const VIDEO = "/videos/send-computer-details";

export function HowToDialog({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); back?.focus?.(); };
  }, [onClose]);
  return (
    <Portal>
      <div className="backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-[2px] sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div role="dialog" aria-modal="true" aria-label="Video guide: send this computer's details" className="dialog-in w-full max-w-3xl overflow-hidden rounded-3xl bg-surface text-fg shadow-2xl ring-1 ring-black/5">
          <div className="brand-stripe" />
          <div className="flex items-center gap-3 px-5 pb-3 pt-4 sm:px-6">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ok">Video guide · about a minute</p>
              <h2 className="truncate text-lg font-extrabold sm:text-xl">Send this computer's details to IT</h2>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm font-semibold text-neutral-500 ring-1 ring-inset ring-stone-300 hover:bg-stone-100 hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green">Close</button>
          </div>
          <div className="px-3 sm:px-6">
            <video className="aspect-video w-full rounded-xl bg-black" controls autoPlay playsInline preload="metadata" poster={`${VIDEO}.jpg`}>
              <source src={`${VIDEO}.mp4`} type="video/mp4" />
              <track kind="captions" srcLang="en" label="English" src={`${VIDEO}.vtt`} default />
              Your browser cannot play this video. The steps are written below.
            </video>
          </div>
          <ol className="mx-5 mb-5 mt-4 list-decimal space-y-1 pl-5 text-sm text-neutral-600 sm:mx-6">
            <li>Press <b className="text-fg">Send this computer's details</b>. A small file downloads.</li>
            <li>If the browser asks, choose <b className="text-fg">Keep</b>, then open the file.</li>
            <li>If Windows says it "protected your PC", choose <b className="text-fg">More info</b>, then <b className="text-fg">Run anyway</b>.</li>
            <li>A small window runs and closes by itself. The helpdesk then shows your computer's make and model.</li>
          </ol>
        </div>
      </div>
    </Portal>
  );
}

/** The invitation to watch: a small video card (a picture from the video with a play button and its length, what it is, and why to bother), so it reads as
    "something to press" and not as one more link. The whole card is the button. */
export function WatchHow({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Watch the video guide: how to send your computer's details, about a minute"
        className={`watch-card group flex w-full max-w-md items-stretch gap-3 overflow-hidden rounded-2xl bg-surface p-2 pr-4 text-left shadow-sm ring-1 ring-inset ring-stone-300 transition hover:shadow-md hover:ring-2 hover:ring-brand-green focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green ${className}`}>
        <span className="relative block aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-black sm:w-40">
          <img className="watch-thumb h-full w-full object-cover" src={`${VIDEO}.jpg`} alt="" loading="lazy" width={640} height={360} />
          <span className="absolute inset-0 bg-black/30" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="watch-play relative grid h-10 w-10 place-items-center rounded-full bg-brand-green text-ink shadow-lg transition-transform sm:h-11 sm:w-11" aria-hidden>
              <svg viewBox="0 0 24 24" className="relative h-4 w-4 translate-x-[1px]" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
            </span>
          </span>
          <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">1:15</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col justify-center py-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ok">Video guide</span>
          <span className="text-[15px] font-extrabold leading-tight">Not sure what to click? Watch first</span>
          <span className="mt-0.5 text-xs leading-snug text-neutral-500">Every step, including the warnings your browser and Windows may show.</span>
        </span>
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 self-center text-neutral-400 transition group-hover:translate-x-1 group-hover:text-ok" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </button>
      {open && <HowToDialog onClose={() => setOpen(false)} />}
    </>
  );
}
