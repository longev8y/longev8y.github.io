import type { ImageMetadata } from 'astro';
import type { Locale } from '../lib/paths.ts';

export type PersonId = 'ishan-sheth' | 'bhumika-sheth';

type Person = {
  name: string;
  /** Dictionary key for the job title. */
  roleKey: string;
  years: string;
  linkedin: string;
  /** Import a portrait from src/assets/people/ and set it here. Until then pages show a TODO. */
  photo?: ImageMetadata;
  /** Two or three sentences per language. Until then author pages show a TODO. */
  bio?: Record<Locale, string>;
};

export const people: Record<PersonId, Person> = {
  'ishan-sheth': { name: 'Ishan Sheth', roleKey: 'founder.role.ishan', years: '~15', linkedin: 'https://www.linkedin.com/in/imsheth/' },
  'bhumika-sheth': { name: 'Bhumika Sheth', roleKey: 'founder.role.bhumika', years: '~15', linkedin: 'https://www.linkedin.com/in/thebhumikasheth/' },
};
