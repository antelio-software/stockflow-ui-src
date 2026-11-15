import fs from 'node:fs/promises';
import path from 'node:path';
import { config as loadDotenv } from 'dotenv';
import { google } from 'googleapis';

loadDotenv({ path: path.resolve('secrets/.env.hint-tooltip') });

const GOOGLE_CREDENTIAL_PATH = path.resolve(
  process.env.GOOGLE_CREDENTIAL_PATH ?? 'secrets/credentials.json',
);
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SOURCE_SHEET_NAME = process.env.SHEET_NAME;
const TARGET_SHEET_NAME = 'Current';

if (!SPREADSHEET_ID) throw new Error('Missing required .env : SPREADSHEET_ID');
if (!SOURCE_SHEET_NAME) throw new Error('Missing required .env : SHEET_NAME');

type TooltipEntry = {
  pageName: string;
  formName: string;
  description: string;
  helpPageUrl: string;
};

type MappedEntry = {
  dtoKey: string;
  description: string;
  helpPageUrl: string;
};

const ROW_KEYS = ['title', 'description', 'linkLabel', 'linkUrl', 'imageUrl'] as const;

const FORM_NAME_TO_DTO_KEY: Record<string, Record<string, string | null>> = {
  ItemMaster: {
    ItemImageFile: 'itemImage',
    SalesPageURL: 'salesPageURL',
    ItemNo: 'itemNo',
    ItemName: 'itemName',
    GTINCode: 'gtinCode',
    ItemTypeCode: 'itemTypeCode',
    ItemGroupCode: 'itemGroupCode',
    ShippingTagContentsName: 'shippingTagContentsName',
    UnitRetailPrice: 'unitRetailPrice',
    UnitCostPrice: 'unitCostPrice',
    DefaultTransporterCode: 'transporterCode',
    SizeW: 'sizeW',
    SizeD: 'sizeD',
    SizeH: 'sizeH',
    Weight: null,
    ItemMemo: 'itemMemo',
    QtyLot: 'qtyPOLot',
    QtyAutoOrder: 'qtyPOPoint',
    IdManageFlag: 'idManageFlag',
    ForeignItemFlag: 'foreignItemFlag',
    HSCode: 'hSCode',
    OriginCountryCode: 'originCountryCode',
    ProductHSDescription1: 'productHSDescription1',
    ProductHSDescription2: 'productHSDescription2',
    SetItemFlag: 'setItemFlag',
    ItemNoDataList_1: 'setItems.itemNo',
    ItemNameDataList_1: 'setItems.itemName',
    QtyInSet_1: 'setItems.qtyInSet',
  },
  ItemPO: {
    ArrivalTransInvNo: 'arrivalTransInvNo',
    DateDelivPromise: 'dateDelivPromise',
    ArrivalTransporterTypeCode: 'arrivalTransporterTypeCode',
    ItemNo_1: 'itemNo',
    ItemName_1: 'itemName',
    QtyPO_1: 'qtyPOOrigin',
    DateExpiration_1: 'dateExpiration',
    DateShippingDeadline_1: 'dateShippingDeadline',
    WHTask1_1: 'enableMixedSorting',
    WHTask2_1: 'enableBarcodeAttachment',
    WHTask3_1: 'enableQuantityInspection',
    WHTask4_1: 'enableBubbleWrap',
    WHTask5_1: 'enableDoubleBubbleWrap',
    WHTask7_1: 'enableFlyerPrinting',
    WHTask8_1: 'enablePutInBag',
    WHTask10_1: 'enableAdvancePayment',
    WHTask11_1: 'enableBtoBReturn',
    WHTask12_1: 'enableSpecialIncidentalWork',
    WHTask13_1: null,
    WHTask14_1: null,
    WHTask15_1: null,
    WHTask16_1: null,
    ItemPOMemo: null,
  },
  ECOrder: {
    CustShopCode: 'custShopCode',
    OrderNo: 'orderNo',
    IsOverSear: 'toOverseas',
    ShippingCountry: 'shippingCountryCode',
    ShippingName: 'shippingName',
    ShippingNamePhonetic: 'shippingNamePhonetic',
    ShippingZipCode: 'shippingZipCode',
    ShippingPrefName: 'shippingPrefName',
    ShippingAddress1: 'shippingAddress1',
    ShippingAddress2: 'shippingAddress2',
    ShippingPhone: 'shippingPhone',
    ShippingFax: 'shippingFax',
    ShippingCompanyName: 'shippingCompanyName',
    OrderCountry: null,
    OrderName: 'orderName',
    OrderNamePhonetic: 'orderNamePhonetic',
    OrderZipCode: 'orderZipCode',
    OrderPrefName: 'orderPrefName',
    OrderAddress1: 'orderAddress1',
    OrderAddress2: 'orderAddress2',
    OrderPhone: 'orderPhone',
    OrderFax: 'orderFax',
    OrderCompanyName: 'orderCompanyName',
    OrderEMail: 'orderEMail',
    ECItemNo_1: 'ecOrderItems.ecItemNo',
    ItemName_1: null,
    UnitPrice_1: 'ecOrderItems.unitPrice',
    QtyOrder_1: 'ecOrderItems.qtyOrder',
    LineMemo_1: null,
    TransporterCode: 'transporterCode',
    TemperatureLevel: null,
    DateDesiredDelivery: 'dateDesiredDelivery',
    DeliveryTimeCode: 'deliveryTimeCode',
    AmtPointUsing: 'amtPointUsing',
    AmtCodCharge: 'amtCodCharge',
    AmtShippingCharge: 'amtShippingCharge',
    AmtDiscount: 'amtDiscount',
    PaymentMethodCode: 'paymentMethodCode',
    PickingDescription: null,
    ShippingTagDescription: 'shippingTagDescription',
    ReceiptFlag: 'isIssueReceipt',
    OrderOptionNo: 'orderOptionNo',
  },
  ECOrderDelivery: {
    CustShopCode: 'custShopCode',
    ECCustomerCode: 'ecCustomerCode',
    ECCustomerName: null,
    ShippingName: 'shippingName',
    ShippingNamePhonetic: 'shippingNamePhonetic',
    ShippingZipCode: 'shippingZipCode',
    ShippingPrefName: 'shippingPrefName',
    ShippingAddress1: 'shippingAddress1',
    ShippingAddress2: 'shippingAddress2',
    ShippingPhone: 'shippingPhone',
    ShippingEMail: 'shippingEMail',
    ECItemNo_1: 'ecOrderItems.ecItemNo',
    ItemName_1: null,
    UnitPrice_1: 'ecOrderItems.unitPrice',
    QtyOrder_1: 'ecOrderItems.qtyOrder',
    TransporterCode: 'transporterCode',
  },
};

async function loadTooltipData(): Promise<TooltipEntry[]> {
  const content = await fs.readFile(path.resolve('scripts/prev-app-tooltip.js'), 'utf-8');
  return new Function(`return ${content}`)() as TooltipEntry[];
}

function mapAndMergeEntries(tooltipData: TooltipEntry[]): MappedEntry[] {
  const mergedMap = new Map<string, MappedEntry>();
  let skippedCount = 0;

  for (const entry of tooltipData) {
    const pageMapping = FORM_NAME_TO_DTO_KEY[entry.pageName];
    if (!pageMapping) {
      console.warn(`  Unknown pageName: ${entry.pageName}`);
      skippedCount++;
      continue;
    }

    const dtoKey = pageMapping[entry.formName];
    if (dtoKey === null || dtoKey === undefined) {
      skippedCount++;
      continue;
    }

    const mapKey = `${entry.pageName}::${dtoKey}`;
    const existing = mergedMap.get(mapKey);

    if (existing) {
      if (entry.description && existing.description) {
        existing.description = `${existing.description}\n${entry.description}`;
      } else if (entry.description) {
        existing.description = entry.description;
      }
      if (entry.helpPageUrl) {
        existing.helpPageUrl = entry.helpPageUrl;
      }
    } else {
      mergedMap.set(mapKey, {
        dtoKey,
        description: entry.description,
        helpPageUrl: entry.helpPageUrl,
      });
    }
  }

  console.info(`  Skipped: ${skippedCount} entries`);
  console.info(`  Merged result: ${mergedMap.size} unique entries`);

  return Array.from(mergedMap.values());
}

async function main(): Promise<void> {
  const auth = new google.auth.GoogleAuth({
    keyFile: GOOGLE_CREDENTIAL_PATH,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SOURCE_SHEET_NAME}!B1:ZZ1`,
  });
  const headers = headerRes.data.values?.[0] ?? [];

  const contextIdx = headers.indexOf('context');
  const groupIdx = headers.indexOf('group');
  const keyIdx = headers.indexOf('key');

  if (contextIdx < 0 || groupIdx < 0 || keyIdx < 0) {
    throw new Error(
      `Required headers not found. headers=[${headers.join(', ')}] ` +
        `context=${contextIdx}, group=${groupIdx}, key=${keyIdx}`,
    );
  }

  const jaIdx = headers.findIndex((h, i) => i > keyIdx && h.toLowerCase() === 'ja');
  if (jaIdx < 0) {
    throw new Error(`"ja" column not found after "key" column. headers=[${headers.join(', ')}]`);
  }

  console.info(
    `Header mapping: context=${contextIdx}, group=${groupIdx}, key=${keyIdx}, ja=${jaIdx}`,
  );

  const tooltipData = await loadTooltipData();
  console.info(`Loaded ${tooltipData.length} tooltip entries`);

  const mappedEntries = mapAndMergeEntries(tooltipData);

  const dataRows: string[][] = [];

  for (let i = 0; i < mappedEntries.length; i++) {
    const entry = mappedEntries[i];
    const itemNumber = i + 1;

    for (const key of ROW_KEYS) {
      const row: string[] = new Array(headers.length).fill('');

      row[groupIdx] = entry.dtoKey;
      row[keyIdx] = key;

      if (key === 'linkLabel') {
        row[0] = String(itemNumber);
      }

      switch (key) {
        case 'description':
          if (entry.description) row[jaIdx] = entry.description;
          break;
        case 'linkLabel':
          if (entry.helpPageUrl) row[jaIdx] = 'View Help';
          break;
        case 'linkUrl':
          if (entry.helpPageUrl) row[jaIdx] = entry.helpPageUrl;
          break;
      }

      dataRows.push(row);
    }
  }

  const allRows = [headers, ...dataRows];

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${TARGET_SHEET_NAME}!B1`,
    valueInputOption: 'RAW',
    requestBody: {
      values: allRows,
    },
  });

  console.info(
    `\n✅ Done: Wrote ${allRows.length} rows (1 header + ${dataRows.length} data) to "${TARGET_SHEET_NAME}" sheet`,
  );
  console.info(
    `   ${mappedEntries.length} entries × 5 rows each = ${mappedEntries.length * 5} data rows`,
  );
}

main().catch((error) => {
  console.error(`❌ Error: ${error}`);
  process.exit(1);
});
