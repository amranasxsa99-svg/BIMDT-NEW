export interface InstituteConfig {
  name: string;
  nameEn: string;
  shortName: string;
  tagline: string;
  address: {
    villageArea: string;
    thana: string;
    district: string;
    division: string;
    fullAddress: string;
    fullAddressEn: string;
  };
  contacts: {
    primaryPhone: string;
    secondaryPhone: string;
    phones: string[];
    email: string;
    website: string;
    helpline: string;
  };
  meta: {
    established: string;
    eiin: string;
    instituteCode: string;
    affiliation: string;
  };
}

export const INSTITUTE_CONFIG: InstituteConfig = {
  name: 'ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি',
  nameEn: 'Bhairab Institute of Medical & Dental Technology',
  shortName: 'BIMDT',
  tagline: 'স্বাস্থ্য শিক্ষায় আধুনিক ও মানসম্মত মেডিকেল-ডেন্টাল ক্যারিয়ার একাডেমি',
  address: {
    villageArea: 'লক্ষীপুর',
    thana: 'ভৈরব',
    district: 'কিশোরগঞ্জ',
    division: 'ঢাকা',
    fullAddress: 'লক্ষীপুর, ভৈরব, কিশোরগঞ্জ',
    fullAddressEn: 'Lakshipur, Bhairab, Kishoreganj, Bangladesh',
  },
  contacts: {
    primaryPhone: '01333-365590',
    secondaryPhone: '01711-147295',
    phones: ['01333-365590', '01711-147295'],
    email: 'info.bimdt@gmail.com',
    website: 'www.bimdt.edu.bd',
    helpline: '০১৩৩৩-৩৬৫৫৯০',
  },
  meta: {
    established: '২০১৪',
    eiin: '১৩৯৪৫২',
    instituteCode: 'BIMDT-7821',
    affiliation: 'বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ ও কারিগরি শিক্ষা বোর্ড অনুমোদিত',
  },
};
