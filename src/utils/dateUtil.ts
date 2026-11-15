function createValidatedDate(year: number, month: number, day: number): Date | undefined {
  if (!year || !month || !day) {
    return undefined;
  }

  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return undefined;
  }

  return date;
}

function normalizeDateToStartOfDay(date: Date): Date {
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);
  return normalizedDate;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DateUtil = {
  /**
   * Formats a date to a string in the format "MM/DD/YYYY, HH:mm:ss".
   * @param date - The date to format.
   * @returns A formatted date string.
   */
  formatDateTime: (locales: 'en-US', date: Date): string => {
    return date.toLocaleString(locales, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
  },

  parseYYYYMMDDToDate: (dateString: string | undefined): Date | undefined => {
    if (!dateString) {
      return undefined;
    }

    const [year, month, day] = dateString.split('-').map(Number);
    if (!year || !month || !day) {
      return undefined;
    }

    return new Date(year, month - 1, day);
  },
  parseFlexibleDateToDate: (dateString: string | undefined): Date | undefined => {
    if (!dateString) {
      return undefined;
    }

    const matched = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(dateString);
    if (matched == null) {
      return undefined;
    }

    const year = Number(matched[1]);
    const month = Number(matched[2]);
    const day = Number(matched[3]);

    return createValidatedDate(year, month, day);
  },
  formatDateToYYYYMMDD: (date: Date | undefined): string | undefined => {
    if (!date) {
      return undefined;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  },
  formatDateToCompactYYYYMMDD: (date: Date | undefined): string | undefined => {
    if (!date) {
      return undefined;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}${month}${day}`;
  },
  formatDateToSlashYYYYMMDD: (date: Date | undefined): string | undefined => {
    if (!date) {
      return undefined;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}/${month}/${day}`;
  },
  formatYearMonth: (yearMonth: string | null | undefined): string | null => {
    if (!yearMonth) return null;
    const [year, month] = yearMonth.split('-');
    if (!year || !month) return null;
    const monthName = MONTH_NAMES[Number(month) - 1];
    if (!monthName) return `${year}/${month}`;
    return `${monthName} ${year}`;
  },

  subtractDays: (dateString: string | undefined, days: number): string | undefined => {
    if (!dateString || days <= 0) return undefined;
    const date = DateUtil.parseYYYYMMDDToDate(dateString);
    if (!date) return undefined;
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return DateUtil.formatDateToYYYYMMDD(result);
  },

  getDateDaysAgo: (days: number): Date => {
    const d = normalizeDateToStartOfDay(new Date());
    d.setDate(d.getDate() - days);
    return d;
  },

  isFutureDate: (date: Date | undefined): boolean => {
    if (!date) return false;
    return normalizeDateToStartOfDay(date) > normalizeDateToStartOfDay(new Date());
  },

  isWithinDaysFromToday: (dateString: string | undefined, pastDaysAgo: number): boolean => {
    if (!dateString || pastDaysAgo <= 0) return false;
    const date = DateUtil.parseYYYYMMDDToDate(dateString);
    if (!date) return false;
    const today = normalizeDateToStartOfDay(new Date());
    const minDate = DateUtil.getDateDaysAgo(pastDaysAgo);
    return date >= minDate && date <= today;
  },

  validateDateTargetRange: (
    dateString: string | undefined,
    maxPastDays: number,
  ): 'future' | 'tooOld' | null => {
    if (!dateString || maxPastDays <= 0) return null;
    const date = DateUtil.parseYYYYMMDDToDate(dateString);
    if (!date) return null;
    const today = normalizeDateToStartOfDay(new Date());
    const targetDate = normalizeDateToStartOfDay(date);
    if (targetDate > today) return 'future';
    const minDate = DateUtil.getDateDaysAgo(maxPastDays);
    if (targetDate < minDate) return 'tooOld';
    return null;
  },
};
