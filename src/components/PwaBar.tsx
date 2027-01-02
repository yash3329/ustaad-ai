import React from 'react';
import { Download, RefreshCw, WifiOff, X } from 'lucide-react';
import { t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
  offline: boolean;
  canInstall: boolean;
  updateReady: boolean;
  iosHint: boolean;
  onInstall: () => void;
  onDismiss: () => void;
  onReload: () => void;
}

/**
 * One slim strip above the page for the three app states that matter on site:
 * no internet, a new version waiting, and "install me". Nothing decorative —
 * it disappears completely when none of them apply.
 */
export const PwaBar: React.FC<Props> = ({
  language,
  offline,
  canInstall,
  updateReady,
  iosHint,
  onInstall,
  onDismiss,
  onReload,
}) => {
  if (updateReady) {
    return (
      <div className="pwa-bar" role="status">
        <span className="pwa-bar-text">
          <RefreshCw size={12} strokeWidth={2} /> {t('pwaUpdate', language)}
        </span>
        <button type="button" className="pwa-bar-action" onClick={onReload}>
          {t('pwaReload', language)}
        </button>
      </div>
    );
  }

  if (offline) {
    return (
      <div className="pwa-bar is-offline" role="status">
        <span className="pwa-bar-text">
          <WifiOff size={12} strokeWidth={2} /> {t('pwaOffline', language)}
        </span>
      </div>
    );
  }

  if (canInstall || iosHint) {
    return (
      <div className="pwa-bar is-install" role="status">
        <span className="pwa-bar-text">
          <Download size={12} strokeWidth={2} /> {iosHint ? t('pwaIosHint', language) : t('pwaInstallHint', language)}
        </span>
        {!iosHint && (
          <button type="button" className="pwa-bar-action" onClick={onInstall}>
            {t('pwaInstall', language)}
          </button>
        )}
        <button type="button" className="pwa-bar-close" onClick={onDismiss} aria-label={t('pwaDone', language)}>
          <X size={12} strokeWidth={2} />
        </button>
      </div>
    );
  }

  return null;
};
