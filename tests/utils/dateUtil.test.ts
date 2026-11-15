import { DateUtil } from '../../src/utils/dateUtil';

describe('DateUtil', () => {
  describe('formatDateTime', () => {
    it('should format date in en-US locale', () => {
      const date = new Date(2024, 0, 15, 14, 30, 45); // 2024-01-15 14:30:45
      const result = DateUtil.formatDateTime('en-US', date);
      expect(result).toBe('01/15/2024, 14:30:45');
    });
  });

  describe('parseYYYYMMDDToDate', () => {
    it('should parse valid date string', () => {
      const result = DateUtil.parseYYYYMMDDToDate('2024-03-15');
      expect(result).toEqual(new Date(2024, 2, 15));
    });

    it('should return undefined for undefined input', () => {
      expect(DateUtil.parseYYYYMMDDToDate(undefined)).toBeUndefined();
    });

    it('should return undefined for empty string', () => {
      expect(DateUtil.parseYYYYMMDDToDate('')).toBeUndefined();
    });

    it('should return undefined for malformed string', () => {
      expect(DateUtil.parseYYYYMMDDToDate('invalid')).toBeUndefined();
      expect(DateUtil.parseYYYYMMDDToDate('2024-00-01')).toBeUndefined();
    });
  });

  describe('formatDateToYYYYMMDD', () => {
    it('should format date to YYYY-MM-DD', () => {
      expect(DateUtil.formatDateToYYYYMMDD(new Date(2024, 0, 5))).toBe('2024-01-05');
    });

    it('should pad single-digit month and day', () => {
      expect(DateUtil.formatDateToYYYYMMDD(new Date(2024, 2, 1))).toBe('2024-03-01');
    });

    it('should return undefined for undefined input', () => {
      expect(DateUtil.formatDateToYYYYMMDD(undefined)).toBeUndefined();
    });
  });

  describe('parseFlexibleDateToDate', () => {
    it('should parse yyyy/mm/dd format', () => {
      const result = DateUtil.parseFlexibleDateToDate('2024/03/15');
      expect(result).toEqual(new Date(2024, 2, 15));
    });

    it('should parse yyyy/m/d format', () => {
      const result = DateUtil.parseFlexibleDateToDate('2024/3/5');
      expect(result).toEqual(new Date(2024, 2, 5));
    });

    it('should return undefined for invalid input', () => {
      expect(DateUtil.parseFlexibleDateToDate('20240315')).toBeUndefined();
      expect(DateUtil.parseFlexibleDateToDate('2024-03-15')).toBeUndefined();
      expect(DateUtil.parseFlexibleDateToDate('2024/02/30')).toBeUndefined();
      expect(DateUtil.parseFlexibleDateToDate('invalid')).toBeUndefined();
    });
  });

  describe('formatDateToCompactYYYYMMDD', () => {
    it('should format date to YYYYMMDD', () => {
      expect(DateUtil.formatDateToCompactYYYYMMDD(new Date(2024, 0, 5))).toBe('20240105');
    });

    it('should return undefined for undefined input', () => {
      expect(DateUtil.formatDateToCompactYYYYMMDD(undefined)).toBeUndefined();
    });
  });

  describe('formatDateToSlashYYYYMMDD', () => {
    it('should format date to YYYY/MM/DD', () => {
      expect(DateUtil.formatDateToSlashYYYYMMDD(new Date(2024, 0, 5))).toBe('2024/01/05');
    });

    it('should return undefined for undefined input', () => {
      expect(DateUtil.formatDateToSlashYYYYMMDD(undefined)).toBeUndefined();
    });
  });

  describe('formatYearMonth', () => {
    it('should convert YYYY-MM to MMMM YYYY', () => {
      expect(DateUtil.formatYearMonth('2024-01')).toBe('January 2024');
      expect(DateUtil.formatYearMonth('2023-12')).toBe('December 2023');
    });

    it('should return null for null/undefined', () => {
      expect(DateUtil.formatYearMonth(null)).toBeNull();
      expect(DateUtil.formatYearMonth(undefined)).toBeNull();
    });

    it('should return null for invalid format', () => {
      expect(DateUtil.formatYearMonth('invalid')).toBeNull();
    });
  });

  describe('subtractDays', () => {
    it('should subtract days from date string', () => {
      expect(DateUtil.subtractDays('2024-03-15', 5)).toBe('2024-03-10');
    });

    it('should handle month boundary', () => {
      expect(DateUtil.subtractDays('2024-03-01', 1)).toBe('2024-02-29'); // 2024 is leap year
    });

    it('should handle year boundary', () => {
      expect(DateUtil.subtractDays('2024-01-01', 1)).toBe('2023-12-31');
    });

    it('should return undefined for undefined input', () => {
      expect(DateUtil.subtractDays(undefined, 5)).toBeUndefined();
    });

    it('should return undefined for zero or negative days', () => {
      expect(DateUtil.subtractDays('2024-03-15', 0)).toBeUndefined();
      expect(DateUtil.subtractDays('2024-03-15', -1)).toBeUndefined();
    });
  });

  describe('getDateDaysAgo', () => {
    it('should return a date with time set to midnight', () => {
      const result = DateUtil.getDateDaysAgo(5);
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it('should return correct date for 0 days ago', () => {
      const result = DateUtil.getDateDaysAgo(0);
      const today = new Date();
      expect(result.getDate()).toBe(today.getDate());
    });
  });

  describe('isFutureDate', () => {
    it('should return false for today', () => {
      expect(DateUtil.isFutureDate(new Date())).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(DateUtil.isFutureDate(undefined)).toBe(false);
    });

    it('should return true for a future date', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(DateUtil.isFutureDate(tomorrow)).toBe(true);
    });
  });

  describe('isWithinDaysFromToday', () => {
    it('should return true for today', () => {
      const today = DateUtil.formatDateToYYYYMMDD(new Date());
      expect(DateUtil.isWithinDaysFromToday(today, 30)).toBe(true);
    });

    it('should return false for undefined', () => {
      expect(DateUtil.isWithinDaysFromToday(undefined, 30)).toBe(false);
    });

    it('should return false for zero pastDaysAgo', () => {
      const today = DateUtil.formatDateToYYYYMMDD(new Date());
      expect(DateUtil.isWithinDaysFromToday(today, 0)).toBe(false);
    });

    it('should return false for future date', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const futureStr = DateUtil.formatDateToYYYYMMDD(tomorrow);
      expect(DateUtil.isWithinDaysFromToday(futureStr, 30)).toBe(false);
    });

    it('should return true for date within range', () => {
      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
      const dateStr = DateUtil.formatDateToYYYYMMDD(fiveDaysAgo);
      expect(DateUtil.isWithinDaysFromToday(dateStr, 10)).toBe(true);
    });

    it('should return false for date outside range', () => {
      const longAgo = new Date();
      longAgo.setDate(longAgo.getDate() - 60);
      const dateStr = DateUtil.formatDateToYYYYMMDD(longAgo);
      expect(DateUtil.isWithinDaysFromToday(dateStr, 30)).toBe(false);
    });
  });

  describe('validateDateTargetRange', () => {
    it('should return null for undefined date', () => {
      expect(DateUtil.validateDateTargetRange(undefined, 180)).toBeNull();
    });

    it('should return null for valid date within range', () => {
      const today = DateUtil.formatDateToYYYYMMDD(new Date());
      expect(DateUtil.validateDateTargetRange(today, 180)).toBeNull();
    });

    it('should return "future" for future date', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const futureStr = DateUtil.formatDateToYYYYMMDD(tomorrow);
      expect(DateUtil.validateDateTargetRange(futureStr, 180)).toBe('future');
    });

    it('should return "tooOld" for date beyond range', () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 200);
      const oldStr = DateUtil.formatDateToYYYYMMDD(oldDate);
      expect(DateUtil.validateDateTargetRange(oldStr, 180)).toBe('tooOld');
    });

    it('should return null for zero maxPastDays', () => {
      expect(DateUtil.validateDateTargetRange('2024-01-01', 0)).toBeNull();
    });
  });
});
