import React from "react";
import CompleteAdmissionSystem, {
  BD_LOCATIONS,
  DEFAULT_COURSES,
  AddressInfo,
  EducationRow,
  AdmissionStudentData
} from "./CompleteAdmissionSystem";

export { BD_LOCATIONS, DEFAULT_COURSES };
export type { AddressInfo, EducationRow, AdmissionStudentData };
export { AdmissionPortalModule, AdmissionPortalSystem } from "./AdmissionPortalModule";

export interface CustomRowItem {
  id: number;
  leftLabel: string;
  leftValue: string;
  rightLabel: string;
  rightValue: string;
}

export interface StudentAdmissionRecord {
  id: number;
  studentId: string;
  admissionDate: string;
  batchNo: string;
  sessionYear: string;
  courseName: string;
  semester: string;
  studentNameBn: string;
  studentNameEn: string;
  fatherNameBn: string;
  fatherNameEn: string;
  motherNameBn: string;
  motherNameEn: string;
  customRows?: CustomRowItem[];
  dob?: string;
  studentNid?: string;
  fatherNid?: string;
  studentPhone?: string;
  guardianPhone?: string;
  nationality?: string;
  religion?: string;
  photoPreview?: string | null;
}

export default function StudentAdmissionForm() {
  return <CompleteAdmissionSystem />;
}
