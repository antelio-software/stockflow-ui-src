import {
  hasExpirationOrShippingOrToggle,
  hasExpirationWithoutShippingDeadline,
  isItemCheckExpirationEnabled,
} from '../../../src/features/arrival/form';

// ─── isItemCheckExpirationEnabled ─────────────────────────

describe('isItemCheckExpirationEnabled', () => {
  it('For boolean true, return true', () => {
    expect(isItemCheckExpirationEnabled({ checkDateExpirationFlag: true })).toBe(true);
  });

  it('For boolean false, return false', () => {
    expect(isItemCheckExpirationEnabled({ checkDateExpirationFlag: false })).toBe(false);
  });

  it('For the string "true", return true', () => {
    expect(isItemCheckExpirationEnabled({ checkDateExpirationFlag: 'true' })).toBe(true);
  });

  it('For the string "false", return false', () => {
    expect(isItemCheckExpirationEnabled({ checkDateExpirationFlag: 'false' })).toBe(false);
  });

  it('For undefined, return false', () => {
    expect(isItemCheckExpirationEnabled(undefined)).toBe(false);
    expect(isItemCheckExpirationEnabled({})).toBe(false);
  });
});

// ─── hasExpirationOrShippingOrToggle ──────────────────────

describe('hasExpirationOrShippingOrToggle', () => {
  it('If the expiration date is entered, return true', () => {
    expect(
      hasExpirationOrShippingOrToggle({
        dateExpiration: '2025-12-31',
        dateShippingDeadline: '',
        enableCheckExpirationDate: false,
      }),
    ).toBe(true);
  });

  it('If the ship-by date is entered, return true', () => {
    expect(
      hasExpirationOrShippingOrToggle({
        dateExpiration: '',
        dateShippingDeadline: '2025-12-31',
        enableCheckExpirationDate: false,
      }),
    ).toBe(true);
  });

  it('If expiration date registration is ON, return true', () => {
    expect(
      hasExpirationOrShippingOrToggle({
        dateExpiration: '',
        dateShippingDeadline: '',
        enableCheckExpirationDate: true,
      }),
    ).toBe(true);
  });

  it('If all are empty / false, return false', () => {
    expect(
      hasExpirationOrShippingOrToggle({
        dateExpiration: '',
        dateShippingDeadline: '',
        enableCheckExpirationDate: false,
      }),
    ).toBe(false);
  });
});

// ─── hasExpirationWithoutShippingDeadline ─────────────────

describe('hasExpirationWithoutShippingDeadline', () => {
  it('With an expiration date and without a ship-by date, return true', () => {
    expect(
      hasExpirationWithoutShippingDeadline({
        dateExpiration: '2025-12-31',
        dateShippingDeadline: '',
      }),
    ).toBe(true);
  });

  it('With an expiration date and with a ship-by date, return false', () => {
    expect(
      hasExpirationWithoutShippingDeadline({
        dateExpiration: '2025-12-31',
        dateShippingDeadline: '2025-12-01',
      }),
    ).toBe(false);
  });

  it('Without an expiration date, return false', () => {
    expect(
      hasExpirationWithoutShippingDeadline({
        dateExpiration: '',
        dateShippingDeadline: '',
      }),
    ).toBe(false);
  });
});
