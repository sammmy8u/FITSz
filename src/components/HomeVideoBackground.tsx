import React, { useEffect, useRef, useState } from 'react';

/**
 * High-performance, scroll-driven video background for the home page.
 *
 * Performance optimizations:
 * - All-intra encoded video: every frame is an I-frame, enabling instant seek.
 * - In-memory Blob preloading: eliminates HTTP Range request and network latency during scrubs.
 * - Non-blocking frame pipeline: smooth requestAnimationFrame loop with fastSeek fallback
 *   and queued seek resolution to eliminate stutter and input lag.
 * - Hardware acceleration: CSS 3D transforms prevent GPU paint thrashing during fast scrolls.
 */
const VIDEO_SRC = '/assets/fitsz-bg-scrub.mp4';
const POSTER_SRC = '/assets/fitsz-bg-poster.jpg';
const EASE = 0.22; // Responsive, snappy smoothing without sluggish lag

export const HomeVideoBackground: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const [videoSrc, setVideoSrc] = useState(VIDEO_SRC);

  // Check user preference for reduced motion
  useEffect(() => {
    try {
      setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
      /* ignore */
    }
  }, []);

  // Preload video into an in-memory blob for zero-latency seeking
  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let blobUrl: string | null = null;

    fetch(VIDEO_SRC)
      .then((res) => {
        if (!res.ok) throw new Error('Video fetch failed');
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        blobUrl = URL.createObjectURL(blob);
        setVideoSrc(blobUrl);
      })
      .catch(() => {
        // Fallback to static URL if blob fetch fails
      });

    return () => {
      cancelled = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [reduced]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || reduced) return;

    v.muted = true;
    v.pause();

    let raf = 0;
    let isRunning = false;
    let targetTime = 0;
    let currentTime = 0;
    let isSeeking = false;
    let nextSeekTime: number | null = null;

    const readTarget = () => {
      const d = v.duration;
      if (!d || !isFinite(d)) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      targetTime = progress * Math.max(0, d - 0.04);
    };

    const applySeek = (time: number) => {
      if (isSeeking) {
        nextSeekTime = time;
        return;
      }
      isSeeking = true;
      try {
        if (typeof (v as any).fastSeek === 'function') {
          (v as any).fastSeek(time);
        } else {
          v.currentTime = time;
        }
      } catch {
        isSeeking = false;
      }
    };

    const onSeeked = () => {
      isSeeking = false;
      if (nextSeekTime !== null) {
        const next = nextSeekTime;
        nextSeekTime = null;
        applySeek(next);
      }
    };

    const tick = () => {
      raf = 0;
      isRunning = false;

      const diff = targetTime - currentTime;
      if (Math.abs(diff) < 0.002) {
        currentTime = targetTime;
      } else {
        currentTime += diff * EASE;
        isRunning = true;
      }

      // Seek if difference from current video playhead is greater than ~1/60s frame boundary
      if (Math.abs(v.currentTime - currentTime) > 0.008) {
        applySeek(currentTime);
      }

      if (isRunning || nextSeekTime !== null) {
        raf = requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      readTarget();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onReady = () => {
      readTarget();
      currentTime = targetTime;
      applySeek(currentTime);
    };

    v.addEventListener('seeked', onSeeked);
    v.addEventListener('loadedmetadata', onReady);
    v.addEventListener('loadeddata', onReady);
    v.addEventListener('canplay', onReady);

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(kick) : null;
    ro?.observe(document.body);

    kick();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      v.removeEventListener('seeked', onSeeked);
      v.removeEventListener('loadedmetadata', onReady);
      v.removeEventListener('loadeddata', onReady);
      v.removeEventListener('canplay', onReady);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
      ro?.disconnect();
    };
  }, [reduced, videoSrc]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#0A0506]"
      style={{
        transform: 'translate3d(0, 0, 0)',
        willChange: 'transform',
      }}
    >
      {reduced ? (
        <img
          src={POSTER_SRC}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <video
          ref={videoRef}
          key={videoSrc}
          className="absolute inset-0 w-full h-full object-cover"
          src={videoSrc}
          poster={POSTER_SRC}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          style={{
            transform: 'translate3d(0, 0, 0)',
            backfaceVisibility: 'hidden',
          }}
        />
      )}
      {/* Readability overlay + burgundy tint + edge vignette */}
      <div className="absolute inset-0 bg-[#0A0506]/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#3B0A17]/35 via-transparent to-[#0A0506]/85" />
      <div className="absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_40%,rgba(10,5,6,0.75)_100%)]" />
    </div>
  );
};
