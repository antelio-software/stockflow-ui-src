const getValidDetailLines = (updateValue?: string): string[] => {
  return (updateValue ?? '')
    .split(',')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => {
      const parts = line.split(':');
      const itemNo = (parts[0] ?? '').trim();
      const qty = (parts[3] ?? '').trim();
      return itemNo !== '' && qty !== '' && qty !== '0';
    });
};

export const hasAtLeastOneValidAddLine = (updateValue?: string): boolean => {
  return getValidDetailLines(updateValue).length > 0;
};

export const filterDetailLineUpdateValue = (updateValue?: string): string => {
  return getValidDetailLines(updateValue).join(',');
};
