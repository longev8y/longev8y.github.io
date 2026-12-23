// Every contact detail and service ID lives here. Set the IDs in .env (see .env.example).
type Env = Record<string, string | boolean | undefined>;

export function readSettings(env: Env) {
  const get = (key: string): string | undefined => {
    const value = String(env[key] ?? '').trim();
    return value === '' ? undefined : value;
  };
  // A half-pasted address would give visitors a dead button, so it stops the build instead.
  const address = (key: string): string | undefined => {
    const value = get(key);
    if (value && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(value)) throw new Error(`${key} must be a full address starting with https://, but it is "${value}".`);
    return value;
  };
  const formId = get('PUBLIC_FORMSPREE_ID');
  if (formId && !/^\w+$/.test(formId)) throw new Error(`PUBLIC_FORMSPREE_ID must be only the last part of the form's address, but it is "${formId}".`);
  return {
    name: 'LONGEV8Y',
    url: 'https://longev8y.com',
    email: 'longev8y@gmail.com',
    founded: '2026',
    social: [
      { label: 'LinkedIn', url: 'https://www.linkedin.com/company/longev8y/' },
      { label: 'X', url: 'https://x.com/longev8y' },
      { label: 'Instagram', url: 'https://www.instagram.com/longev8y/' },
      { label: 'Facebook', url: 'https://www.facebook.com/longev8y/' },
      { label: 'GitHub', url: 'https://github.com/longev8y' },
    ],
    address: { street: 'D-1202 Surat Diamond Bourse, Khajod', city: 'Surat', region: 'Gujarat', postcode: '395007' },
    gtmId: get('PUBLIC_GTM_ID'),
    // Documentation only: GA4 is a tag inside GTM, never hard-coded, so visits are not counted twice.
    ga4Id: get('PUBLIC_GA4_ID'),
    beehiivEmbed: get('PUBLIC_BEEHIIV_EMBED'),
    beehiivSubscribeUrl: address('PUBLIC_BEEHIIV_SUBSCRIBE_URL'),
    beehiivLangField: get('PUBLIC_BEEHIIV_LANG_FIELD'),
    formspreeId: formId,
    calendlyUrl: address('PUBLIC_CALENDLY_URL'),
    whatsapp: get('PUBLIC_WHATSAPP_NUMBER'),
  };
}

/** The address on one line. In Latin letters in every language, as it is written on post and maps. */
export const fullAddress = ({ address: a }: Pick<Settings, 'address'>): string => `${a.street}, ${a.city}, ${a.region} ${a.postcode}`;

export type Settings = ReturnType<typeof readSettings>;

// import.meta.env exists in Astro and Vitest; plain Node scripts fall back to the process environment.
export const site: Settings = readSettings((import.meta as { env?: Env }).env ?? process.env);
