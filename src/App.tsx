import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Heart, Images, Mail, Sparkles, X, Youtube } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { Clock } from './lib/newYearClock';
import { createPreviewClock, getCountdownParts, NEW_YEAR_2027, synchronizeClock } from './lib/newYearClock';
import { personalization } from './config/personalization';
import { useExperienceStore } from './store/experienceStore';
import type { Wishes } from './store/experienceStore';

const SkyScene = lazy(() => import('./scene/SkyScene'));
const WishComposer = lazy(() => import('./components/WishComposer'));
const LetterDialog = lazy(() => import('./components/LetterDialog'));
const GalleryDialog = lazy(() => import('./components/GalleryDialog'));
const VideoReveal = lazy(() => import('./components/VideoReveal'));

function Countdown({ clock }: { clock: Clock }) {
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const interval = window.setInterval(() => setNow(clock()), 1000);
    return () => window.clearInterval(interval);
  }, [clock]);
  if (now >= NEW_YEAR_2027) return null;
  const values = getCountdownParts(now);
  const units = [
    { label: 'days', value: values.days },
    { label: 'hours', value: values.hours },
    { label: 'minutes', value: values.minutes },
    { label: 'seconds', value: values.seconds }
  ];
  return <section className="countdown-panel" aria-label="Countdown to New Year 2027">
    <div className="countdown-kicker"><span className="live-dot" /> A NEW CHAPTER BEGINS IN</div>
    <div className="countdown-grid" aria-live="off">
      {units.map(({ label, value }) => <div className="time-unit" key={label}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span className="time-number" key={value} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -7, opacity: 0 }} transition={{ duration: 0.22 }}>{String(value).padStart(2, '0')}</motion.span>
        </AnimatePresence>
        <span className="time-label">{label}</span>
      </div>)}
    </div>
    <p className="countdown-caption">{personalization.beforeNewYearMessage}</p>
  </section>;
}

function AudioControl() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return <div className="audio-control">
    <button className="icon-button" type="button" onClick={() => setOpen((current) => !current)} aria-label={open ? 'Close song player' : 'Play Annakiliye on YouTube'} title={open ? 'Close song player' : 'Play Annakiliye on YouTube'} aria-expanded={open}>
      <Youtube size={17} />
    </button>
    {open && <div className="youtube-player-popover" role="region" aria-label="Annakiliye YouTube player">
      <div className="youtube-player-heading">
        <span>Annakiliye</span>
        <button className="player-close" type="button" onClick={() => setOpen(false)} aria-label="Close YouTube player"><X size={15} /></button>
      </div>
      <iframe
        title="Annakiliye YouTube player"
        width="200"
        height="200"
        src="https://www.youtube-nocookie.com/embed/QTLiVG2ln-k?autoplay=1&playsinline=1&rel=0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>}
  </div>;
}

export default function App() {
  const stage = useExperienceStore((state) => state.stage);
  const wishes = useExperienceStore((state) => state.wishes);
  const wishesPlaced = useExperienceStore((state) => state.wishesPlaced);
  const lanternLit = useExperienceStore((state) => state.lanternLit);
  const enterExperience = useExperienceStore((state) => state.enter);
  const beginWishWriting = useExperienceStore((state) => state.beginWishWriting);
  const saveWishes = useExperienceStore((state) => state.saveWishes);
  const markWishesPlaced = useExperienceStore((state) => state.placeWishes);
  const lightLantern = useExperienceStore((state) => state.lightLantern);
  const newYearStarted = useExperienceStore((state) => state.newYearStarted);
  const finishLaunch = useExperienceStore((state) => state.finishLaunch);
  const [yearStarted, setYearStarted] = useState(() => Date.now() >= NEW_YEAR_2027);
  const [entered, setEntered] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [complimentIndex, setComplimentIndex] = useState(-1);
  const [surprise, setSurprise] = useState(false);
  const [wishFlight, setWishFlight] = useState(false);
  const [videoDismissed, setVideoDismissed] = useState(false);
  const [clockPreview, setClockPreview] = useState('');
  const clockRef = useRef<Clock>(Date.now);
  const wishTimer = useRef<number | undefined>(undefined);
  const getCurrentTime = useCallback(() => clockRef.current(), []);
  const ascending = stage === 'LANTERN_ASCENDING';
  const celebration = stage === 'CELEBRATION';

  useEffect(() => {
    const preview = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('preview') : null;
    if (preview === 'before' || preview === 'after') {
      clockRef.current = createPreviewClock(preview);
      setClockPreview(preview);
    }
    const initialTime = clockRef.current();
    setYearStarted(initialTime >= NEW_YEAR_2027);
    enterExperience(initialTime);

    let live = true;
    if (!preview) {
      void synchronizeClock().then((syncedClock) => {
        if (!live) return;
        clockRef.current = syncedClock;
        const syncedNow = syncedClock();
        setYearStarted(syncedNow >= NEW_YEAR_2027);
        enterExperience(syncedNow);
        if (syncedNow >= NEW_YEAR_2027) newYearStarted(syncedNow);
      });
    }

    let timer = 0;
    const tickClock = () => {
      const currentTime = clockRef.current();
      if (currentTime >= NEW_YEAR_2027) {
        setYearStarted(true);
        newYearStarted(currentTime);
        return;
      }
      timer = window.setTimeout(tickClock, Math.min(1000, Math.max(1, NEW_YEAR_2027 - currentTime)));
    };
    tickClock();
    return () => { live = false; window.clearTimeout(timer); window.clearTimeout(wishTimer.current); };
  }, [enterExperience, newYearStarted]);

  const completeLaunch = useCallback(() => finishLaunch(), [finishLaunch]);

  function placeWishes(nextWishes: Wishes) {
    saveWishes(nextWishes);
    markWishesPlaced();
    setWishOpen(false);
    setWishFlight(true);
    window.clearTimeout(wishTimer.current);
    wishTimer.current = window.setTimeout(() => setWishFlight(false), 1750);
  }

  function openWishEditor() {
    beginWishWriting();
    setWishOpen(true);
  }

  function enterWorld() {
    const currentTime = clockRef.current();
    setYearStarted(currentTime >= NEW_YEAR_2027);
    enterExperience(currentTime);
    setEntered(true);
  }

  function lightMyLantern() {
    lightLantern(clockRef.current());
  }

  function showSurprise() {
    setSurprise(true);
    window.setTimeout(() => setSurprise(false), 3500);
  }

  return <main className="experience-shell">
    <div className="scene-wrap" aria-hidden="true">
      <Suspense fallback={<div className="webgl-fallback">Gathering a little starlight…</div>}>
        <SkyScene
          entered={entered}
          lit={lanternLit}
          ascending={ascending}
          celebration={celebration}
          onLanternClick={openWishEditor}
          onLaunchComplete={completeLaunch}
        />
      </Suspense>
      <div className="scene-vignette" />
    </div>

    <header className="topbar">
      <a className="wordmark" href="#home" aria-label="For you, 2027 home">
        <span className="wordmark-mark"><Heart size={13} fill="currentColor" /></span>
        <span>FOR YOU <i>·</i> 2027</span>
      </a>
      <div className="top-actions">
        <button className="toolbar-button" type="button" onClick={() => setGalleryOpen(true)}><Images size={15} /><span>Memories</span></button>
        <button className="toolbar-button" type="button" onClick={() => setLetterOpen(true)}><Mail size={15} /><span>A little note</span></button>
        <AudioControl />
      </div>
    </header>

    {!entered ? <motion.section className="intro-screen" id="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.1 }}>
      <div className="intro-copy">
        <p className="eyebrow intro-eyebrow"><span /> A WORLD MADE JUST FOR YOU</p>
        <h1>{personalization.welcomeTitle}<span className="title-heart"> <Heart size={31} fill="currentColor" /></span></h1>
        <p className="intro-subtitle">{personalization.welcomeMessage}</p>
        <button className="button button-gold enter-button" type="button" onClick={enterWorld}>
          {personalization.enterLabel}<Sparkles size={16} /><span className="button-shine" />
        </button>
        <div className="intro-footnote"><span className="thin-rule" /> MADE OF WISHES, LIGHT & A LITTLE US <span className="thin-rule" /></div>
      </div>
      <div className="intro-orbit" aria-hidden="true"><span /><span /><span /></div>
    </motion.section> : <>
      <div className="scene-meta"><span className="meta-line" /> THE NIGHT SKY, JUST FOR US <span className="meta-line" /></div>
      <section className={`story-interface${yearStarted ? ' is-new-year' : ''}`} aria-live="polite">
        <AnimatePresence mode="wait">
          {!yearStarted ? <motion.div className="story-copy pre-year-copy" key="before" initial={{ opacity: 0, y: 13 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.55 }}>
            <div className="eyebrow"><span className="eyebrow-star">✦</span> THE LAST NIGHT OF 2026</div>
            <h1>Something lovely<br /><em>is on its way.</em></h1>
            <p className="story-description">A new year. A sky full of wishes. And one little moment made for you.</p>
            <Countdown clock={getCurrentTime} />
          </motion.div> : <motion.div className="story-copy new-year-copy" key="after" initial={{ opacity: 0, y: 13 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="eyebrow"><span className="eyebrow-star">✦</span> A NEW CHAPTER, TOGETHER</div>
            <h1>{personalization.afterNewYearTitle}<span className="title-heart"> <Heart size={27} fill="currentColor" /></span></h1>
            <p className="story-description">{personalization.afterNewYearMessage}</p>
            <p className="story-closer">{personalization.afterNewYearCloser}</p>
            {(ascending || celebration) && <motion.p className="lantern-blessing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>{personalization.lanternBlessing} <span>♥</span></motion.p>}
          </motion.div>}
        </AnimatePresence>

        <div className="action-area">
          {!wishesPlaced ? <button className="button button-outline" type="button" onClick={openWishEditor}>
            {yearStarted ? 'Write a little wish' : 'Write a wish for us'} <ArrowUpRight size={15} />
          </button> : !lanternLit ? <button className="button button-gold light-button" type="button" onClick={lightMyLantern}>
            Light my lantern <Sparkles size={15} />
          </button> : !yearStarted ? <div className="waiting-note"><span className="waiting-dot" /> Your wishes are glowing softly, waiting for midnight.</div> : null}
          {wishesPlaced && !lanternLit && <span className="action-hint">Your wishes are tucked safely inside.</span>}
        </div>

        <div className="side-actions">
          <button type="button" className="side-action" onClick={() => setComplimentIndex((index) => (index + 1) % personalization.compliments.length)}>
            <span className="side-action-icon"><Heart size={15} /></span><span>One lovely thing</span><ArrowUpRight size={13} />
          </button>
          <button type="button" className="side-action" onClick={showSurprise}>
            <span className="side-action-icon"><Sparkles size={15} /></span><span>One more surprise</span><ArrowUpRight size={13} />
          </button>
        </div>
        <AnimatePresence mode="wait">
          {complimentIndex >= 0 && <motion.div className="compliment-note" key={complimentIndex} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
            <span>“{personalization.compliments[complimentIndex]}”</span>
            <button type="button" className="compliment-close" aria-label="Hide compliment" onClick={() => setComplimentIndex(-1)}>×</button>
          </motion.div>}
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {surprise && <motion.div className="surprise-message" initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}>
          <span className="surprise-sparkle">✦</span><span>In every version of the year, I'm glad it's you.</span><Heart size={15} fill="currentColor" />
        </motion.div>}
      </AnimatePresence>

      <footer className="scene-footer"><span>TAKE YOUR TIME</span><span className="footer-separator">✦</span><span>THE STARS AREN'T GOING ANYWHERE</span></footer>
      {clockPreview && <div className="preview-badge">PREVIEW · {clockPreview.toUpperCase()} NEW YEAR <a href="./">real clock</a></div>}
    </>}

    <AnimatePresence>
      {wishFlight && <motion.div className="wish-flight" initial={{ opacity: 0, x: -40, y: 120, scale: 0.8, rotate: -8 }} animate={{ opacity: [0, 1, 1, 0], x: 0, y: -110, scale: 0.32, rotate: 5 }} transition={{ duration: 1.65, times: [0, 0.16, 0.76, 1], ease: 'easeInOut' }}>
        <span aria-hidden="true">✧</span><strong>Your wishes are safe inside.</strong>
      </motion.div>}
    </AnimatePresence>
    <Suspense fallback={null}>
      <WishComposer open={wishOpen} initial={wishes} onClose={() => setWishOpen(false)} onPlace={placeWishes} />
      <LetterDialog open={letterOpen} message={personalization.loveLetter} onClose={() => setLetterOpen(false)} />
      <GalleryDialog open={galleryOpen} images={personalization.galleryImages} onClose={() => setGalleryOpen(false)} />
      {entered && celebration && !videoDismissed && <VideoReveal
        open
        src={`${import.meta.env.BASE_URL}${personalization.videoPath}`}
        caption={personalization.videoCaption}
        onClose={() => setVideoDismissed(true)}
      />}
    </Suspense>
  </main>;
}
