'use client';

import { useEffect, useRef, useState } from 'react';
import PosterFill from '@/components/kiosk/PosterFill';

type Clip = { videoUrl: string };

/**
 * The TV while the store has its customer screens turned off: a full-screen promotion player. It plays the
 * store's promotion videos (Settings → Promotion videos) between its customers' Go Live AI Videos, muted,
 * one after another with no black frame. There is nothing to tap: no Try-On, no tabs. With no videos at
 * all, the store's posters (or its name) fill the screen. The playlist is read again every 10 minutes.
 */
export default function TvPromoPlayer({ clientName }: { clientName: string }) {
  const [clips, setClips] = useState<string[]>([]);
  // Every clip failed to load (offline, or links expired): the posters show until the next refresh.
  const [allFailed, setAllFailed] = useState(false);
  const indexRef = useRef(0);
  const clipsRef = useRef<string[]>([]);
  const failuresRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [promoData, replayData] = await Promise.all([
        fetch('/api/maharaja/promos?playback=1', { cache: 'no-store' }).then((response) => response.json()).catch(() => null),
        fetch('/api/live/replays?limit=20', { cache: 'no-store' }).then((response) => response.json()).catch(() => null),
      ]);
      if (!active) return;
      const promos = (Array.isArray(promoData?.promos) ? promoData.promos as Clip[] : []).map((clip) => clip.videoUrl).filter(Boolean);
      const customers = (Array.isArray(replayData?.items) ? replayData.items as Clip[] : []).map((clip) => clip.videoUrl).filter(Boolean);
      // A promotion after every few customer videos (the store's own setting), so both keep coming round.
      const every = Math.max(1, Number(promoData?.everyCustomerVideos) || 3);
      const playlist: string[] = [];
      let promoIndex = 0;
      customers.forEach((url, index) => {
        playlist.push(url);
        if (promos.length && (index + 1) % every === 0) playlist.push(promos[promoIndex++ % promos.length]);
      });
      // Fewer customer videos than the interval (or none): every promotion still plays once per round.
      if (promos.length && promoIndex === 0) playlist.push(...promos);
      setClips((current) => (current.length === playlist.length && current.every((url, index) => url === playlist[index]) ? current : playlist));
      // Each refresh tries the videos again after a round where none would load.
      failuresRef.current = 0;
      setAllFailed(false);
    };
    void load();
    const timer = window.setInterval(load, 10 * 60 * 1000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  // A new playlist (the 10-minute refresh) is used from the next clip on: the one playing is never cut off.
  useEffect(() => {
    clipsRef.current = clips;
  }, [clips]);

  const hasClips = clips.length > 0;
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !hasClips) return;
    let retryTimer: number | undefined;
    const playCurrent = () => {
      const list = clipsRef.current;
      if (!list.length) return;
      el.src = list[indexRef.current % list.length];
      el.play().catch(() => undefined);
    };
    const next = () => { indexRef.current += 1; playCurrent(); };
    const onEnded = () => { failuresRef.current = 0; next(); };
    // A clip that fails moves on after 2 seconds; when a whole round fails, the posters show instead.
    const onError = () => {
      failuresRef.current += 1;
      if (failuresRef.current >= clipsRef.current.length) { setAllFailed(true); return; }
      retryTimer = window.setTimeout(next, 2000);
    };
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onError);
    if (!el.src) playCurrent();
    return () => {
      window.clearTimeout(retryTimer);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
    };
  // Restarts when videos first arrive, or come back after a round where none would load.
  }, [hasClips, allFailed]);

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-ink" aria-label={`${clientName} promotion`}>
      {clips.length && !allFailed ? (
        <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col bg-[#F4F5F2] p-8">
          <PosterFill clientName={clientName} />
        </div>
      )}
      {clips.length > 0 && !allFailed && clientName && (
        <span className="absolute left-6 top-6 inline-flex max-w-[70%] items-center truncate rounded-full bg-black/55 px-5 py-2.5 text-xl font-semibold text-white backdrop-blur-md sm:left-10 sm:top-10">
          {clientName}
        </span>
      )}
    </div>
  );
}
