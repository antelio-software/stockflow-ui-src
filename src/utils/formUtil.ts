export const FormUtil = {
  parseOptionalString: (value: string | undefined): string | undefined => {
    if (!value) {
      return undefined;
    }
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  },
  parseOptionalNumber: (value: number | string | '' | undefined): number | undefined => {
    if (value === '' || value === undefined || value === null) {
      return undefined;
    }
    if (typeof value === 'number') {
      return Number.isNaN(value) ? undefined : value;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  },
  /**
   * Parse and assign optional string field to DTO if value exists
   */
  assignOptionalString: <T extends object>(
    dto: T,
    key: keyof T,
    value: string | undefined,
  ): void => {
    const parsed = FormUtil.parseOptionalString(value);
    if (parsed) {
      Reflect.set(dto as object, key, parsed);
    }
  },
  /**
   * Parse and assign optional number field to DTO if value exists
   */
  assignOptionalNumber: <T extends object>(
    dto: T,
    key: keyof T,
    value: number | string | '' | undefined,
  ): void => {
    const parsed = FormUtil.parseOptionalNumber(value);
    if (parsed !== undefined) {
      Reflect.set(dto as object, key, parsed);
    }
  },
};
