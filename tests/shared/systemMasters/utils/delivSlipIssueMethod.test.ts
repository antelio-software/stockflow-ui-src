import {
  getDelivSlipIssueMethodAllowedCodes,
  getDelivSlipIssueMethodOptionKey,
  isValidDelivSlipIssueMethodCode,
  normalizeDelivSlipIssueMethodCode,
} from '../../../../src/shared/systemMasters/utils/delivSlipIssueMethod';

const mockMethods = [
  { code: '10', name: 'Digital Delivery Slip' },
  { code: '11', name: 'Paper Delivery Slip Issuance' },
  { code: '12', name: 'No Delivery Slip' },
];

describe('getDelivSlipIssueMethodOptionKey', () => {
  it('should return "electronic" for code 10', () => {
    expect(getDelivSlipIssueMethodOptionKey('10')).toBe('electronic');
  });

  it('should return "paper" for code 11', () => {
    expect(getDelivSlipIssueMethodOptionKey('11')).toBe('paper');
  });

  it('should return "none" for code 12', () => {
    expect(getDelivSlipIssueMethodOptionKey('12')).toBe('none');
  });

  it('should return undefined for unknown code', () => {
    expect(getDelivSlipIssueMethodOptionKey('99')).toBeUndefined();
  });

  it('should return undefined for null/undefined', () => {
    expect(getDelivSlipIssueMethodOptionKey(null)).toBeUndefined();
    expect(getDelivSlipIssueMethodOptionKey(undefined)).toBeUndefined();
  });

  it('should handle whitespace in code', () => {
    expect(getDelivSlipIssueMethodOptionKey(' 10 ')).toBe('electronic');
  });
});

describe('getDelivSlipIssueMethodAllowedCodes', () => {
  it('should return codes from methods', () => {
    expect(getDelivSlipIssueMethodAllowedCodes(mockMethods)).toEqual(['10', '11', '12']);
  });

  it('should deduplicate codes', () => {
    const duplicated = [...mockMethods, { code: '10', name: 'dup' }];
    const result = getDelivSlipIssueMethodAllowedCodes(duplicated);
    expect(result).toEqual(['10', '11', '12']);
  });

  it('should return default codes for empty methods', () => {
    const result = getDelivSlipIssueMethodAllowedCodes([]);
    expect(result).toEqual(['10', '11', '12']);
  });
});

describe('isValidDelivSlipIssueMethodCode', () => {
  it('should return true for valid code', () => {
    expect(isValidDelivSlipIssueMethodCode('10', mockMethods)).toBe(true);
  });

  it('should return false for invalid code', () => {
    expect(isValidDelivSlipIssueMethodCode('99', mockMethods)).toBe(false);
  });

  it('should return false for null/undefined', () => {
    expect(isValidDelivSlipIssueMethodCode(null, mockMethods)).toBe(false);
    expect(isValidDelivSlipIssueMethodCode(undefined, mockMethods)).toBe(false);
  });
});

describe('normalizeDelivSlipIssueMethodCode', () => {
  it('should return code if valid', () => {
    expect(normalizeDelivSlipIssueMethodCode('10', mockMethods)).toBe('10');
  });

  it('should return undefined if invalid', () => {
    expect(normalizeDelivSlipIssueMethodCode('99', mockMethods)).toBeUndefined();
  });

  it('should return undefined for null/undefined', () => {
    expect(normalizeDelivSlipIssueMethodCode(null, mockMethods)).toBeUndefined();
    expect(normalizeDelivSlipIssueMethodCode(undefined, mockMethods)).toBeUndefined();
  });
});
