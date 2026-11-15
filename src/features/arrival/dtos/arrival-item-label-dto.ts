export type ItemLabelPrintType = '24' | '40';

export type InternalItemLabelDto = {
  itemNo: string;
  itemPONo: string;
  labelCount: number;
};

export type InternalGetPdfItemLabelRequestDto = {
  printType: ItemLabelPrintType;
  itemLabels: InternalItemLabelDto[];
};
