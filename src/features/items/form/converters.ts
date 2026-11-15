import { StringUtil } from '../../../utils/stringUtil';
import type { InternalCreateItemRequestDto, InternalUpdateItemRequestDto } from '../dtos/item-dto';
import type { CreateItemFormType, UpdateItemFormType } from './index';

/**
 * Converts create form data to API DTO format
 */
export const convertCreateFormToDto = (form: CreateItemFormType): InternalCreateItemRequestDto => {
  const dto: InternalCreateItemRequestDto = {
    itemGroupCode: form.itemGroupCode,
    idManageFlag: String(form.idManageFlag || false),
    caseShippingFlag: String(form.caseShippingFlag || false),
    itemName: form.itemName,
    itemNo: form.itemNo,
    itemTypeCode: form.itemTypeCode,
    checkDateExpirationFlag: String(form.checkDateExpirationFlag || false),
    daysBeforeShippingDeadline: form.daysBeforeShippingDeadline,
    foreignItemFlag: String(form.foreignItemFlag || false),
    setItemFlag: String(form.setItemFlag || false),
    salesPageURL: form.salesPageURL,
    gtinCode: form.gtinCode,
    unitRetailPrice: form.unitRetailPrice,
    unitCostPrice: form.unitCostPrice,
    shippingTagContentsName: StringUtil.toWide(form.shippingTagContentsName),
    sizeD: form.sizeD,
    sizeW: form.sizeW,
    sizeH: form.sizeH,
    qtyPOPoint: form.qtyPOPoint,
    qtyPOLot: form.qtyPOLot,
    supplierCode: form.supplierCode,
    itemMemo: form.itemMemo,
    hSCode: form.hSCode,
    originCountryCode: form.originCountryCode,
    productHSDescription1: form.productHSDescription1,
    productHSDescription2: form.productHSDescription2,
  };

  if (form.setItemFlag && form.setItems && form.setItems.length > 0) {
    dto.setItems = form.setItems.map((item) => ({
      itemNo: item.itemNo,
      itemName: item.itemName,
      qtyInSet: item.quantity,
      salesPageURL: item.salesPageURL,
    }));
  }

  if (form.setItemFlag) {
    // Legacy Blazor behavior: set items do not send order/size fields.
    dto.supplierCode = undefined;
    dto.qtyPOPoint = undefined;
    dto.qtyPOLot = undefined;
    dto.sizeD = undefined;
    dto.sizeW = undefined;
    dto.sizeH = undefined;
  }

  return dto;
};

/**
 * Converts update form data to API DTO format
 */
export const convertUpdateFormToDto = (
  itemNo: string,
  updateDateTime: string,
  form: UpdateItemFormType,
): InternalUpdateItemRequestDto => {
  const dto: InternalUpdateItemRequestDto = {
    itemNo: itemNo,
    updateDateTime: updateDateTime,
    idManageFlag: form.idManageFlag || false,
    caseShippingFlag: form.caseShippingFlag || false,
    foreignItemFlag: form.foreignItemFlag || false,
    setItemFlag: form.setItemFlag || false,
  };

  // Optional fields
  if (form.itemName !== undefined) dto.itemName = form.itemName;
  if (form.itemGroupCode !== undefined) dto.itemGroupCode = form.itemGroupCode;
  if (form.salesPageURL) dto.salesPageURL = form.salesPageURL;
  if (form.unitRetailPrice !== undefined) dto.unitRetailPrice = form.unitRetailPrice;
  if (form.unitCostPrice !== undefined) dto.unitCostPrice = form.unitCostPrice;
  if (form.shippingTagContentsName !== undefined) {
    dto.shippingTagContentsName = StringUtil.toWide(form.shippingTagContentsName);
  }
  if (form.sizeD !== undefined) dto.sizeD = form.sizeD;
  if (form.sizeW !== undefined) dto.sizeW = form.sizeW;
  if (form.sizeH !== undefined) dto.sizeH = form.sizeH;
  if (form.qtyPOPoint !== undefined) dto.qtyPOPoint = form.qtyPOPoint;
  if (form.qtyPOLot !== undefined) dto.qtyPOLot = form.qtyPOLot;
  if (form.supplierCode !== undefined) dto.supplierCode = form.supplierCode;
  if (form.itemMemo !== undefined) dto.itemMemo = form.itemMemo;
  if (form.hSCode !== undefined) dto.hSCode = form.hSCode;
  if (form.originCountryCode !== undefined) dto.originCountryCode = form.originCountryCode;
  if (form.productHSDescription1 !== undefined)
    dto.productHSDescription1 = form.productHSDescription1;
  if (form.productHSDescription2 !== undefined)
    dto.productHSDescription2 = form.productHSDescription2;
  if (form.checkDateExpirationFlag !== undefined)
    dto.checkDateExpirationFlag = form.checkDateExpirationFlag;
  if (form.daysBeforeShippingDeadline !== undefined)
    dto.daysBeforeShippingDeadline = form.daysBeforeShippingDeadline;

  if (form.setItemFlag && form.setItems && form.setItems.length > 0) {
    dto.setItems = form.setItems.map((item) => ({
      itemNo: item.itemNo,
      itemName: item.itemName,
      qtyInSet: item.quantity,
      salesPageURL: item.salesPageURL,
    }));
  }

  if (form.setItemFlag) {
    // Legacy Blazor behavior: set items do not send order/size fields.
    dto.supplierCode = undefined;
    dto.qtyPOPoint = undefined;
    dto.qtyPOLot = undefined;
    dto.sizeD = undefined;
    dto.sizeW = undefined;
    dto.sizeH = undefined;
  }

  if (form.removeSetItemNos && form.removeSetItemNos.length > 0) {
    dto.removeSetItemNos = form.removeSetItemNos.filter(
      (itemNo): itemNo is string => itemNo !== undefined,
    );
  }

  return dto;
};
