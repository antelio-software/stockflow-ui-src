export class InternalGetGetCompanyToDisplayFirstResponseDto {
  constructor(companyCode: string, companyName: string, allianceNo: string) {
    this.companyCode = companyCode;
    this.companyName = companyName;
    this.allianceNo = allianceNo;
  }
  companyCode: string;
  companyName: string;
  allianceNo: string;
}

export class InternalGetCompaniesResponseDto {
  constructor(companyCode: string, companyName: string, allianceNo: string | null) {
    this.companyCode = companyCode;
    this.companyName = companyName;
    this.allianceNo = allianceNo;
  }
  companyCode: string;
  companyName: string;
  allianceNo: string | null;
}

export class InternalGetSupplierToDisplayFirstResponseDto {
  constructor(companyCode: string, supplierCode: string, eMail: string, supplierId: string) {
    this.companyCode = companyCode;
    this.supplierCode = supplierCode;
    this.eMail = eMail;
    this.supplierId = supplierId;
  }
  companyCode: string;
  supplierCode: string;
  eMail: string;
  supplierId: string;
}

export class InternalGetSuppliersResponseDto {
  constructor(companyCode: string, supplierCode: string, eMail: string, supplierId: string) {
    this.companyCode = companyCode;
    this.supplierCode = supplierCode;
    this.eMail = eMail;
    this.supplierId = supplierId;
  }
  companyCode: string;
  supplierCode: string;
  eMail: string;
  supplierId: string;
}
