import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { t } from './data/i18n';
import { canSpeak, speak, stopSpeaking } from './utils/speech';
import { initSiteAi } from './utils/ai';
import { startReveals } from './utils/motion';
import { Language, Trade } from './types';
import { NoticeBar } from './components/NoticeBar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Editorial } from './components/Editorial';
import { TradeGrid } from './components/TradeGrid';
import { Campaign } from './components/Campaign';
import { DemoGrid } from './components/DemoGrid';
import { ScannerSection, ScannerHandle } from './components/ScannerSection';
import { AssistantSection } from './components/AssistantSection';
import { VoiceAgent } from './components/VoiceAgent';
import { PwaBar } from './components/PwaBar';
import { Intro } from './components/Intro';
import { Marquee } from './components/Marquee';
import { SpecTable } from './components/SpecTable';
import {
  applyUpdate,
  canPromptInstall,
  dismissInstall,
  installDismissed,
  isIos,
  isStandalone,
  promptInstall,
  registerServiceWorker,
  watchInstall,
} from './utils/pwa';
import { MailingList } from './components/MailingList';
import { Footer } from './components/Footer';

type ModalKey = 'privacy' | 'terms' | 'safety' | 'about';

const MODAL_TITLE: Record<ModalKey, string> = {
  privacy: 'privacyModalTitle',
  terms: 'termsModalTitle',
  safety: 'safetyModalTitle',
  about: 'aboutModalTitle',
};
const MODAL_BODY: Record<ModalKey, string> = {
  privacy: 'privacyModalBody',
  terms: 'termsModalBody',
  safety: 'safetyModalBody',
  about: 'aboutModalBody',
};

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ustaad_language');
      if (saved === 'en' || saved === 'hi' || saved === 'te') return saved;
    } catch { /* ignore */ }
    return 'en';
  });
  const [trade, setTrade] = useState<Trade>(() => {
    try {
      const saved = localStorage.getItem('ustaad_trade');
      if (saved === 'electrician' || saved === 'plumber' || saved === 'mechanic' || saved === 'all') return saved;
    } catch { /* ignore */ }
    return 'electrician';
  });
  const [noticeVisible, setNoticeVisible] = useState(() => {
    try { return localStorage.getItem('ustaad_notice_dismissed') !== 'true'; } catch { return true; }
  });
  const [speaking, setSpeaking] = useState(false);
  const [modal, setModal] = useState<ModalKey | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [offline, setOffline] = useState(() => (typeof navigator === 'undefined' ? false : !navigator.onLine));
  const [canInstall, setCanInstall] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [installHidden, setInstallHidden] = useState(() => installDismissed());
  const [introOpen, setIntroOpen] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      // Home-screen shortcuts and shared deep links skip the briefing.
      if (params.get('open')) return false;
      if (window.location.hash.length > 1) return false;
      if (params.get('intro') === '1') return true;
      return localStorage.getItem('ustaad_intro_seen_v1') !== 'true';
    } catch {
      return true;
    }
  });

  const scannerRef = useRef<ScannerHandle | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('ustaad_language', language); } catch { /* ignore */ }
  }, [language]);

  // The trade picked in the briefing is the trade the whole site opens in.
  useEffect(() => {
    try { localStorage.setItem('ustaad_trade', trade); } catch { /* ignore */ }
  }, [trade]);

  useEffect(() => () => stopSpeaking(), []);

  // Scroll reveals: one IntersectionObserver for the whole page.
  useEffect(() => startReveals(), []);

  // Optional site-wide AI key (build secret or ustaad-config.json).
  useEffect(() => {
    void initSiteAi();
  }, []);

  // Live network state: the phone panel answers from the on-device rules offline.
  useEffect(() => {
    const online = () => setOffline(false);
    const gone = () => setOffline(true);
    window.addEventListener('online', online);
    window.addEventListener('offline', gone);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', gone);
    };
  }, []);

  // Installable app: service worker, install prompt, update banner.
  useEffect(() => {
    registerServiceWorker(() => setUpdateReady(true));
    const stop = watchInstall(() => setCanInstall(canPromptInstall()));
    if (canPromptInstall()) setCanInstall(true);
    return stop;
  }, []);

  // Home-screen shortcuts (?open=voice / ?open=scan).
  useEffect(() => {
    const open = new URLSearchParams(window.location.search).get('open');
    if (open === 'voice') setVoiceOpen(true);
    if (open === 'scan') window.setTimeout(() => scannerRef.current?.startCamera(), 400);
  }, []);

  useEffect(() => {
    const done = () => {
      setCanInstall(false);
      setInstallHidden(true);
    };
    window.addEventListener('appinstalled', done);
    return () => window.removeEventListener('appinstalled', done);
  }, []);

  const startInstall = useCallback(async () => {
    const result = await promptInstall();
    setCanInstall(canPromptInstall());
    if (result !== 'accepted') {
      dismissInstall();
      setInstallHidden(true);
    }
  }, []);

  const closeIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      localStorage.setItem('ustaad_intro_seen_v1', 'true');
    } catch {
      /* ignore */
    }
  }, []);

  const hideInstall = useCallback(() => {
    dismissInstall();
    setInstallHidden(true);
  }, []);

  const dismissNotice = () => {
    setNoticeVisible(false);
    try { localStorage.setItem('ustaad_notice_dismissed', 'true'); } catch { /* ignore */ }
  };

  const readAloud = useCallback((text: string, englishText?: string) => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!text || !canSpeak()) return;
    // If the phone cannot speak this language, read the English line instead
    // of staying silent.
    const ok = speak(text, language, { fallbackText: englishText });
    setSpeaking(ok);
    // speechSynthesis has no reliable onend across browsers; poll gently
    const timer = window.setInterval(() => {
      if (!window.speechSynthesis.speaking) {
        window.clearInterval(timer);
        setSpeaking(false);
      }
    }, 400);
  }, [language, speaking]);

  const runPreset = (id: string) => scannerRef.current?.runPreset(id);
  const openCamera = () => scannerRef.current?.startCamera();
  // Every "voice" button on the site opens the real voice agent panel.
  const openAssistant = () => setVoiceOpen(true);

  return (
    <div className="site">
      <PwaBar
        language={language}
        offline={offline}
        canInstall={canInstall && !installHidden && !isStandalone()}
        updateReady={updateReady}
        iosHint={isIos() && !isStandalone() && !installHidden && !canInstall}
        onInstall={() => void startInstall()}
        onDismiss={hideInstall}
        onReload={applyUpdate}
      />
      {noticeVisible && <NoticeBar language={language} onDismiss={dismissNotice} />}
      <Header
        language={language}
        onLanguage={setLanguage}
        onOpenCamera={openCamera}
        onOpenAssistant={openAssistant}
      />

      <main>
        <Hero
          language={language}
          trade={trade}
          onTrade={setTrade}
          onOpenScanner={openCamera}
          onOpenDemos={() => document.getElementById('demos')?.scrollIntoView({ behavior: 'smooth' })}
          onRunPreset={runPreset}
        />
        <DemoGrid language={language} trade={trade} onRunPreset={runPreset} />
        <Editorial language={language} onMeet={() => setModal('about')} />
        <Campaign language={language} onOpenAssistant={openAssistant} />
        <Marquee language={language} />
        <TradeGrid language={language} trade={trade} onSelect={setTrade} />
        <ScannerSection
          ref={scannerRef}
          language={language}
          trade={trade}
          onTradeChange={setTrade}
          onReadAloud={readAloud}
          speaking={speaking}
        />
        <AssistantSection
          language={language}
          trade={trade}
          onTradeChange={setTrade}
          onReadAloud={readAloud}
          speaking={speaking}
          onOpenVoice={openAssistant}
        />
        <SpecTable language={language} />
        <MailingList language={language} onOpenModal={setModal} />
      </main>

      <Footer
        language={language}
        onLanguage={setLanguage}
        onTrade={setTrade}
        onOpenCamera={openCamera}
        onOpenDemos={() => document.getElementById('demos')?.scrollIntoView({ behavior: 'smooth' })}
        onOpenAssistant={openAssistant}
        onOpenModal={setModal}
        onReplayIntro={() => setIntroOpen(true)}
      />

      {introOpen && (
        <Intro
          language={language}
          onLanguage={setLanguage}
          trade={trade}
          onTrade={setTrade}
          onDone={closeIntro}
          onOpenPhone={openAssistant}
          canInstall={canInstall && !isStandalone()}
          onInstall={() => void startInstall()}
        />
      )}

      <VoiceAgent
        open={voiceOpen}
        language={language}
        trade={trade}
        onLanguage={setLanguage}
        onTradeChange={setTrade}
        onClose={() => setVoiceOpen(false)}
      />

      {modal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t(MODAL_TITLE[modal], language)} onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <h3>{t(MODAL_TITLE[modal], language)}</h3>
              <button type="button" className="icon-btn" onClick={() => setModal(null)} aria-label="Close">
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>
            <p>{t(MODAL_BODY[modal], language)}</p>
            <div style={{ marginTop: 24 }}>
              <button type="button" className="btn-primary btn-sm" onClick={() => setModal(null)}>
                {t('noticeAccept', language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
