import fs from 'node:fs/promises';
import path from 'node:path';
import { config as loadDotenv } from 'dotenv';
import { google } from 'googleapis';
import { transformSheetToJson } from './lib/transformSheetToJson';

loadDotenv({ path: path.resolve('secrets/.env.hint-tooltip') });

const OUTPUT_BASE_DIR = path.resolve('src/middlewares/i18n/locales');
const GOOGLE_CREDENTIAL_PATH = path.resolve(
  process.env.GOOGLE_CREDENTIAL_PATH ?? 'secrets/credentials.json',
);
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SHEET_NAME = process.env.SHEET_NAME;
const SHEET_RANGE = process.env.SHEET_RANGE;

if (!SPREADSHEET_ID) throw new Error('Missing required .env : SPREADSHEET_ID');
if (!SHEET_NAME) throw new Error('Missing required .env : SHEET_NAME');

async function fetchSheetData(): Promise<string[][]> {
  const auth = new google.auth.GoogleAuth({
    keyFile: GOOGLE_CREDENTIAL_PATH,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const sheets = google.sheets({ version: 'v4', auth });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: SHEET_RANGE ? `${SHEET_NAME}!${SHEET_RANGE}` : SHEET_NAME,
  });

  return res.data.values ?? [];
}

async function main(): Promise<void> {
  const [headers, ...rows] = await fetchSheetData();
  const json = transformSheetToJson(headers, rows);

  await Promise.all(
    Object.entries(json).map(async ([lang, data]) => {
      const filepath = path.join(OUTPUT_BASE_DIR, lang, 'hint-tooltip.json');
      await fs.mkdir(path.dirname(filepath), { recursive: true });
      const content = `${JSON.stringify(data, null, 2)}\n`;
      await fs.writeFile(filepath, content);
      console.info(`✅ Done: ${filepath}`);
    }),
  );
}

main().catch((error) => {
  console.error(`❌ Error: ${error}`);
  process.exit(1);
});
