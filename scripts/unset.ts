// Runs after a build: lists the services that are not set up yet and what visitors get in the meantime.
import { existsSync } from 'node:fs';
import { readSettings } from '../src/config/site.ts';
import { unsetSettings } from '../src/lib/links.ts';

if (existsSync('.env')) process.loadEnvFile('.env');
const unset = unsetSettings(readSettings(process.env));
if (unset.length) console.log(`\nNot set yet (add them to .env):\n${unset.map((s) => `  ${s.name}: ${s.effect}`).join('\n')}\n`);
else console.log('\nEvery service is set.\n');
