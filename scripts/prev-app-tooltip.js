[
  {
    pageName: 'ItemMaster',
    formName: 'ItemImageFile',
    description:
      'We recommend inserting an Item image to make Item management easier to understand.\nEven if the Item Code is entered incorrectly, the Item can be correctly identified from the image.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/entry/itemimage',
  },
  {
    pageName: 'ItemMaster',
    formName: 'SalesPageURL',
    description: 'If you enter the URL of the Item image shown in your shop, the image will be reflected.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/entry/salespageurl',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemNo',
    description:
      'Enter the unique code, composed of letters and numbers, assigned to each Item.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/entry',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemName',
    description: 'Please enter the Item Name determined by your company.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'GTINCode',
    description:
      'The Logistics ID is a barcode field that can be registered in STOCKFLOW. Specifically, the following can be accepted.\n- JAN (13-digit number)\n- UPC (12-digit number)\n- FNSKU (10-character alphanumeric)\nIt is used for Item identification and management, enabling efficient operations.\nIf you register this blank, a 13-digit Logistics ID is automatically assigned and registered.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/article-jancode',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemTypeCode',
    description:
      'Please enter the classification when registering an Item.\nSales Item → Item  Bundled Flyer → Flyer  Packing Material → Small or Large\nThis is reflected in the Billed Amount, so please make sure it is correct.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/itemtype',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemGroupCode',
    description: 'Please select the closest category among the Items you handle.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ShippingTagContentsName',
    description:
      'This will be printed on the Shipping Label when sending to the end user, so please make sure it is correct.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/shipping-tag-contents-name',
  },
  {
    pageName: 'ItemMaster',
    formName: 'UnitRetailPrice',
    description: 'Please enter the Sales Price.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'UnitCostPrice',
    description:
      'This is the amount we submit to the warehouse insurance company. It is the insured amount applied when compensating for Items in case of fire or disaster.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/deliverydamage',
  },
  {
    pageName: 'ItemMaster',
    formName: 'DefaultTransporterCode',
    description: 'Please select your preferred Delivery Method.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'SizeW',
    description:
      'No advance registration is needed. It is entered here after measurement when the Item arrives at the logistics warehouse.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'SizeD',
    description:
      'No advance registration is needed. It is entered here after measurement when the Item arrives at the logistics warehouse.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'SizeH',
    description:
      'No advance registration is needed. It is entered here after measurement when the Item arrives at the logistics warehouse.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'Weight',
    description:
      'No advance registration is needed, but please enter it if you need it for your own records.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemMemo',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'QtyLot',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'QtyAutoOrder',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'IdManageFlag',
    description:
      'Check this if you want to manage the Lot No. of receiving and shipping.\n*If you check this for an Item that is not lot-managed, it cannot be shipped.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/lot',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ForeignItemFlag',
    description: 'Be sure to check the checkbox if there is a possibility of international shipping.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'HSCode',
    description:
      'The HS code (Harmonized System code) is a commodity classification system used worldwide.\nIt is a code that uniquely identifies goods in international trade.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/hscode',
  },
  {
    pageName: 'ItemMaster',
    formName: 'OriginCountryCode',
    description: 'Please enter in alphabet letters.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ProductHSDescription1',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ProductHSDescription2',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'SetItemFlag',
    description:
      'When bundling 2 or more Items as a set, be sure to check the checkbox.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/setitem',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemNoDataList_1',
    description: 'Please select an Item Code registered in the Item master in advance.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'ItemNameDataList_1',
    description: 'Please select an Item Name registered in the Item master in advance.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemMaster',
    formName: 'QtyInSet_1',
    description: 'Please enter in narrow digits.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'ArrivalTransInvNo',
    description: 'Enter the Shipping Label number of the arriving shipment. It can be changed or added later.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'DateDelivPromise',
    description:
      'Enter the Expected Arrival Date. If the shipment has not arrived 3 days after the Expected Arrival Date, the arrival registration is deleted, so update the date if the arrival is delayed.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itempo/inbound/entry',
  },
  {
    pageName: 'ItemPO',
    formName: 'ArrivalTransporterTypeCode',
    description:
      'For normal delivery, this is the (truck route freight) field.\nFor charter shipments and container arrivals, enter according to the field.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'ItemNo_1',
    description:
      'Enter which Item in Item Management → Item Master List will arrive.\nPlease enter the Item Code as an exact match.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'ItemName_1',
    description:
      'Enter which Item in Item Management → Item Master List will arrive.\nPlease enter the Item Name as an exact match.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'QtyPO_1',
    description: 'Enter the exact count (pcs) of a single Item (type).',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'DateExpiration_1',
    description:
      'Enter the Expiration Date if the Item has one.\n*Do not enter it for Items without an expiry. (apparel, etc.)',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itempo/inbound/entry',
  },
  {
    pageName: 'ItemPO',
    formName: 'DateShippingDeadline_1',
    description:
      'Entering a Ship-by Date makes it possible to prevent expired inventory from being shipped.\n*Do not enter it for Items without an expiry. (apparel, etc.)',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itempo/inbound/entry',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask1_1',
    description:
      'When mixing multiple types of Items in one box, bundle each type in a separate bag and attach an outer label showing the Item Code (or JAN Code) and Quantity to each bag. This removes the need for a mixed-load check.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask2_1',
    description:
      'Check this if any Item does not have a JAN Code.\n*Flyers do not need a JAN Code.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask3_1',
    description: 'Be sure to check this if the Item needs to be counted.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask4_1',
    description:
      'Be sure to check this if the arriving Item requires bubble wrap.\nIf unchecked, it is stored without Additional Work.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask5_1',
    description:
      'Be sure to check this if the arriving Item requires double bubble wrap.\nIf unchecked, it is stored without Additional Work.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask7_1',
    description:
      'Be sure to check this if printing of a bundled Flyer is required.\nPlease contact your sales representative for the print data.\n*Flyers are printed in black and white.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask8_1',
    description: 'Be sure to check this if individual bagging of Items is required.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask10_1',
    description:
      'Be sure to check this if an advance payment of customs duties occurs.\n*If unchecked, the shipment may be returned, so please be careful.\nPlease contact us separately via the Customer Portal about the advance payment amount of customs duties.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/arrival_processing',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask11_1',
    description: 'Be sure to check this for returns from external warehouses (FBA, Rakuten) or wholesalers.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask12_1',
    description:
      'Be sure to check this if special work (set assembly, attaching original stickers, etc.) is required on arrival.\n*Please contact us separately via the Customer Portal for details of the work.',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask13_1',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask14_1',
    description:
      'Be sure to check this for container arrivals.\nBecause receiving preparation is required, please contact us separately via the Customer Portal about the Arrival Date and time.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/option-fee',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask15_1',
    description:
      'Be sure to check this for container arrivals.\nBecause receiving preparation is required, please contact us separately via the Customer Portal about the Arrival Date and time.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/option-fee',
  },
  {
    pageName: 'ItemPO',
    formName: 'WHTask16_1',
    description:
      'Be sure to check this for container arrivals.\nBecause receiving preparation is required, please contact us separately via the Customer Portal about the Arrival Date and time.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/option-fee',
  },
  {
    pageName: 'ItemPO',
    formName: 'ItemPOMemo',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'CustShopCode',
    description: 'Select a Shop.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderNo',
    description: 'Enter a unique code composed of letters and numbers.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'IsOverSear',
    description: 'Be sure to check the checkbox for international shipping.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry/oversea',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingCountry',
    description: 'Select the Recipient country code.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry/oversea',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingName',
    description: 'Enter the Recipient Name.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingNamePhonetic',
    description: 'Enter the Recipient Name (phonetic).',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingZipCode',
    description:
      'Entering the Recipient Postal Code automatically fills in up to the city.\nFor countries without a postal code (e.g. Hong Kong), enter an arbitrary number (such as 000...).',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingPrefName',
    description: 'Enter the Recipient state name, etc.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry/oversea',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingPrefName',
    description: 'Enter the Recipient Prefecture.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingAddress1',
    description:
      'For domestic addresses in Japan, enter the address from the Prefecture onward. *Entering in the alphabet will cause an error when the carrier issues the Shipping Label.\nFor international shipping, enter the address with the city name.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingAddress2',
    description:
      'Enter the address from Recipient Address 1 onward. (building name, room number, etc.)\nFor international shipping, enter the address from the city name onward.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingPhone',
    description: 'Enter the Recipient Phone Number.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingFax',
    description: 'Enter the Recipient Fax Number.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingCompanyName',
    description: 'Enter the Recipient Company Name.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderCountry',
    description: 'Select the Buyer country code.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry/oversea',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderName',
    description: 'Enter the Buyer Name.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderNamePhonetic',
    description: 'Enter the Buyer Name (phonetic).',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderZipCode',
    description:
      'Entering the Buyer Postal Code automatically fills in up to the city.\nFor countries without a postal code (e.g. Hong Kong), enter an arbitrary number (such as 000...).',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderPrefName',
    description: 'Enter the Buyer state name, etc.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry/oversea',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderPrefName',
    description: 'Enter the Buyer Prefecture.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderAddress1',
    description:
      'For domestic addresses in Japan, enter the address from the Prefecture onward. *Entering in the alphabet will cause an error when the carrier issues the Shipping Label.\nFor international shipping, enter the address with the city name.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderAddress2',
    description:
      'Enter the address from Buyer Address 1 onward. (building name, room number, etc.)\nFor international shipping, enter the address from the city name onward.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderPhone',
    description: 'Enter the Buyer Phone Number.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderFax',
    description: 'Enter the Buyer Fax Number.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderCompanyName',
    description: 'Enter the Buyer Company Name.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderEMail',
    description: 'Enter the Buyer Email Address.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'ECItemNo_1',
    description: 'Enter an Item Code registered in the Item master.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'ItemName_1',
    description: 'Enter an Item Name registered in the Item master.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/itemmaster/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'UnitPrice_1',
    description: 'Enter the Unit Price of the Item.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'QtyOrder_1',
    description: 'Enter the Quantity to ship to the Buyer.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'LineMemo_1',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'TransporterCode',
    description: 'Select the Delivery Method to the Buyer.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'TemperatureLevel',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'DateDesiredDelivery',
    description: 'Select the Requested Delivery Date for the Item shipped to the Buyer.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'DeliveryTimeCode',
    description: 'Select the Requested Delivery Time for the Item shipped to the Buyer.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'AmtPointUsing',
    description: '',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'AmtCodCharge',
    description: 'Enter the COD Fee.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'AmtShippingCharge',
    description: 'Enter the Shipping Fee.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'AmtDiscount',
    description: 'Enter the discount amount.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'PaymentMethodCode',
    description: 'Select a Payment Method.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrder',
    formName: 'PickingDescription',
    description:
      'Enter this if you want to enclose documents such as a dedicated Delivery Slip.\nAfter registration, please contact Customer Support separately.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/qa-juchuu',
  },
  {
    pageName: 'ECOrder',
    formName: 'ShippingTagDescription',
    description:
      'Enter what you want written in the Shipping Label remarks field for delivery. (contact regarding receipt of the Item, instructions to the carrier, etc.)',
    helpPageUrl: 'https://knowledge.stockflow.example/help/qa-juchuu-2',
  },
  {
    pageName: 'ECOrder',
    formName: 'ReceiptFlag',
    description:
      'Be sure to check the checkbox if you want receipts created automatically.\nWhen checked, the items to be registered can be edited.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/receipt/entry',
  },
  {
    pageName: 'ECOrder',
    formName: 'OrderOptionNo',
    description:
      'Shown as an option only when special packing (gift wrapping, etc.) is configured.\nFor setup, please contact Customer Support separately.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/special-packing',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'CustShopCode',
    description: 'Select a Shop.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ECCustomerCode',
    description: 'Select a Recipient ID registered in the Recipient master in advance.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/eccustomermaster/entry',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ECCustomerName',
    description: 'Select a Recipient name registered in the Recipient master in advance.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingName',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingNamePhonetic',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingZipCode',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingPrefName',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingAddress1',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingAddress2',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingPhone',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ShippingEMail',
    description: 'Information linked to the Recipient ID is entered automatically.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ECItemNo_1',
    description: 'Enter an Item Code registered in the Item master.',
    helpPageUrl: 'https://knowledge.stockflow.example/help/ecorder/delivery/entry',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'ItemName_1',
    description: 'Enter an Item Name registered in the Item master.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'UnitPrice_1',
    description: 'Enter the Unit Price of the Item.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'QtyOrder_1',
    description: 'Enter the Quantity to ship to the Recipient.',
    helpPageUrl: '',
  },
  {
    pageName: 'ECOrderDelivery',
    formName: 'TransporterCode',
    description: 'Select the Delivery Method to the Recipient.',
    helpPageUrl: '',
  },
];
