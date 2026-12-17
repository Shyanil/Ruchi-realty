import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MOBILE_SHOWREEL, SHOWREEL } from "../data/siteData";
import {
  HERO_MOBILE_MEDIA_QUERY,
  selectHeroShowreelSrc,
  shouldRecoverHeroPlayback,
} from "../utils/heroVideo";

const SOUND_HEADER_SCROLL_THRESHOLD = 1;
const STALL_RECOVERY_DELAY_MS = 4000;
const PAUSE_RECOVERY_DELAY_MS = 150;
const MAX_STALL_RECOVERIES = 3;
const MAX_ERROR_RETRIES = 2;

export default function Hero() {
  const heroRef = useRef(null);
  const vid = useRef(null);
  const retryTimer = useRef(null);
  const pauseTimer = useRef(null);
  const stallTimer = useRef(null);
  const heroInView = useRef(true);
  const userWantsSound = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const stallRecoveriesRef = useRef(0);
  const errorRetriesRef = useRef(0);
  const resumeTimeRef = useRef(0);
  const lastProgressAtRef = useRef(0);
  const [videoSrc, setVideoSrc] = useState("");
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [soundHost, setSoundHost] = useState(null);

  const clearTimers = useCallback(() => {
    window.clearTimeout(retryTimer.current);
    window.clearTimeout(pauseTimer.current);
    window.clearTimeout(stallTimer.current);
    retryTimer.current = null;
    pauseTimer.current = null;
    stallTimer.current = null;
  }, []);

  const syncReadyState = useCallback((video) => {
    if (video && !video.paused && video.readyState >= 2) {
      setVideoReady(true);
      setVideoFailed(false);
    }
  }, []);

  const attemptPlay = useCallback(({ fromGesture = false } = {}) => {
    const video = vid.current;
    if (!video || !video.getAttribute("src")) return;
    if (!fromGesture && (document.visibilityState !== "visible" || !heroInView.current)) return;

    if (!userWantsSound.current) {
      video.muted = true;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          autoplayBlockedRef.current = false;
          syncReadyState(video);
        })
        .catch(() => {
          // If unmuted autoplay is rejected (e.g. after scroll or power-mode change),
          // fall back to muted playback so the hero video keeps running.
          if (!video.muted) {
            userWantsSound.current = false;
            video.muted = true;
            setSoundOn(false);
            video.play()
              .then(() => {
                autoplayBlockedRef.current = false;
                syncReadyState(video);
              })
              .catch(() => {
                autoplayBlockedRef.current = true;
              });
            return;
          }
          autoplayBlockedRef.current = true;
        });
    } else {
      syncReadyState(video);
    }
  }, [syncReadyState]);

  useEffect(() => {
    setSoundHost(document.querySelector("[data-hero-sound-slot]"));
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(HERO_MOBILE_MEDIA_QUERY);
    const updateSrc = () => {
      const nextSrc = selectHeroShowreelSrc(mediaQuery.matches, {
        desktop: SHOWREEL,
        mobile: MOBILE_SHOWREEL,
      });
      setVideoSrc((prev) => (prev === nextSrc ? prev : nextSrc));
    };

    updateSrc();
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", updateSrc);
      return () => mediaQuery.removeEventListener("change", updateSrc);
    }
    mediaQuery.addListener(updateSrc);
    return () => mediaQuery.removeListener(updateSrc);
  }, []);

  useEffect(() => {
    let raf;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (vid.current) {
          if (y < window.innerHeight && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const scale = 1 + Math.min(y / window.innerHeight, 1) * 0.14;
            vid.current.style.transform = `scale(${scale.toFixed(4)})`;
          }

          // The sound control leaves with the transparent hero header, so mute
          // the video at the same point to avoid audio without a visible control.
          if (y > SOUND_HEADER_SCROLL_THRESHOLD) {
            if (!vid.current.muted) {
              vid.current.muted = true;
              setSoundOn(false);
            }
          } else if (userWantsSound.current && vid.current.muted) {
            vid.current.muted = false;
            setSoundOn(true);
            vid.current.play().catch(() => {
              userWantsSound.current = false;
              if (vid.current) {
                vid.current.muted = true;
                vid.current.play().catch(() => {});
              }
              setSoundOn(false);
            });
          }
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const video = vid.current;
    if (!video || !videoSrc) return undefined;

    clearTimers();
    autoplayBlockedRef.current = false;
    stallRecoveriesRef.current = 0;
    errorRetriesRef.current = 0;
    resumeTimeRef.current = 0;
    lastProgressAtRef.current = Date.now();
    setVideoFailed(false);
    setVideoReady(false);

    // Mobile browsers (iOS Safari) only guarantee autoplay when muted and inline attributes are set on first paint.
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    video.defaultMuted = true;
    if (!userWantsSound.current) {
      video.muted = true;
      setSoundOn(false);
    }

    video.load();
    attemptPlay();

    return () => {
      clearTimers();
    };
  }, [videoSrc, attemptPlay, clearTimers]);

  useEffect(() => {
    const video = vid.current;
    const section = heroRef.current;
    if (!video || !section) return undefined;

    const resumeIfNeeded = (fromGesture = false) => {
      if (
        shouldRecoverHeroPlayback({
          paused: video.paused,
          ended: video.ended,
          visible: document.visibilityState === "visible",
          inView: heroInView.current,
          failed: false,
          autoplayBlocked: fromGesture ? false : autoplayBlockedRef.current,
        })
      ) {
        if (video.ended) {
          video.currentTime = 0;
        }
        attemptPlay({ fromGesture });
      }
    };

    let observer;
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          heroInView.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            resumeIfNeeded(false);
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(section);
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        autoplayBlockedRef.current = false;
        lastProgressAtRef.current = Date.now();
        resumeIfNeeded(false);
      } else {
        window.clearTimeout(stallTimer.current);
        stallTimer.current = null;
      }
    };

    const onPageShow = () => {
      autoplayBlockedRef.current = false;
      lastProgressAtRef.current = Date.now();
      resumeIfNeeded(false);
    };

    const onFocus = () => {
      resumeIfNeeded(false);
    };

    const onOnline = () => {
      if (!video.getAttribute("src")) return;
      errorRetriesRef.current = 0;
      stallRecoveriesRef.current = 0;
      autoplayBlockedRef.current = false;
      setVideoFailed(false);
      if (video.error || video.networkState === 3) {
        video.load();
      }
      attemptPlay();
    };

    const onUserGesture = (event) => {
      if (event.target?.closest?.(".hero__sound")) return;
      if (video.paused || video.ended) {
        autoplayBlockedRef.current = false;
        resumeIfNeeded(true);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onOnline);
    window.addEventListener("touchstart", onUserGesture, { passive: true });
    window.addEventListener("pointerdown", onUserGesture, { passive: true });
    window.addEventListener("click", onUserGesture, { passive: true });
    window.addEventListener("keydown", onUserGesture, { passive: true });

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("touchstart", onUserGesture);
      window.removeEventListener("pointerdown", onUserGesture);
      window.removeEventListener("click", onUserGesture);
      window.removeEventListener("keydown", onUserGesture);
    };
  }, [attemptPlay]);

  const toggleAudio = () => {
    const video = vid.current;
    if (!video || window.scrollY > SOUND_HEADER_SCROLL_THRESHOLD) return;
    if (!video.muted) {
      userWantsSound.current = false;
      video.muted = true;
      setSoundOn(false);
      return;
    }
    userWantsSound.current = true;
    video.muted = false;
    video.play().catch(() => {
      userWantsSound.current = false;
      video.muted = true;
      setSoundOn(false);
      video.play().catch(() => {});
    });
    setSoundOn(true);
  };

  const handleLoadedMetadata = () => {
    const video = vid.current;
    if (!video) return;
    if (resumeTimeRef.current > 0.5 && Number.isFinite(video.duration) && video.duration > 1) {
      video.currentTime = Math.min(resumeTimeRef.current, video.duration - 0.5);
    }
    resumeTimeRef.current = 0;
  };

  const handleCanPlay = () => {
    const video = vid.current;
    if (!video) return;
    window.clearTimeout(stallTimer.current);
    stallTimer.current = null;
    if (video.paused && !autoplayBlockedRef.current) {
      attemptPlay();
    } else {
      syncReadyState(video);
    }
  };

  const handlePlaying = () => {
    clearTimers();
    autoplayBlockedRef.current = false;
    stallRecoveriesRef.current = 0;
    errorRetriesRef.current = 0;
    lastProgressAtRef.current = Date.now();
    setVideoReady(true);
    setVideoFailed(false);
  };

  const handleTimeUpdate = () => {
    const video = vid.current;
    if (!video) return;
    lastProgressAtRef.current = Date.now();
    stallRecoveriesRef.current = 0;
    errorRetriesRef.current = 0;
    window.clearTimeout(stallTimer.current);
    stallTimer.current = null;
    if (!video.paused && video.readyState >= 2) {
      setVideoReady(true);
      setVideoFailed(false);
    }
  };

  const handleEnded = () => {
    const video = vid.current;
    if (!video) return;
    video.currentTime = 0;
    attemptPlay();
  };

  const handlePause = () => {
    const video = vid.current;
    if (!video || video.ended || document.visibilityState !== "visible" || !heroInView.current) {
      return;
    }
    if (!video.muted) {
      userWantsSound.current = false;
      video.muted = true;
      setSoundOn(false);
    }
    if (autoplayBlockedRef.current) return;
    window.clearTimeout(pauseTimer.current);
    pauseTimer.current = window.setTimeout(() => {
      if (
        shouldRecoverHeroPlayback({
          paused: video.paused,
          ended: video.ended,
          visible: document.visibilityState === "visible",
          inView: heroInView.current,
          failed: videoFailed,
          autoplayBlocked: autoplayBlockedRef.current,
        })
      ) {
        attemptPlay();
      }
    }, PAUSE_RECOVERY_DELAY_MS);
  };

  const scheduleStallRecovery = () => {
    const video = vid.current;
    if (!video || !video.getAttribute("src") || document.visibilityState !== "visible" || !heroInView.current) {
      return;
    }
    if (stallTimer.current || stallRecoveriesRef.current >= MAX_STALL_RECOVERIES) return;

    stallTimer.current = window.setTimeout(() => {
      stallTimer.current = null;
      if (
        document.visibilityState !== "visible" ||
        !heroInView.current ||
        navigator.onLine === false ||
        Date.now() - lastProgressAtRef.current < STALL_RECOVERY_DELAY_MS - 200
      ) {
        return;
      }
      if (stallRecoveriesRef.current >= MAX_STALL_RECOVERIES) return;
      stallRecoveriesRef.current += 1;

      if (stallRecoveriesRef.current === 1) {
        attemptPlay();
        return;
      }

      resumeTimeRef.current = Number.isFinite(video.currentTime) ? video.currentTime : 0;
      video.load();
      attemptPlay();
    }, STALL_RECOVERY_DELAY_MS);
  };

  const handleVideoError = () => {
    const video = vid.current;
    if (!video || !video.getAttribute("src")) return;
    window.clearTimeout(stallTimer.current);
    stallTimer.current = null;

    if (errorRetriesRef.current < MAX_ERROR_RETRIES) {
      errorRetriesRef.current += 1;
      window.clearTimeout(retryTimer.current);
      retryTimer.current = window.setTimeout(() => {
        if (!vid.current || !vid.current.getAttribute("src")) return;
        vid.current.load();
        attemptPlay();
      }, 1000 * errorRetriesRef.current);
      return;
    }

    setVideoReady(false);
    setVideoFailed(true);
  };

  return (
    <section ref={heroRef} className={`hero${videoReady ? " hero--video-ready" : ""}${videoFailed ? " hero--video-fallback" : ""}`} id="top">
      <video
        ref={vid}
        className="hero__video"
        src={videoSrc || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/assets/hero-poster.webp"
        onLoadedMetadata={handleLoadedMetadata}
        onLoadedData={handleCanPlay}
        onCanPlay={handleCanPlay}
        onPlaying={handlePlaying}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onPause={handlePause}
        onWaiting={scheduleStallRecovery}
        onStalled={scheduleStallRecovery}
        onError={handleVideoError}
        aria-label="Ruchi Realty showreel"
      />
      {soundHost ? createPortal(<button className={`hero__sound${soundOn ? " is-on" : ""}`} type="button"
        onClick={toggleAudio} aria-pressed={soundOn} aria-label={soundOn ? "Mute hero video" : "Play hero video sound"}>
        <span className="hero__sound-icon" aria-hidden="true">
          {soundOn ? (
            <svg viewBox="0 0 24 24"><path d="M11 5 6.8 9H3v6h3.8l4.2 4V5Z"/><path d="M15 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.5a7.7 7.7 0 0 1 0 11"/></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M11 5 6.8 9H3v6h3.8l4.2 4V5Z"/><path d="m16 9 5 5M21 9l-5 5"/></svg>
          )}
        </span>
      </button>, soundHost) : null}

      <a className="hero__scroll" href="#intro"
         onClick={(e) => { e.preventDefault(); document.querySelector("#intro").scrollIntoView({ behavior: "smooth" }); }}
         aria-label="Scroll down to explore">
        <span className="hero__scroll-copy">Scroll down</span>
        <span className="hero__scroll-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 4v15"></path>
            <path d="m6.5 13.5 5.5 5.5 5.5-5.5"></path>
          </svg>
        </span>
      </a>
    </section>
  );
}
