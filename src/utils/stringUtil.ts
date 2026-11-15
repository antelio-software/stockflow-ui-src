export const StringUtil = {
  snakeToCamelCase: (str: string): string => {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  },
  toWide: (value?: string): string | undefined => {
    // Width conversion is not applied; the value is returned unchanged.
    return value;
  },
  truncateText: (text: string | undefined | null, maxLength = 40): string => {
    if (!text) return '';
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
  },
};
