import { useCallback, useEffect, useRef, useState } from "react";

const VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4";

const EMAIL = "hello@mainframe.co";
const SENSITIVITY = 0.8;
const NAV_LINKS = ["Labs", "Studio", "Openings", "Shop"];
const ACTIONS = ["Pitch us an idea", "Come work here", "Send a brief hello", "See how we operate"];
const TYPEWRITER_TEXT = "Glad you stopped in. Good taste tends to find us. Now, what are we building?";

function useTypewriter(text: string, speed = 38, startDelay = 600) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      let i = 0;
      interval = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) window.clearInterval(interval);
      }, speed);
    }, startDelay);
    return () => {
      window.clearTimeout(start);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [text, speed, startDelay]);

  return { displayed: text.slice(0, count), done: count >= text.length };
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prevX = useRef<number | null>(null);
  const targetTime = useRef(0);
  const seeking = useRef(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const { displayed, done } = useTypewriter(TYPEWRITER_TEXT);

  // Actions fade in 400ms after load, independent of the typewriter.
  useEffect(() => {
    const t = window.setTimeout(() => setShowActions(true), 400);
    return () => window.clearTimeout(t);
  }, []);

  const seekToTarget = useCallback(() => {
    const video = videoRef.current;
    if (!video || seeking.current) return;
    if (Math.abs(video.currentTime - targetTime.current) < 0.001) return;
    seeking.current = true;
    video.currentTime = targetTime.current;
  }, []);

  // Horizontal mouse movement scrubs the video forward / backward.
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const video = videoRef.current;
      const x = e.clientX;
      if (prevX.current === null) {
        prevX.current = x;
        return;
      }
      const delta = x - prevX.current;
      prevX.current = x;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

      const offset = (delta / window.innerWidth) * SENSITIVITY * video.duration;
      targetTime.current = Math.min(video.duration, Math.max(0, targetTime.current + offset));
      seekToTarget();
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [seekToTarget]);

  // When a seek finishes, queue the next one only if the target has moved meanwhile.
  const onSeeked = () => {
    seeking.current = false;
    seekToTarget();
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => undefined);
  };

  return (
    <div>
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        onSeeked={onSeeked}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "70% center",
        }}
      />

      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5">
        <div className="flex items-center gap-3">
          <span
            className="text-[21px] sm:text-[26px] tracking-tight text-black"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Mainframe®
          </span>
          <span
            className="text-[25px] sm:text-[30px] text-black select-none"
            style={{ letterSpacing: "-0.02em" }}
          >
            ✳︎
          </span>
        </div>

        <nav className="hidden md:flex text-[23px] text-black">
          {NAV_LINKS.map((label, i) => (
            <span key={label}>
              <a href="#" className="hover:opacity-60 transition-opacity">
                {label}
              </a>
              {i < NAV_LINKS.length - 1 ? ",\u00a0" : null}
            </span>
          ))}
        </nav>

        <a
          href="#"
          className="hidden md:inline text-[23px] text-black underline underline-offset-2 hover:opacity-60 transition-opacity"
        >
          Get in touch
        </a>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
          className="md:hidden flex flex-col gap-[5px] p-1"
        >
          <span
            className="block w-6 h-[2px] bg-black transition-transform duration-300"
            style={{ transform: menuOpen ? "translateY(7px) rotate(45deg)" : "none" }}
          />
          <span
            className="block w-6 h-[2px] bg-black transition-opacity duration-300"
            style={{ opacity: menuOpen ? 0 : 1 }}
          />
          <span
            className="block w-6 h-[2px] bg-black transition-transform duration-300"
            style={{ transform: menuOpen ? "translateY(-7px) rotate(-45deg)" : "none" }}
          />
        </button>
      </header>

      {/* Mobile overlay */}
      <div
        className="md:hidden fixed inset-0 z-[9] bg-white/95 backdrop-blur-sm flex flex-col justify-center items-start px-8 gap-8 transition-opacity duration-300"
        style={{ opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? "auto" : "none" }}
        aria-hidden={!menuOpen}
      >
        {NAV_LINKS.map((label) => (
          <a
            key={label}
            href="#"
            onClick={() => setMenuOpen(false)}
            className="text-[32px] font-medium text-black"
          >
            {label}
          </a>
        ))}
        <a
          href="#"
          onClick={() => setMenuOpen(false)}
          className="text-[32px] font-medium text-black underline"
        >
          Get in touch
        </a>
      </div>

      {/* Hero */}
      <section
        className="relative z-[1] h-screen flex flex-col justify-end pb-12 md:justify-center md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden"
      >
        <div className="relative z-10 max-w-xl">
          <div
            className="pointer-events-none select-none mb-5 sm:mb-6"
            style={{
              fontSize: "clamp(18px, 4vw, 26px)",
              lineHeight: 1.3,
              fontWeight: 400,
              color: "#000",
              filter: "blur(4px)",
            }}
          >
            Hey there, meet A.R.I.A,
            <br />
            Mainframe&apos;s Adaptive Response Interface Agent
          </div>

          <p
            className="text-black mb-5 sm:mb-6"
            style={{
              fontSize: "clamp(18px, 4vw, 26px)",
              lineHeight: 1.35,
              fontWeight: 400,
              minHeight: 54,
            }}
          >
            {displayed}
            {!done && (
              <span
                className="inline-block w-[2px] h-[1.1em] bg-black align-middle ml-[2px]"
                style={{ animation: "blink 1s step-end infinite" }}
              />
            )}
          </p>

          <div
            className="flex flex-wrap gap-y-1"
            style={{
              opacity: showActions ? 1 : 0,
              transform: showActions ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 0.4s ease, transform 0.4s ease",
            }}
          >
            {ACTIONS.map((label) => (
              <button
                key={label}
                type="button"
                className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] hover:bg-black hover:text-white transition-colors duration-200"
                style={{ whiteSpace: "nowrap" }}
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center justify-center gap-2 sm:gap-3 text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] hover:bg-white hover:text-black transition-colors duration-200"
              style={{ whiteSpace: "nowrap" }}
            >
              <span>
                Reach us: <span className="underline underline-offset-1">{EMAIL}</span>
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="7" height="7" rx="1" />
                <rect x="1" y="1" width="7" height="7" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
