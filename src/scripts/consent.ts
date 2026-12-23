// Cookie choice for visitors in the EU, EEA and UK, following Google Consent Mode v2.
const KEY = 'lv8-consent';
export type Choice = 'granted' | 'denied';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

// The site has no server, so the browser's time zone stands in for the visitor's country. It is approximate by nature.
export const zones = new Set([
  ...'Amsterdam Athens Belfast Berlin Bratislava Brussels Bucharest Budapest Busingen Copenhagen Dublin Gibraltar Helsinki Lisbon Ljubljana London Luxembourg Madrid Malta Mariehamn Oslo Paris Prague Riga Rome Sofia Stockholm Tallinn Vaduz Vienna Vilnius Warsaw Zagreb'.split(' ').map((c) => `Europe/${c}`),
  'Atlantic/Azores', 'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Reykjavik', 'Africa/Ceuta', 'Arctic/Longyearbyen', 'Asia/Nicosia', 'Asia/Famagusta',
  'America/Cayenne', 'America/Guadeloupe', 'America/Martinique', 'Indian/Mayotte', 'Indian/Reunion',
]);

export const needsBanner = (timeZone: string, stored: Choice | null): boolean => stored === null && zones.has(timeZone);

/** Private windows and strict settings can block storage; the site must carry on without it. */
export function readChoice(store: Store): Choice | null {
  try {
    const value = store.getItem(KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch { return null; }
}

export function saveChoice(store: Store, choice: Choice): void {
  try { store.setItem(KEY, choice); } catch { /* The banner will simply ask again next time. */ }
}

export const consentState = (choice: Choice) => ({ ad_storage: choice, ad_user_data: choice, ad_personalization: choice, analytics_storage: choice });

export function startBanner(banner: HTMLElement): void {
  const store = ((): Store => { try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {} }; } })();
  if (!needsBanner(Intl.DateTimeFormat().resolvedOptions().timeZone, readChoice(store))) return;
  banner.hidden = false;
  banner.addEventListener('click', (e) => {
    const choice = (e.target as Element).closest<HTMLElement>('[data-choice]')?.dataset.choice as Choice | undefined;
    if (!choice) return;
    saveChoice(store, choice);
    (window as unknown as { gtag: (...args: unknown[]) => void }).gtag('consent', 'update', consentState(choice));
    banner.hidden = true;
  });
}
