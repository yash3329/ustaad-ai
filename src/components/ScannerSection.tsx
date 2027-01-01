import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  Square,
  Upload,
  Volume2,
  VolumeX,
  AlertTriangle,
} from 'lucide-react';
import { pick, t, TRADE_LABEL } from '../data/i18n';
import { DEMO_PRESETS, PRESET_BY_ID } from '../data/presets';
import { analyzeFrame } from '../utils/scanner';
import { Language, ScanResult, Trade } from '../types';

export interface ScannerHandle {
  runPreset: (id: string) => void;
  startCamera: () => void;
  stopCamera: () => void;
}

interface Props {
  language: Language;
  trade: Trade;
  onTradeChange: (trade: Trade) => void;
  onReadAloud: (text: string, englishText?: string) => void;
  speaking: boolean;
}

const SEVERITY_LABEL: Record<'high' | 'medium' | 'low', string> = {
  high: 'high',
  medium: 'medium',
  low: 'low',
};

export const ScannerSection = forwardRef<ScannerHandle, Props>(
  ({ language, trade, onTradeChange, onReadAloud, speaking }, ref) => {
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [notes, setNotes] = useState('');
    const [busy, setBusy] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState(false);
    const [showBoxes, setShowBoxes] = useState(true);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const fileRef = useRef<HTMLInputElement | null>(null);

    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setCameraActive(false);
    };

    const scrollHere = () => {
      document.getElementById('scanner')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const startCamera = async () => {
      scrollHere();
      setCameraError(false);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(true);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        stopCamera();
        streamRef.current = stream;
        setCameraActive(true);
        setImageSrc(null);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
      } catch {
        setCameraError(true);
        stopCamera();
      }
    };

    useEffect(() => {
      if (cameraActive && videoRef.current && streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(() => undefined);
      }
    }, [cameraActive]);

    useEffect(() => () => stopCamera(), []);

    const runAnalysis = async (src: string) => {
      setBusy(true);
      const scan = await analyzeFrame(src, trade, notes);
      setResult(scan);
      setBusy(false);
    };

    const captureAndScan = async () => {
      const video = videoRef.current;
      if (!video || !video.videoWidth) {
        setCameraError(true);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      stopCamera();
      setImageSrc(dataUrl);
      await runAnalysis(dataUrl);
    };

    const handleFile = (file?: File) => {
      if (!file || !file.type.startsWith('image/')) return;
      stopCamera();
      setCameraError(false);
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (dataUrl) {
          setImageSrc(dataUrl);
          void runAnalysis(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    };

    const runPreset = (id: string) => {
      const preset = PRESET_BY_ID[id];
      if (!preset) return;
      stopCamera();
      setCameraError(false);
      setBusy(false);
      setNotes('');
      setImageSrc(preset.image);
      setResult(preset.result);
      onTradeChange(preset.trade);
      scrollHere();
    };

    useImperativeHandle(ref, () => ({ runPreset, startCamera, stopCamera }));

    const stageHasImage = !!imageSrc && !cameraActive;

    return (
      <section className="section" id="scanner">
        <div className="container">
          <div className="split-feature">
            <div data-reveal>
              <div className="eyebrow">{t('scannerEyebrow', language)}</div>
              <h2 className="h-display" style={{ marginTop: 14 }}>{t('scannerTitle', language)}</h2>
              <p className="body">{t('scannerLead', language)}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn-primary" onClick={() => void startCamera()}>
                  <Camera size={16} strokeWidth={1.5} /> {t('scannerACta', language)}
                </button>
                <button type="button" className="btn-outline" onClick={() => fileRef.current?.click()}>
                  <Upload size={15} strokeWidth={1.5} /> {t('scannerBCta', language)}
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                aria-label={t('uploadPhoto', language)}
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <div className="split-media" data-reveal>
              <img src={DEMO_PRESETS[0].image} alt="Hazard scan preview" />
            </div>
          </div>

          <div className="sub-features">
            <div className="sub-feature" data-reveal>
              <span className="mono-chip">01 / {t('high', language)}</span>
              <h3>{t('scannerATitle', language)}</h3>
              <p>{t('scannerABody', language)}</p>
              <button type="button" className="btn-outline btn-sm" onClick={() => void startCamera()}>
                {t('scannerACta', language)} <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </div>
            <div className="sub-feature" data-reveal>
              <span className="mono-chip">02 / {t('medium', language)}</span>
              <h3>{t('scannerBTitle', language)}</h3>
              <p>{t('scannerBBody', language)}</p>
              <button type="button" className="btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
                {t('scannerBCta', language)} <ArrowRight size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Interactive workspace */}
          <div className="workspace" id="scan-workspace" style={{ marginTop: 32 }}>
            <div className="workspace-bar">
              <div className="workspace-bar-left">
                <span className="amber-dot" />
                <span className="eyebrow" style={{ color: 'var(--ink)' }}>USTAAD VISION · LIVE</span>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--slate)' }}>
                  {t('activeTrade', language)}
                  <select
                    className="text-input"
                    style={{ width: 'auto', padding: '5px 8px', fontSize: 12 }}
                    value={trade}
                    onChange={(e) => onTradeChange(e.target.value as Trade)}
                    aria-label={t('activeTrade', language)}
                  >
                    {(['electrician', 'plumber', 'mechanic', 'all'] as Trade[]).map((tr) => (
                      <option key={tr} value={tr}>{TRADE_LABEL[tr][language]}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="toolbar-actions">
                {DEMO_PRESETS.map((preset, i) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="chip"
                    onClick={() => runPreset(preset.id)}
                    title={pick(preset.title, language)}
                  >
                    0{i + 1} · {pick(preset.title, language)}
                  </button>
                ))}
              </div>
            </div>

            <div className="workspace-body">
              <div className="viewer-pane">
                <div className="stage">
                  {cameraActive ? (
                    <video ref={videoRef} autoPlay playsInline muted aria-label="Live camera" />
                  ) : stageHasImage ? (
                    <>
                      <img src={imageSrc} alt={result ? pick(result.findings[0].title, language) : 'Scanned photo'} />
                      {showBoxes && result?.findings.map((finding) => (
                        <div
                          key={finding.id}
                          className={`hazard-box ${SEVERITY_LABEL[finding.severity]}`}
                          style={{
                            left: `${finding.box.x}%`,
                            top: `${finding.box.y}%`,
                            width: `${finding.box.w}%`,
                            height: `${finding.box.h}%`,
                          }}
                        >
                          <span className="hazard-box-label">
                            {t(SEVERITY_LABEL[finding.severity], language)}
                          </span>
                        </div>
                      ))}
                      <span className={`stage-tag ${result?.findings.some((f) => f.severity === 'high') ? 'warn' : ''}`}>
                        {result?.source === 'demo' ? 'DEMO SCAN' : 'ON-DEVICE SCAN'}
                      </span>
                    </>
                  ) : (
                    <div className="stage-empty">
                      <div className="dot-grid" aria-hidden="true">
                        {Array.from({ length: 49 }, (_, i) => <i key={i} className={i === 24 ? 'on' : ''} />)}
                      </div>
                      <span className="stage-caption">{t('stageEmpty', language)}</span>
                    </div>
                  )}
                </div>

                <div className="stage-controls">
                  {cameraActive ? (
                    <>
                      <button type="button" className="btn-primary btn-sm btn-amber" onClick={() => void captureAndScan()}>
                        <Camera size={15} strokeWidth={1.5} /> {t('captureScan', language)}
                      </button>
                      <button type="button" className="btn-outline btn-sm" onClick={stopCamera}>
                        <Square size={13} strokeWidth={1.5} /> {t('stopCamera', language)}
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn-primary btn-sm" onClick={() => void startCamera()}>
                        <Camera size={15} strokeWidth={1.5} /> {t('openCamera', language)}
                      </button>
                      <button type="button" className="btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
                        <Upload size={14} strokeWidth={1.5} /> {t('uploadPhoto', language)}
                      </button>
                      {result && (
                        <button type="button" className="btn-outline btn-sm" onClick={() => setShowBoxes((v) => !v)}>
                          {showBoxes ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                          {showBoxes ? t('hideBoxes', language) : t('showBoxes', language)}
                        </button>
                      )}
                    </>
                  )}
                </div>

                {cameraError && <p className="inline-note error" role="alert">{t('cameraDenied', language)}</p>}

                <div>
                  <label className="field-label" htmlFor="scan-context">{t('contextLabel', language)}</label>
                  <input
                    id="scan-context"
                    className="text-input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t('contextPlaceholder', language)}
                  />
                </div>
              </div>

              <div className="results-pane">
                {busy && <p className="inline-note">{t('scanWorking', language)}</p>}

                {!result && !busy && (
                  <div style={{ padding: '32px 8px' }}>
                    <span className="mono-chip">STANDBY</span>
                    <h3 className="h-md" style={{ margin: '16px 0 8px' }}>{t('noResultTitle', language)}</h3>
                    <p className="body" style={{ fontSize: 14 }}>{t('noResultBody', language)}</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 20 }}>
                      {DEMO_PRESETS.map((preset) => (
                        <button key={preset.id} type="button" className="btn-outline btn-sm" onClick={() => runPreset(preset.id)}>
                          {pick(preset.title, language)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {result && !busy && (
                  <>
                    <div className="safety-callout">
                      <span className="amber-dot" />
                      <div>
                        <strong>{t('stopFirst', language)}</strong>
                        <p>{pick(result.firstStep, language)}</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <span className="eyebrow" style={{ color: 'var(--ink)' }}>
                        {t('detected', language)} · {String(result.findings.length).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        onClick={() =>
                          onReadAloud(pick(result.voiceSummary, language), pick(result.voiceSummary, 'en'))
                        }
                      >
                        {speaking ? <VolumeX size={14} strokeWidth={1.5} /> : <Volume2 size={14} strokeWidth={1.5} />}
                        {speaking ? t('stopReading', language) : t('readAloud', language)}
                      </button>
                    </div>

                    {result.findings.map((finding, idx) => (
                      <div key={finding.id} className={`finding ${finding.severity}`}>
                        <div className="finding-head">
                          <span className={`severity ${SEVERITY_LABEL[finding.severity]}`}>
                            {String(idx + 1).padStart(2, '0')} · {t(SEVERITY_LABEL[finding.severity], language)}
                          </span>
                          {finding.severity === 'high' && <AlertTriangle size={14} strokeWidth={1.6} />}
                          <h4>{pick(finding.title, language)}</h4>
                        </div>
                        <p>{pick(finding.detail, language)}</p>
                        <div className="field-label">{t('whatToDo', language)}</div>
                        <ol className="steps">
                          {finding.steps[language].map((step, i) => <li key={i}>{step}</li>)}
                        </ol>
                      </div>
                    ))}

                    <p className="disclaimer">{pick(result.disclaimer, language)}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

ScannerSection.displayName = 'ScannerSection';
