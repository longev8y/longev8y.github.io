import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { schemas, type Collection } from './lib/schema.ts';

// Tests build a copy of the site from another folder, to try the case study template.
const folder = process.env.CONTENT_DIR ?? 'src/content';

const collection = <C extends Collection>(name: C) =>
  defineCollection({ loader: glob({ pattern: '**/*.md', base: `./${folder}/${name}` }), schema: schemas[name] });

export const collections = {
  pages: collection('pages'),
  services: collection('services'),
  articles: collection('articles'),
  glossary: collection('glossary'),
  caseStudies: collection('caseStudies'),
};
