export type HintTooltipJson = {
  [lang: string]: {
    [groupOrContext: string]: {
      [groupOrKey: string]: string | { [key: string]: string };
    };
  };
};

export function transformSheetToJson(headers: string[], rows: string[][]): HintTooltipJson {
  const contextIdx = headers.indexOf('context');
  const groupIdx = headers.indexOf('group');
  const keyIdx = headers.indexOf('key');

  const langs = headers
    .map((header, i) => (i > keyIdx ? { lang: header, index: i } : null))
    .filter(Boolean) as { lang: string; index: number }[];

  const output: HintTooltipJson = {};

  for (const { lang } of langs) {
    output[lang] = {};
  }

  for (const row of rows) {
    const context = row[contextIdx]?.trim() || null;
    const group = row[groupIdx]?.trim();
    const key = row[keyIdx]?.trim();
    if (!group || !key) continue;

    for (const { lang, index } of langs) {
      const value = row[index]?.trim();
      if (!value) continue;

      const root = output[lang];

      if (context) {
        if (typeof root[context] !== 'object' || root[context] === null) {
          (root as unknown as Record<string, unknown>)[context] = {};
        }

        const contextNode = (
          root as unknown as Record<string, Record<string, Record<string, string>>>
        )[context];

        if (typeof contextNode[group] !== 'object' || contextNode[group] === null) {
          (contextNode as unknown as Record<string, unknown>)[group] = {};
        }

        contextNode[group][key] = value;
      } else {
        if (typeof root[group] !== 'object' || root[group] === null) {
          (root as unknown as Record<string, unknown>)[group] = {};
        }

        const groupNode = (root as unknown as Record<string, Record<string, string>>)[group];

        groupNode[key] = value;
      }
    }
  }

  return output;
}
