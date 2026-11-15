import type { TFunction } from 'i18next';

export const UI_COUNT_LIMIT = 10000;

export const ITEM_TYPE_CODE = {
  ITEM: '100',
  CHIRASHI: '500',
  PACKING_LARGE: '510',
  PACKING_SMALL: '511',
  SPECIAL_PACKING: '520',
} as const;

export const INVOICE_STATUS_CODE = {
  SCHEDULED: '100',
  CONFIRMED: '500',
  CANCELLED: '900',
} as const;

export const FEE_TYPE = {
  OPERATION_FEE_TOC: 'operation-fee-toc', // toC Operation Fee
  OPERATION_FEE_TOB: 'operation-fee-tob', // toB Operation Fee
  STORAGE_FEE: 'storage-fee', // Storage Fee
  INBOUND_FEE: 'inbound-fee', // Inbound Fee
  OPTION_FEE: 'option-fee', // Option Fee
  RETURN_FEE: 'return-fee', // Return Fee
  OTHER_FEE: 'other-fee', // Other Fee
} as const;

/**
 * Invoice item names from API (these are API response values, not user-facing labels)
 */
export const INVOICE_ITEM_NAME = {
  SHIPPING_FEE: 'Delivery Fee',
  ADDITIONAL_FEE: 'Additional Fee',
  BUNDLING_FEE: 'Bundling Fee',
  ITEM_COUNT_DISCOUNT: 'Volume Discount',
  DELIVERY_FEE: 'Delivery Fee',
  OPERATION_FEE: 'Operation Fee',
  TAXABLE: 'Taxable',
  NON_TAXABLE: 'Non-taxable',
  EXEMPT: 'Non-taxable',
} as const;

export const ITEM_GROUP_CODE = {
  HOBBY: '11',
  APPLIANCE: '12',
  PC: '13',
  HOME: '14',
  FOOD: '15',
  DRUG: '16',
  TOY: '17',
  CLOTH: '18',
  SPORT: '19',
  BOOK: '20',
  OTHER: '99',
} as const;

export const ORDER_TRANSPORTER_CODE = {
  YAMATO_PARCEL: '1001',
  YAMATO_PARCEL_COMPACT: '1002',
  YAMATO_NEKOPOS: '1004',
  YAMATO_PARCEL_SOFT: '1009',
  SAGAWA_HIKYAKU: '2001',
  DHL_EXPRESS: '5013',
  OMAKASE_CASE_SHIPPING: '9003',
} as const;

export const SHIPPING_TAG_DESCRIPTION_MAX_LENGTH = {
  YAMATO: 22,
  DEFAULT: 16,
} as const;

export const SHIP_TRANSPORTER_CODE = {
  GREEN_BOX: '4001',
  TENPO: '5016',
  MAKER_CHOKUSOU: '5017',
  CHARTER: '5018',
  SOUKONAI_IDOU: '5019',
  SOUKO_UKETORI: '5020',
  RYUTU_PROCESSING_SHIZHI: '5021',
  HAIKI: '5022',
  FBA_SENYOU_YAMATO: '5023',
} as const;

export const FOREIGN_TRANSPORTER_CODE = {
  YAMATO_KOKUSAI_PARCEL: '1210',
} as const;

export const EC_ORDER_TRANSPORTER_CODE = {
  YAMATO_PARCEL: ORDER_TRANSPORTER_CODE.YAMATO_PARCEL,
  YAMATO_PARCEL_COMPACT: ORDER_TRANSPORTER_CODE.YAMATO_PARCEL_COMPACT,
  YAMATO_NEKOPOS: ORDER_TRANSPORTER_CODE.YAMATO_NEKOPOS,
  YAMATO_PARCEL_SOFT: ORDER_TRANSPORTER_CODE.YAMATO_PARCEL_SOFT,
  SAGAWA_HIKYAKU: ORDER_TRANSPORTER_CODE.SAGAWA_HIKYAKU,
  DHL_EXPRESS: ORDER_TRANSPORTER_CODE.DHL_EXPRESS,
  YAMATO_KOKUSAI_PARCEL: FOREIGN_TRANSPORTER_CODE.YAMATO_KOKUSAI_PARCEL,
  OMAKASE_CASE_SHIPPING: ORDER_TRANSPORTER_CODE.OMAKASE_CASE_SHIPPING,
} as const;

export const ITEM_TRANSPORTER_CODE = {
  ...ORDER_TRANSPORTER_CODE,
  ...SHIP_TRANSPORTER_CODE,
  ...FOREIGN_TRANSPORTER_CODE,
} as const;

const itemTransporterCodeValues = Object.values(ITEM_TRANSPORTER_CODE);

export type ItemTransporterCodeValue = (typeof itemTransporterCodeValues)[number];

export const SHIPPER_SETTING_TYPE_CODE = {
  STORE_ONLY: '10',
  STORE_AND_BUYER: '20',
} as const;

export const shipperSettingTypeCodeVaules = Object.values(SHIPPER_SETTING_TYPE_CODE);
export type ShipperSettingTypeCodeValue = (typeof shipperSettingTypeCodeVaules)[number];

export const DELIV_SLIP_ISSUE_METHOD_CODE = {
  ELECTRONIC: '10',
  PAPER: '11',
  NONE: '12',
} as const;

export const delivSlipIssueMethodCodeValues = Object.values(DELIV_SLIP_ISSUE_METHOD_CODE);
export type DelivSlipIssueMethodCodeValue = (typeof delivSlipIssueMethodCodeValues)[number];

export const ITEM_MAPPING_STATUS = {
  MAPPED: 'mapped',
  UNMAPPED: 'unmapped',
  NOT_EXIST_IN_ITEM_MASTER: 'not-exist-in-item-master',
} as const;
export const itemMappingStatusValues = Object.values(ITEM_MAPPING_STATUS);

export type ItemMappingStatus = (typeof itemMappingStatusValues)[number];

export const PO_STATE_CODE = {
  AWAITING_ARRIVAL: '130',
  RECEIVED: '150',
  AWAITING_STORAGE: '155',
  CANCELLED: '900',
} as const;

export const ORDER_STATE_CODE_FOR_SEARCH = {
  WAIT_CONFIRM: '100',
  WAIT_PAYED: '120',
  WAIT_BUNDLE: '130',
  WAIT_ALLOCATE: '150',
  WAIT_SHIP: '300',
  OPERATING_SHIP: '400',
  PENDING: '999',
  SHIPPED: '500',
} as const;
export const orderStateCodeForSearchValues = Object.values(ORDER_STATE_CODE_FOR_SEARCH);

export const SITE_ALLOCATE_STATES = {
  ITEM_NOT_FOUND: 'No matching item number',
  WAIT_CONFIRM: 'Awaiting Confirmation',
  WAIT_ALLOCATE: 'Awaiting Allocation',
} as const;

export const ALLOCATION_STATUSES_QTY_READONLY: readonly string[] = [
  SITE_ALLOCATE_STATES.ITEM_NOT_FOUND,
  SITE_ALLOCATE_STATES.WAIT_CONFIRM,
  SITE_ALLOCATE_STATES.WAIT_ALLOCATE,
];

export type OrderStateCodeForSearch = (typeof orderStateCodeForSearchValues)[number];

export const CUST_ORDER_STATE_CODE_OPERATING_SHIP_DISPLAY_MIN = 340;

const orderTransporterCodeKey = Object.values(ORDER_TRANSPORTER_CODE);
const ecOrderTransporterCodeKey = Object.values(EC_ORDER_TRANSPORTER_CODE);

export type OrderTransporterCodeValue = (typeof orderTransporterCodeKey)[number];
export type ECOrderTransporterCodeValue = (typeof ecOrderTransporterCodeKey)[number];

export const COUNTRY_CODE = {
  ANDORRA: 'AD',
  UNITED_ARAB_EMIRATES: 'AE',
  AFGHANISTAN: 'AF',
  ANTIGUA_AND_BARBUDA: 'AG',
  ANGUILLA: 'AI',
  ALBANIA: 'AL',
  ARMENIA: 'AM',
  NETHERLANDS_ANTILLES: 'AN',
  ANGOLA: 'AO',
  ANTARCTICA: 'AQ',
  ARGENTINA: 'AR',
  AMERICAN_SAMOA: 'AS',
  AUSTRIA: 'AT',
  AUSTRALIA: 'AU',
  ARUBA: 'AW',
  ALAND_ISLANDS: 'AX',
  AZERBAIJAN: 'AZ',
  BOSNIA_AND_HERZEGOVINA: 'BA',
  BARBADOS: 'BB',
  BANGLADESH: 'BD',
  BELGIUM: 'BE',
  BURKINA_FASO: 'BF',
  BULGARIA: 'BG',
  BAHRAIN: 'BH',
  BURUNDI: 'BI',
  BENIN: 'BJ',
  SAINT_BARTHELEMY: 'BL',
  BERMUDA: 'BM',
  BRUNEI_DARUSSALAM: 'BN',
  BOLIVIA: 'BO',
  BRITISH_ANTARCTIC_TERRITORY: 'BQ',
  BRAZIL: 'BR',
  BAHAMAS: 'BS',
  BHUTAN: 'BT',
  BURMA: 'BU',
  BOUVET_ISLAND: 'BV',
  BOTSWANA: 'BW',
  BELARUS: 'BY',
  BELIZE: 'BZ',
  CANADA: 'CA',
  COCOS_ISLANDS: 'CC',
  CONGO_DEMOCRATIC: 'CD',
  CENTRAL_AFRICAN_REPUBLIC: 'CF',
  CONGO: 'CG',
  SWITZERLAND: 'CH',
  COTE_DIVOIRE: 'CI',
  COOK_ISLANDS: 'CK',
  CHILE: 'CL',
  CAMEROON: 'CM',
  CHINA: 'CN',
  COLOMBIA: 'CO',
  COSTA_RICA: 'CR',
  SERBIA_AND_MONTENEGRO: 'CS',
  CANTON_AND_ENDERBURY_ISLANDS: 'CT',
  CUBA: 'CU',
  CAPE_VERDE: 'CV',
  CHRISTMAS_ISLAND: 'CX',
  CYPRUS: 'CY',
  CZECH_REPUBLIC: 'CZ',
  GERMAN_DEMOCRATIC_REPUBLIC: 'DD',
  GERMANY: 'DE',
  DJIBOUTI: 'DJ',
  DENMARK: 'DK',
  DOMINICA: 'DM',
  DOMINICAN_REPUBLIC: 'DO',
  DAHOMEY: 'DY',
  ALGERIA: 'DZ',
  ECUADOR: 'EC',
  ESTONIA: 'EE',
  EGYPT: 'EG',
  WESTERN_SAHARA: 'EH',
  ERITREA: 'ER',
  SPAIN: 'ES',
  ETHIOPIA: 'ET',
  FINLAND: 'FI',
  FIJI: 'FJ',
  FALKLAND_ISLANDS: 'FK',
  MICRONESIA: 'FM',
  FAROE_ISLANDS: 'FO',
  FRENCH_SOUTHERN_AND_ANTARCTIC_TERRITORIES: 'FQ',
  FRANCE: 'FR',
  FRANCE_METROPOLITAN: 'FX',
  GABON: 'GA',
  UNITED_KINGDOM: 'GB',
  GRENADA: 'GD',
  GEORGIA: 'GE',
  FRENCH_GUIANA: 'GF',
  GUERNSEY: 'GG',
  GHANA: 'GH',
  GIBRALTAR: 'GI',
  GREENLAND: 'GL',
  GAMBIA: 'GM',
  GUINEA: 'GN',
  GUADELOUPE: 'GP',
  EQUATORIAL_GUINEA: 'GQ',
  GREECE: 'GR',
  SOUTH_GEORGIA_AND_THE_SOUTH_SANDWICH_ISLANDS: 'GS',
  GUATEMALA: 'GT',
  GUAM: 'GU',
  GUINEA_BISSAU: 'GW',
  GUYANA: 'GY',
  HONG_KONG: 'HK',
  HEARD_ISLAND_AND_MCDONALD_ISLANDS: 'HM',
  HONDURAS: 'HN',
  CROATIA: 'HR',
  HAITI: 'HT',
  HUNGARY: 'HU',
  UPPER_VOLTA: 'HV',
  INDONESIA: 'ID',
  IRELAND: 'IE',
  ISRAEL: 'IL',
  ISLE_OF_MAN: 'IM',
  INDIA: 'IN',
  BRITISH_INDIAN_OCEAN_TERRITORY: 'IO',
  IRAQ: 'IQ',
  IRAN: 'IR',
  ICELAND: 'IS',
  ITALY: 'IT',
  JERSEY: 'JE',
  JAMAICA: 'JM',
  JORDAN: 'JO',
  JAPAN: 'JP',
  JOHNSTON_ISLAND: 'JT',
  KENYA: 'KE',
  KYRGYZSTAN: 'KG',
  CAMBODIA: 'KH',
  KIRIBATI: 'KI',
  COMOROS: 'KM',
  SAINT_KITTS_AND_NEVIS: 'KN',
  KOREA_DEMOCRATIC: 'KP',
  KOREA_REPUBLIC: 'KR',
  KUWAIT: 'KW',
  CAYMAN_ISLANDS: 'KY',
  KAZAKHSTAN: 'KZ',
  LAO: 'LA',
  LEBANON: 'LB',
  SAINT_LUCIA: 'LC',
  LIECHTENSTEIN: 'LI',
  SRI_LANKA: 'LK',
  LIBERIA: 'LR',
  LESOTHO: 'LS',
  LITHUANIA: 'LT',
  LUXEMBOURG: 'LU',
  LATVIA: 'LV',
  LIBYAN_ARAB_JAMAHIRIYA: 'LY',
  MOROCCO: 'MA',
  MONACO: 'MC',
  MOLDOVA: 'MD',
  MONTENEGRO: 'ME',
  SAINT_MARTIN: 'MF',
  MADAGASCAR: 'MG',
  MARSHALL_ISLANDS: 'MH',
  MIDWAY_ISLANDS: 'MI',
  MACEDONIA: 'MK',
  MALI: 'ML',
  MYANMAR: 'MM',
  MONGOLIA: 'MN',
  MACAO: 'MO',
  NORTHERN_MARIANA_ISLANDS: 'MP',
  MARTINIQUE: 'MQ',
  MAURITANIA: 'MR',
  MONTSERRAT: 'MS',
  MALTA: 'MT',
  MAURITIUS: 'MU',
  MALDIVES: 'MV',
  MALAWI: 'MW',
  MEXICO: 'MX',
  MALAYSIA: 'MY',
  MOZAMBIQUE: 'MZ',
  NAMIBIA: 'NA',
  NEW_CALEDONIA: 'NC',
  NIGER: 'NE',
  NORFOLK_ISLAND: 'NF',
  NIGERIA: 'NG',
  NEW_HEBRIDES: 'NH',
  NICARAGUA: 'NI',
  NETHERLANDS: 'NL',
  NORWAY: 'NO',
  NEPAL: 'NP',
  DRONNING_MAUD_LAND: 'NQ',
  NAURU: 'NR',
  NEUTRAL_ZONE: 'NT',
  NIUE: 'NU',
  NEW_ZEALAND: 'NZ',
  OMAN: 'OM',
  PANAMA: 'PA',
  PACIFIC_ISLANDS: 'PC',
  PERU: 'PE',
  FRENCH_POLYNESIA: 'PF',
  PAPUA_NEW_GUINEA: 'PG',
  PHILIPPINES: 'PH',
  PAKISTAN: 'PK',
  POLAND: 'PL',
  SAINT_PIERRE_AND_MIQUELON: 'PM',
  PITCAIRN: 'PN',
  PUERTO_RICO: 'PR',
  PALESTINIAN_TERRITORY: 'PS',
  PORTUGAL: 'PT',
  UNITED_STATES_MISC_PACIFIC_ISLANDS: 'PU',
  PALAU: 'PW',
  PARAGUAY: 'PY',
  QATAR: 'QA',
  REUNION: 'RE',
  SOUTHERN_RHODESIA: 'RH',
  ROMANIA: 'RO',
  SERBIA: 'RS',
  RUSSIAN_FEDERATION: 'RU',
  RWANDA: 'RW',
  SAUDI_ARABIA: 'SA',
  SOLOMON_ISLANDS: 'SB',
  SEYCHELLES: 'SC',
  SUDAN: 'SD',
  SWEDEN: 'SE',
  SINGAPORE: 'SG',
  SAINT_HELENA: 'SH',
  SLOVENIA: 'SI',
  SVALBARD_AND_JAN_MAYEN: 'SJ',
  SLOVAKIA: 'SK',
  SIERRA_LEONE: 'SL',
  SAN_MARINO: 'SM',
  SENEGAL: 'SN',
  SOMALIA: 'SO',
  SURINAME: 'SR',
  SAO_TOME_AND_PRINCIPE: 'ST',
  USSR: 'SU',
  EL_SALVADOR: 'SV',
  SYRIAN_ARAB_REPUBLIC: 'SY',
  SWAZILAND: 'SZ',
  TURKS_AND_CAICOS_ISLANDS: 'TC',
  CHAD: 'TD',
  FRENCH_SOUTHERN_TERRITORIES: 'TF',
  TOGO: 'TG',
  THAILAND: 'TH',
  TAJIKISTAN: 'TJ',
  TOKELAU: 'TK',
  TIMOR_LESTE: 'TL',
  TURKMENISTAN: 'TM',
  TUNISIA: 'TN',
  TONGA: 'TO',
  EAST_TIMOR: 'TP',
  TURKEY: 'TR',
  TRINIDAD_AND_TOBAGO: 'TT',
  TUVALU: 'TV',
  TAIWAN: 'TW',
  TANZANIA: 'TZ',
  UKRAINE: 'UA',
  UGANDA: 'UG',
  UNITED_STATES_MINOR_OUTLYING_ISLANDS: 'UM',
  UNITED_STATES: 'US',
  URUGUAY: 'UY',
  UZBEKISTAN: 'UZ',
  HOLY_SEE: 'VA',
  SAINT_VINCENT_AND_THE_GRENADINES: 'VC',
  VIETNAM_DEMOCRATIC: 'VD',
  VENEZUELA: 'VE',
  VIRGIN_ISLANDS_BRITISH: 'VG',
  VIRGIN_ISLANDS_US: 'VI',
  VIET_NAM: 'VN',
  VANUATU: 'VU',
  WALLIS_AND_FUTUNA: 'WF',
  WAKE_ISLAND: 'WK',
  SAMOA: 'WS',
  NO_PLACE_UNKNOWN: 'XX',
  YEMEN_DEMOCRATIC: 'YD',
  YEMEN: 'YE',
  MAYOTTE: 'YT',
  YUGOSLAVIA: 'YU',
  SOUTH_AFRICA: 'ZA',
  ZAMBIA: 'ZM',
  ZAIRE: 'ZR',
  ZIMBABWE: 'ZW',
} as const;

export const EC_SITE_CODE = {
  GENERIC: '1000',
  AMAZON: '2000',
  RAKUTEN: '2010',
  YAHOO: '2020',
  QOO10: '2030',
  AU_PAY_MARKET: '2040',
  SHOPLIST: '2050',
  ZOZOTOWN: '2060',
  NETSEA: '2070',
  PONPARE: '2080',
  SHOPIFY: '3000',
  COLOR_ME: '3010',
  BASE: '3020',
  SHOP_SERVE: '3030',
  EC_FORCE: '3040',
  EBISUMART: '3050',
  B_CART: '3060',
  FUTURESHOP: '3070',
  MAKE_SHOP: '3080',
  EC_CUBE_2: '3100',
  EC_CUBE_3: '3110',
  EC_CUBE_4: '3120',
  STORES: '3500',
  CROSS_MALL: '4000',
  NEXT_ENGINE: '4010',
  GOQ_SYSTEM: '4020',
  CROSSMA: '4030',
  TEMU: '4040',
  SHOPIFY_V2: '4050',
  MAKE_SHOP_V2: '4060',
} as const;

export const apiIntegratedEC = [
  EC_SITE_CODE.SHOPIFY,
  EC_SITE_CODE.BASE,
  EC_SITE_CODE.COLOR_ME,
  EC_SITE_CODE.FUTURESHOP,
  EC_SITE_CODE.EC_FORCE,
  EC_SITE_CODE.EC_CUBE_4,
];

export const EC_SITE_CODES_WITH_API_SETTINGS: readonly string[] = [
  EC_SITE_CODE.SHOPIFY,
  EC_SITE_CODE.BASE,
  EC_SITE_CODE.COLOR_ME,
  EC_SITE_CODE.SHOPIFY_V2,
  EC_SITE_CODE.NEXT_ENGINE,
  EC_SITE_CODE.TEMU,
  EC_SITE_CODE.CROSS_MALL,
  EC_SITE_CODE.EC_FORCE,
  EC_SITE_CODE.EC_CUBE_2,
  EC_SITE_CODE.EC_CUBE_3,
  EC_SITE_CODE.EC_CUBE_4,
  EC_SITE_CODE.SHOP_SERVE,
  EC_SITE_CODE.MAKE_SHOP,
  EC_SITE_CODE.MAKE_SHOP_V2,
  EC_SITE_CODE.FUTURESHOP,
  EC_SITE_CODE.YAHOO,
  EC_SITE_CODE.RAKUTEN,
  EC_SITE_CODE.QOO10,
];

export const ecSiteCodeValues = Object.values(EC_SITE_CODE);

export type ECSiteCodeValue = (typeof ecSiteCodeValues)[number];

/**
 * Warehouse task names from API (these are API response values)
 * Mapping from whTaskName API values to enable field names
 */
export const WH_TASK_NAME_TO_ENABLE_FIELD_MAP: Record<string, string> = {
  'Mixed-load Sorting': 'enableMixedSorting',
  'Barcode Labeling': 'enableBarcodeAttachment',
  'Barcode Attachment': 'enableBarcodeAttachment',
  'Quantity Check': 'enableQuantityInspection',
  'Bubble Wrap': 'enableBubbleWrap',
  'Bubble wrap (packing with air-cushion material)': 'enableBubbleWrap',
  'Double Bubble Wrap': 'enableDoubleBubbleWrap',
  'Double Bubble Wrap (Air Cushion Packing)': 'enableDoubleBubbleWrap',
  Bagging: 'enablePutInBag',
  'Flyer Printing': 'enableFlyerPrinting',
  'Advance Payment': 'enableAdvancePayment',
  'B2B Return': 'enableBtoBReturn',
  'Special Additional': 'enableSpecialIncidentalWork',
  'Special Additional Work': 'enableSpecialIncidentalWork',
  'Expiration Date Registration': 'enableCheckExpirationDate',
  'Item Size Registration': 'enableRegisterItemSize',
} as const;

export const ENABLE_FIELD_TO_WH_TASK_LABEL: Record<string, string> = (() => {
  const rev: Record<string, string> = {};
  for (const [label, field] of Object.entries(WH_TASK_NAME_TO_ENABLE_FIELD_MAP)) {
    if (!rev[field]) rev[field] = label;
  }
  return rev;
})();

const csvFormatOptionKeys = [
  {
    value: 'auto',
    labelKey: 'common:csvFormat.options.auto',
  },
  {
    value: 'utf-8',
    labelKey: 'common:csvFormat.options.utf8',
  },
  {
    value: 'utf-16',
    labelKey: 'common:csvFormat.options.utf16',
  },
] as const;

export const getCsvFormatOptions = (t: TFunction) =>
  csvFormatOptionKeys.map((option) => ({
    value: option.value,
    label: t(option.labelKey),
  }));

export const API_INTEGRATION_SETTING_STATUS = {
  ENABLED: 'ENABLED',
  DISABLED: 'DISABLED',
  NOT_REGISTERED: 'NOT_REGISTERED',
  EXPIRED: 'EXPIRED',
  NOT_SUPPORTED: 'NOT_SUPPORTED',
} as const;
export const apiIntegrationSettingStatusValues = Object.values(API_INTEGRATION_SETTING_STATUS);
export type ApiIntegrationSettingStatus = (typeof apiIntegrationSettingStatusValues)[number];
