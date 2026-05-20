#!/usr/bin/env node
/**
 * Interactive CAPAS environment setup (NewsAPI key optional).
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '.env');
const examplePath = path.join(__dirname, '.env.example');

/**
 * Prompt user for input.
 * @param {string} question
 * @returns {Promise<string>}
 */
function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log('\n=== CAPAS Setup — MovieMafia ===\n');
  console.log('Reddit: no API key (public JSON feeds)');
  console.log('Google Trends: no key (pytrends)\n');

  let env = fs.existsSync(examplePath) ? fs.readFileSync(examplePath, 'utf8') : '';

  const newsKey = await ask('NewsAPI.org key (optional, Enter to skip): ');
  if (newsKey) {
    env = env.replace(/NEWS_API_KEY=.*/, `NEWS_API_KEY=${newsKey}`);
  }

  const demo = await ask('Enable demo mode? [Y/n]: ');
  const demoOn = demo.toLowerCase() !== 'n';
  env = env.replace(/DEMO_MODE=.*/, `DEMO_MODE=${demoOn}`);

  fs.writeFileSync(envPath, env, 'utf8');
  console.log(`\nWrote ${envPath}`);
  console.log('\nNext: npm run setup && npm run generate-data && npm run dev\n');
}

main().catch(console.error);
