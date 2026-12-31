import { exportDebitVoucherToWord, exportHtmlToWordDoc } from "./wordExportEngine";

export interface DebitVoucherData {
  id?: string;
  category?: string;
  amount?: number | string;
  spentBy?: string;
  designation?: string;
  method?: string;
  date?: string;
  time?: string;
  description?: string;
}

export interface DebitVoucherInstitution {
  nameBn?: string;
  nameEn?: string;
  address?: string;
  emailWebsite?: string;
  phone?: string;
  email?: string;
  website?: string;
}

/**
 * Bulletproof Native WordML Debit Voucher Exporter.
 * Generates an error-free, native MS Word (.doc) file encoded in UTF-8 with BOM
 * and strict Office Word XML declarations. Resolves the "Office Open XML file cannot be opened" error.
 */
export const generateDebitVoucherDocx = async (
  voucher: DebitVoucherData = {},
  institution: DebitVoucherInstitution = {}
) => {
  exportDebitVoucherToWord(voucher, institution);
};

export default generateDebitVoucherDocx;
