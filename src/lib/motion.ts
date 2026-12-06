/**
 * Movimento reduzido em duas camadas (PROMPT Seção 7.4):
 * 1. Sistema: @media (prefers-reduced-motion: reduce)
 * 2. Manual: controle "Movimento: Normal / Reduzido" no rodapé (localStorage + data-motion="reduced" no <html>).
 */

export const MOTION_STORAGE_KEY = 'aether-motion';
export type MotionPreference = 'normal' | 'reduced';

export function getSavedMotionPreference(): MotionPreference {
  if (typeof window === 'undefined') return 'normal';
  try {
    return window.localStorage.getItem(MOTION_STORAGE_KEY) === 'reduced' ? 'reduced' : 'normal';
  } catch {
    return 'normal';
  }
}

export function isMotionReduced(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.dataset.motion === 'reduced') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function setMotionPreference(pref: MotionPreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, pref);
  } catch {
    // ignore storage errors
  }
  if (pref === 'reduced') {
    document.documentElement.dataset.motion = 'reduced';
  } else {
    delete document.documentElement.dataset.motion;
  }
  window.dispatchEvent(new CustomEvent('aether-motion-change', { detail: pref }));
}

/**
 * Script inline antes da hidratação para evitar flash de animações caso o leitor
 * tenha optado por "Movimento: Reduzido".
 */
export const MOTION_INIT_SCRIPT = `(function(){try{if(localStorage.getItem('${MOTION_STORAGE_KEY}')==='reduced'){document.documentElement.dataset.motion='reduced';}}catch(e){}})();`;
