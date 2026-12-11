"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Moon, Pause, Play, Sun } from "lucide-react";

type Light = "day" | "night";
const root = "/prism/village/";
const lights: Light[] = ["day", "night"];

export function VillageFilm() {
  const container = useRef<HTMLDivElement>(null);
  const videos = useRef<Partial<Record<Light, HTMLVideoElement>>>({});
  const [selected, select] = useState<Light>("day");
  const [visible, show] = useState<Light>("day");
  const [nightRequested, requestNight] = useState(false);
  const [enabled, enable] = useState(false);
  const [running, run] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabActive, setTabActive] = useState(true);
  const [canExpand, setCanExpand] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const data = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    const preference = () => {
      const automatic = !motion.matches && !data.connection?.saveData;
      enable(automatic);
      run(automatic);
    };
    const onVisibility = () => setTabActive(!document.hidden);
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    if (container.current) observer.observe(container.current);
    setCanExpand(
      Boolean(
        document.fullscreenEnabled && container.current?.requestFullscreen,
      ),
    );
    const syncFullscreen = () =>
      setExpanded(document.fullscreenElement === container.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    preference();
    onVisibility();
    motion.addEventListener("change", preference);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", syncFullscreen);
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (selected === visible) return;
    const next = videos.current[selected];
    const previous = videos.current[visible];
    if (!enabled || !next || !previous) {
      show(selected);
      return;
    }
    const reveal = () => show(selected);
    const matchFrame = () => {
      const time = Math.min(previous.currentTime, next.duration || 0);
      if (Math.abs(next.currentTime - time) < 1 / 30) reveal();
      else {
        next.addEventListener("seeked", reveal, { once: true });
        next.currentTime = time;
      }
    };
    if (next.readyState >= 2) matchFrame();
    else next.addEventListener("loadeddata", matchFrame, { once: true });
    next.addEventListener("error", reveal, { once: true });
    return () => {
      next.removeEventListener("loadeddata", matchFrame);
      next.removeEventListener("seeked", reveal);
      next.removeEventListener("error", reveal);
    };
  }, [enabled, selected, visible]);

  useEffect(() => {
    let current = true;
    for (const light of lights) {
      const video = videos.current[light];
      if (!video) continue;
      if (light === visible && running && enabled && inView && tabActive) {
        void video.play().catch((error: DOMException) => {
          if (current && error.name !== "AbortError") run(false);
        });
      } else video.pause();
    }
    return () => {
      current = false;
    };
  }, [visible, running, enabled, inView, tabActive]);

  function togglePlay() {
    const video = videos.current[visible];
    if (!running && ended && video) {
      video.currentTime = 0;
      setEnded(false);
    }
    enable(true);
    run(!running);
  }

  return (
    <div className="film-stage" ref={container}>
      {lights.map((light) => (
        <video
          key={light}
          ref={(node) => {
            if (node) videos.current[light] = node;
          }}
          aria-hidden="true"
          className={visible === light ? "film-layer shown" : "film-layer"}
          src={
            enabled && (light === "day" || nightRequested)
              ? root + light + ".mp4"
              : undefined
          }
          poster={root + light + ".webp"}
          preload={enabled ? "auto" : "none"}
          muted
          playsInline
          disablePictureInPicture
          onEnded={() => {
            if (light === visible) {
              run(false);
              setEnded(true);
            }
          }}
        />
      ))}
      <div className="film-hud">
        <span className="film-location">
          Overworld <i>/</i> Summit village
        </span>
        <div
          className="film-controls"
          role="group"
          aria-label="Village film controls"
        >
          {lights.map((light) => {
            const Icon = light === "day" ? Sun : Moon;
            return (
              <button
                key={light}
                type="button"
                aria-pressed={selected === light}
                onClick={() => {
                  if (light === "night") requestNight(true);
                  select(light);
                }}
              >
                <Icon size={15} aria-hidden="true" />
                {light === "day" ? "Day" : "Night"}
              </button>
            );
          })}
          <button
            type="button"
            className="film-play"
            onClick={togglePlay}
            aria-label={
              running
                ? "Pause village film"
                : ended
                  ? "Replay village film"
                  : "Play village film"
            }
            title={running ? "Pause" : ended ? "Replay" : "Play"}
          >
            {running ? (
              <Pause size={15} aria-hidden="true" />
            ) : (
              <Play size={15} aria-hidden="true" />
            )}
          </button>
          {canExpand && (
            <button
              type="button"
              className="film-expand"
              aria-label={
                expanded ? "Exit fullscreen" : "View village fullscreen"
              }
              title={expanded ? "Exit fullscreen" : "View fullscreen"}
              onClick={() => {
                const request = expanded
                  ? document.exitFullscreen()
                  : container.current?.requestFullscreen();
                void request?.catch(() => setCanExpand(false));
              }}
            >
              {expanded ? (
                <Minimize size={15} aria-hidden="true" />
              ) : (
                <Maximize size={15} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
