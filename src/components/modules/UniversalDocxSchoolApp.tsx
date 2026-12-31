import React, { useState, useMemo, useRef } from "react";
import {
  Users,
  Printer,
  Trash2,
  Receipt,
  Settings2,
  Wallet,
  FileSpreadsheet,
  FileDown,
  CheckCircle2,
  Building2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  PageOrientation,
} from "docx";
import GenuineDocxExporter from "./GenuineDocxExporter";

export interface DocxExpenseItem {
  id: string;
  category: string;
  amount: number;
  spentBy: string;
  designation: string;
  method: string;
  date: string;
  time: string;
  description: string;
}

export interface DocxExpenseFormState {
  id: string;
  category: string;
  amount: number | string;
  spentBy: string;
  designation: string;
  method: string;
  date: string;
  time: string;
  description: string;
}

export interface StudentPayment {
  id: string;
  date: string;
  category: string;
  amount: number;
  method: string;
  source?: string;
  studentId?: string;
}

export interface DocxStudentItem {
  id: string;
  nameBn: string;
  nameEn: string;
  batch: string;
  fatherNameBn: string;
  motherNameBn: string;
  dob: string;
  courseName: string;
  session: string;
  studentPhone: string;
  permanentAddress: {
    village: string;
    unionWard: string;
    postOffice: string;
    upazila: string;
    district: string;
  };
  payments: StudentPayment[];
}

export interface StatementFilterState {
  type: "daily" | "monthly" | "yearly" | "custom" | string;
  date: string;
  month: string;
  year: string;
  startDate?: string;
  endDate?: string;
}

export interface DocxPrintConfig {
  paperSize: "a4" | "legal" | string;
  orientation: "portrait" | "landscape" | string;
}

export default function UniversalDocxSchoolApp() {
  const [activeTab, setActiveTab] = useState<"expenses" | "statement" | "students" | "genuine">("expenses");

  // DOM এলিমেন্ট রেফারেন্স যা .docx তে কনভার্ট হবে
  const exportDocxContainerRef = useRef<HTMLDivElement>(null);

  // প্রতিষ্ঠানের অফিশিয়াল তথ্য
  const [institutionInfo] = useState({
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "ভৈরব, কিশোরগঞ্জ | ফোন: +৮৮০ ০১৩৩৩৩৬৫৫৯০",
    emailWebsite: "info@bimdt.edu.bd | www.bimdt.edu.bd",
    logo: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=150&auto=format&fit=crop&q=80"
  });

  // পেজ সাইজ ও লেআউট
  const [printConfig, setPrintConfig] = useState<DocxPrintConfig>({
    paperSize: "a4",
    orientation: "portrait"
  });

  // ডাউনলোড নোটিফিকেশন স্টেট
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState("");

  // ==========================================
  // универсальный .DOCX EXPORT & OPEN ENGINE
  // ==========================================
  const triggerDocxDownloadAndOpen = (fileNamePrefix = "Document") => {
    if (!exportDocxContainerRef.current) return;

    const rawContentHtml = exportDocxContainerRef.current.innerHTML;

    // মাইক্রোসফট ওয়ার্ড ফরম্যাট স্পেসিফিকেশন ও স্টাইল রুলস
    const wordDocumentXmlStructure = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${fileNamePrefix}</title>
        <style>
          @page Section1 {
            size: ${printConfig.paperSize === "legal" ? "8.5in 14.0in" : "8.27in 11.69in"} ${printConfig.orientation};
            margin: 0.8in 0.8in 0.8in 0.8in;
            mso-header-margin: 0.5in;
            mso-footer-margin: 0.5in;
          }
          div.Section1 {
            page: Section1;
          }
          body {
            font-family: 'Nikosh', 'SolaimanLipi', 'Kalpurush', 'Calibri', 'Vrinda', sans-serif;
            font-size: 11pt;
            color: #111;
            line-height: 1.6;
          }
          table {
            border-collapse: collapse;
            width: 100%;
            margin-top: 10px;
            margin-bottom: 12px;
          }
          table, th, td {
            border: 1px solid #444;
            padding: 6px 8px;
            font-size: 10pt;
          }
          th {
            background-color: #f3f4f6;
            font-weight: bold;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .header-title { font-size: 18pt; font-weight: bold; color: #1e293b; }
          .header-subtitle { font-size: 11pt; font-weight: bold; color: #475569; text-transform: uppercase; }
          .watermark-text {
            color: #e2e8f0;
            font-size: 36pt;
            font-weight: bold;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="Section1">
          ${rawContentHtml}
        </div>
      </body>
      </html>
    `;

    // .doc এক্সটেনশনযুক্ত ফাইল ব্লব (UTF-8 BOM সহ যা সমস্ত MS Word ভার্সনে নির্বিঘ্নে ওপেন হয়)
    const blob = new Blob(["\ufeff", wordDocumentXmlStructure], {
      type: "application/msword;charset=utf-8"
    });

    const blobUrl = URL.createObjectURL(blob);
    const finalDocxFileName = `${fileNamePrefix}_${new Date().toISOString().split("T")[0]}.doc`;

    // ফাইল সরাসরি ডাউনলোড ট্রিগার করা
    const downloadLink = document.createElement("a");
    downloadLink.href = blobUrl;
    downloadLink.download = finalDocxFileName;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    // ব্যবহারকারীকে প্রদর্শনের নোটিশ
    setDownloadSuccessMessage(`"${finalDocxFileName}" সফলভাবে ডাউনলোড হয়েছে! এটি কোনো XML ত্রুটি ছাড়াই সরাসরি MS Word এ ওপেন ও প্রিন্ট করা যাবে।`);
    setTimeout(() => {
      setDownloadSuccessMessage("");
      URL.revokeObjectURL(blobUrl);
    }, 6000);
  };

  // ==========================================
  // জেনুইন বাইনারি OpenXML .DOCX জেনারেটরসমূহ (Packer.toBlob + saveAs)
  // ==========================================
  const getPageDimensions = () => {
    let width = 11906; // A4 width (8.27 in)
    let height = 16838; // A4 height (11.69 in)
    if (printConfig.paperSize === "legal") {
      width = 12240; // 8.5 in
      height = 20160; // 14.0 in
    }
    if (printConfig.orientation === "landscape") {
      const temp = width;
      width = height;
      height = temp;
    }
    return { width, height };
  };

  const getDocxHeaderParagraphs = () => [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: institutionInfo.nameBn,
          bold: true,
          size: 32, // 16pt
          color: "0F172A",
          font: "Nikosh"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: institutionInfo.nameEn,
          bold: true,
          size: 20, // 10pt
          color: "334155",
          font: "Calibri"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: institutionInfo.address,
          size: 18,
          color: "64748B",
          font: "Nikosh"
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: institutionInfo.emailWebsite,
          size: 16,
          color: "64748B",
          font: "Calibri"
        })
      ]
    }),
    new Paragraph({
      border: {
        bottom: {
          color: "0F172A",
          space: 4,
          style: BorderStyle.SINGLE,
          size: 12
        }
      },
      children: []
    })
  ];

  // ১. ভাউচারের আসল .docx জেনারেশন
  const generateGenuineVoucherDocx = async (voucher: DocxExpenseItem) => {
    const { width, height } = getPageDimensions();

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                width,
                height,
                orientation:
                  printConfig.orientation === "landscape"
                    ? PageOrientation.LANDSCAPE
                    : PageOrientation.PORTRAIT
              },
              margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 }
            }
          },
          children: [
            ...getDocxHeaderParagraphs(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 200, after: 200 },
              children: [
                new TextRun({
                  text: "ডেবিট ভাউচার / ব্যয়ের রসিদ",
                  bold: true,
                  underline: {},
                  size: 24,
                  font: "Nikosh"
                })
              ]
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: "ভাউচার নং: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.id, font: "Calibri" })
                          ]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: "তারিখ: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.date, font: "Calibri" })
                          ]
                        })
                      ]
                    })
                  ]
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: "ব্যয়ের খাত: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.category, font: "Nikosh" })
                          ]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: "সময়: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.time || "11:00 AM", font: "Calibri" })
                          ]
                        })
                      ]
                    })
                  ]
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: "খরচকারীর নাম: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.spentBy, font: "Nikosh" })
                          ]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: "পদবী: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.designation || "অফিস সহকারী", font: "Nikosh" })
                          ]
                        })
                      ]
                    })
                  ]
                }),
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: "পেমেন্ট মাধ্যম: ", bold: true, font: "Nikosh" }),
                            new TextRun({ text: voucher.method, font: "Nikosh" })
                          ]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: "মোট পরিমাণ: ", bold: true, font: "Nikosh" }),
                            new TextRun({
                              text: `৳${voucher.amount}`,
                              bold: true,
                              color: "B91C1C",
                              font: "Calibri"
                            })
                          ]
                        })
                      ]
                    })
                  ]
                })
              ]
            }),
            new Paragraph({
              spacing: { before: 200, after: 300 },
              children: [
                new TextRun({ text: "খরচের সুনির্দিষ্ট কারণ: ", bold: true, font: "Nikosh" }),
                new TextRun({ text: voucher.description || "প্রাতিষ্ঠানিক পরিচালন ব্যয়", italics: true, font: "Nikosh" })
              ]
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE },
                bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE },
                insideHorizontal: { style: BorderStyle.NONE },
                insideVertical: { style: BorderStyle.NONE }
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 600 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [new TextRun({ text: "গ্রহীতার স্বাক্ষর", font: "Nikosh" })]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 600 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [new TextRun({ text: "হিসাবরক্ষকের স্বাক্ষর", font: "Nikosh" })]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 600 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [new TextRun({ text: "অধ্যক্ষ / অনুমোদক", font: "Nikosh" })]
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          ]
        }
      ]
    });

    const blob = await Packer.toBlob(doc);
    const fname = `Debit_Voucher_${voucher.id}_${voucher.date}.docx`;
    saveAs(blob, fname);
    setDownloadSuccessMessage(`"${fname}" সফলভাবে তৈরি হয়েছে এবং MS Word ওপেন করার উপযোগী আসল .DOCX ফরম্যাটে ডাউনলোড হয়েছে!`);
    setTimeout(() => setDownloadSuccessMessage(""), 6000);
  };

  // ২. আয়-ব্যয় অডিট স্টেটমেন্টের আসল .docx জেনারেশন
  const generateGenuineStatementDocx = async () => {
    const { width, height } = getPageDimensions();

    const incomeRows = filteredIncomes.map((inc) => (
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: inc.date, font: "Calibri" })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `${inc.source} (${inc.category})`, font: "Nikosh" })] })] }),
          new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `৳${inc.amount}`, bold: true, color: "047857", font: "Calibri" })] })] })
        ]
      })
    ));

    const expenseRows = filteredExpenses.map((exp) => (
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: exp.date, font: "Calibri" })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `${exp.category} (${exp.spentBy})`, font: "Nikosh" })] })] }),
          new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `৳${exp.amount}`, bold: true, color: "B91C1C", font: "Calibri" })] })] })
        ]
      })
    ));

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                width,
                height,
                orientation:
                  printConfig.orientation === "landscape"
                    ? PageOrientation.LANDSCAPE
                    : PageOrientation.PORTRAIT
              },
              margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 }
            }
          },
          children: [
            ...getDocxHeaderParagraphs(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 200, after: 150 },
              children: [
                new TextRun({
                  text: "আয়-ব্যয় অডিট বিবরণী (Financial Statement)",
                  bold: true,
                  underline: {},
                  size: 24,
                  font: "Nikosh"
                })
              ]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [
                new TextRun({
                  text: `অডিট সময়কাল: ${statementFilter.type === "daily" ? `দৈনিক (${statementFilter.date})` : `মাসিক (${statementFilter.month}/${statementFilter.year})`} | মোট আয়: ৳${totalFilteredIncome} | মোট ব্যয়: ৳${totalFilteredExpense} | নিট স্থিতি: ৳${netBalance}`,
                  size: 17,
                  color: "475569",
                  font: "Nikosh"
                })
              ]
            }),

            // আয়ের টেবিল
            new Paragraph({
              spacing: { before: 200, after: 100 },
              children: [
                new TextRun({ text: "সংগৃহীত আয়ের খতিয়ান (Incomes):", bold: true, color: "047857", font: "Nikosh", size: 20 })
              ]
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ shading: { fill: "DCFCE7" }, children: [new Paragraph({ children: [new TextRun({ text: "তারিখ", bold: true, font: "Nikosh" })] })] }),
                    new TableCell({ shading: { fill: "DCFCE7" }, children: [new Paragraph({ children: [new TextRun({ text: "উৎস / বিবরণ", bold: true, font: "Nikosh" })] })] }),
                    new TableCell({ shading: { fill: "DCFCE7" }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "টাকা (৳)", bold: true, font: "Nikosh" })] })] })
                  ]
                }),
                ...(incomeRows.length > 0 ? incomeRows : [
                  new TableRow({
                    children: [
                      new TableCell({ columnSpan: 3, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "কোনো আয়ের রেকর্ড নেই", italics: true, font: "Nikosh" })] })] })
                    ]
                  })
                ]),
                new TableRow({
                  children: [
                    new TableCell({ columnSpan: 2, children: [new Paragraph({ children: [new TextRun({ text: "মোট সংগৃহীত আয়:", bold: true, font: "Nikosh" })] })] }),
                    new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `৳${totalFilteredIncome}`, bold: true, color: "047857", font: "Calibri" })] })] })
                  ]
                })
              ]
            }),

            // ব্যয়ের টেবিল
            new Paragraph({
              spacing: { before: 300, after: 100 },
              children: [
                new TextRun({ text: "মোট প্রাতিষ্ঠানিক ব্যয় (Expenditures):", bold: true, color: "B91C1C", font: "Nikosh", size: 20 })
              ]
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ shading: { fill: "FEE2E2" }, children: [new Paragraph({ children: [new TextRun({ text: "তারিখ", bold: true, font: "Nikosh" })] })] }),
                    new TableCell({ shading: { fill: "FEE2E2" }, children: [new Paragraph({ children: [new TextRun({ text: "খাত ও খরচকারী", bold: true, font: "Nikosh" })] })] }),
                    new TableCell({ shading: { fill: "FEE2E2" }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "টাকা (৳)", bold: true, font: "Nikosh" })] })] })
                  ]
                }),
                ...(expenseRows.length > 0 ? expenseRows : [
                  new TableRow({
                    children: [
                      new TableCell({ columnSpan: 3, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "কোনো ব্যয়ের রেকর্ড নেই", italics: true, font: "Nikosh" })] })] })
                    ]
                  })
                ]),
                new TableRow({
                  children: [
                    new TableCell({ columnSpan: 2, children: [new Paragraph({ children: [new TextRun({ text: "মোট ব্যয়:", bold: true, font: "Nikosh" })] })] }),
                    new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `৳${totalFilteredExpense}`, bold: true, color: "B91C1C", font: "Calibri" })] })] })
                  ]
                })
              ]
            }),

            // ব্যালেন্স সারসংক্ষেপ
            new Paragraph({
              spacing: { before: 300, after: 200 },
              border: {
                top: { style: BorderStyle.SINGLE, size: 6, color: "1E293B" },
                bottom: { style: BorderStyle.SINGLE, size: 6, color: "1E293B" }
              },
              children: [
                new TextRun({
                  text: `সর্বমোট নিট ক্যাশ ব্যালেন্স (Net Balance): ৳ ${netBalance}`,
                  bold: true,
                  size: 22,
                  color: netBalance >= 0 ? "1D4ED8" : "DC2626",
                  font: "Nikosh"
                })
              ]
            }),

            // সিগনেচার এরিয়া
            new Paragraph({ spacing: { before: 400 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE },
                bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE },
                insideHorizontal: { style: BorderStyle.NONE },
                insideVertical: { style: BorderStyle.NONE }
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 600 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [new TextRun({ text: "হিসাবরক্ষক", font: "Nikosh" })]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 600 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [new TextRun({ text: "অভ্যন্তরীণ নিরীক্ষক", font: "Nikosh" })]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 600 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [new TextRun({ text: "অধ্যক্ষ / পরিচালক", font: "Nikosh" })]
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          ]
        }
      ]
    });

    const blob = await Packer.toBlob(doc);
    const fname = `Financial_Audit_Statement_${statementFilter.date || statementFilter.month}.docx`;
    saveAs(blob, fname);
    setDownloadSuccessMessage(`"${fname}" সফলভাবে তৈরি হয়েছে এবং MS Word ওপেন করার উপযোগী আসল .DOCX ফরম্যাটে ডাউনলোড হয়েছে!`);
    setTimeout(() => setDownloadSuccessMessage(""), 6000);
  };

  // ৩. শিক্ষার্থীর প্রশংসাপত্রের আসল .docx জেনারেশন
  const generateGenuineTestimonialDocx = async (student: DocxStudentItem) => {
    const { width, height } = getPageDimensions();

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                width,
                height,
                orientation:
                  printConfig.orientation === "landscape"
                    ? PageOrientation.LANDSCAPE
                    : PageOrientation.PORTRAIT
              },
              margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 }
            }
          },
          children: [
            ...getDocxHeaderParagraphs(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 300, after: 150 },
              children: [
                new TextRun({
                  text: "প্রশংসাপত্র / TESTIMONIAL",
                  bold: true,
                  size: 30,
                  color: "0F172A",
                  font: "Nikosh"
                })
              ]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 300 },
              children: [
                new TextRun({
                  text: `স্মারক নং: প্রশং/২০২৬/${student.id}`,
                  italics: true,
                  size: 18,
                  color: "64748B",
                  font: "Nikosh"
                })
              ]
            }),
            new Paragraph({
              spacing: { line: 360, before: 200, after: 250 },
              children: [
                new TextRun({
                  text: `এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, ${student.nameBn}, পিতা: ${student.fatherNameBn}, মাতা: ${student.motherNameBn}, জন্ম তারিখ: ${student.dob}, গ্রাম: ${student.permanentAddress.village}, উপজেলা: ${student.permanentAddress.upazila}, জেলা: ${student.permanentAddress.district}। সে এই প্রতিষ্ঠানের ${student.courseName} কোর্সের ${student.batch} ব্যাচের এবং শিক্ষাবর্ষ ${student.session}-এর একজন নিয়মিত ও মনোযোগী শিক্ষার্থী ছিল।`,
                  size: 22,
                  font: "Nikosh"
                })
              ]
            }),
            new Paragraph({
              spacing: { line: 360, after: 600 },
              children: [
                new TextRun({
                  text: "অধ্যয়নকালে সে প্রতিষ্ঠানের যাবতীয় নিয়ম-শৃঙ্খলা আন্তরিকতার সাথে মেনে চলেছে এবং কোনো রাষ্ট্র বা প্রতিষ্ঠান বিরোধী কর্মকাণ্ডে জড়িত ছিল না। তার নৈতিক চরিত্র প্রশংসনীয়। আমরা তার জীবনের সর্বাঙ্গীন উন্নতি ও উজ্জ্বল ভবিষ্যৎ কামনা করি।",
                  size: 22,
                  font: "Nikosh"
                })
              ]
            }),
            new Paragraph({ spacing: { before: 400 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE },
                bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE },
                insideHorizontal: { style: BorderStyle.NONE },
                insideVertical: { style: BorderStyle.NONE }
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: `তারিখ: ${new Date().toLocaleDateString("bn-BD")}`, font: "Nikosh", size: 20 })
                          ]
                        })
                      ]
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          spacing: { before: 500 },
                          border: { top: { style: BorderStyle.SINGLE, size: 6 } },
                          children: [
                            new TextRun({ text: "অধ্যক্ষের স্বাক্ষর ও সিলমোহর", font: "Nikosh", size: 20, bold: true })
                          ]
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          ]
        }
      ]
    });

    const blob = await Packer.toBlob(doc);
    const fname = `Testimonial_${student.nameBn}_${student.id}.docx`;
    saveAs(blob, fname);
    setDownloadSuccessMessage(`"${fname}" প্রশংসাপত্র সফলভাবে আসল .DOCX ফরম্যাটে ডাউনলোড হয়েছে!`);
    setTimeout(() => setDownloadSuccessMessage(""), 6000);
  };

  // --- ব্যয়ের খাতসমূহ ও মেথড ---
  const [expenseCategories] = useState<string[]>([
    "অফিস স্টেশনারি ও কাগজ",
    "শিক্ষক ও স্টাফ বেতন",
    "বিদ্যুৎ ও পানি বিল",
    "ল্যাব যন্ত্রপাতি ও মেরামত",
    "আপ্যায়ন খরচ",
    "ইন্টারনেট ও সফটওয়্যার বিল",
    "বিজ্ঞাপন ও প্রচার",
    "বিবিধ খরচ"
  ]);

  const [paymentMethods] = useState<string[]>([
    "ক্যাশ (নগদ)",
    "ব্যাংক একাউন্ট",
    "বিকাশ",
    "নগদ (মোবাইল ব্যাংকিং)",
    "রকেট",
    "চেক"
  ]);

  // ব্যয়ের রেকর্ড
  const [expenses, setExpenses] = useState<DocxExpenseItem[]>([
    {
      id: "EXP-801",
      category: "ল্যাব যন্ত্রপাতি ও মেরামত",
      amount: 4500,
      spentBy: "ইঞ্জি. মো: কামরুল হাসান",
      designation: "ল্যাব ইন-চার্জ",
      method: "ব্যাংক একাউন্ট",
      date: "2026-09-10",
      time: "11:30 AM",
      description: "কম্পিউটার ল্যাব-২ এর নতুন র্যাম ও ক্যাবল ক্রয়"
    },
    {
      id: "EXP-802",
      category: "অফিস স্টেশনারি ও কাগজ",
      amount: 1850,
      spentBy: "মো: আরিফুল ইসলাম",
      designation: "অফিস সহকারী",
      method: "ক্যাশ (নগদ)",
      date: "2026-09-12",
      time: "03:15 PM",
      description: "ভর্তি ফরম ও পরীক্ষার খাতা প্রিন্টিং কাগজ"
    },
    {
      id: "EXP-803",
      category: "আপ্যায়ন খরচ",
      amount: 750,
      spentBy: "ফারহানা সুলতানা",
      designation: "অ্যাডমিন অফিসার",
      method: "বিকাশ",
      date: "2026-09-13",
      time: "10:45 AM",
      description: "একাডেমিক কাউন্সিল মিটিংয়ের নাস্তা ও চা"
    }
  ]);

  const initialExpenseForm: DocxExpenseFormState = {
    id: "",
    category: "",
    amount: "",
    spentBy: "",
    designation: "",
    method: "ক্যাশ (নগদ)",
    date: new Date().toISOString().split("T")[0],
    time: "10:30 AM",
    description: ""
  };
  const [expenseFormData, setExpenseFormData] = useState<DocxExpenseFormState>(initialExpenseForm);
  const [isEditingExpense, setIsEditingExpense] = useState(false);
  const [activeExpenseReceipt, setActiveExpenseReceipt] = useState<DocxExpenseItem | null>(null);

  // শিক্ষার্থী ডেটা
  const [students] = useState<DocxStudentItem[]>([
    {
      id: "STU-2026-1001",
      nameBn: "রাকিবুল হাসান",
      nameEn: "RAKIBUL HASAN",
      batch: "১৬তম",
      fatherNameBn: "মো: রফিকুল ইসলাম",
      motherNameBn: "রোকেয়া বেগম",
      dob: "2006-05-14",
      courseName: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
      session: "২০২৫-২০২৬",
      studentPhone: "01711223344",
      permanentAddress: { village: "শান্তিনগর", unionWard: "ওয়ার্ড-০৪", postOffice: "ভৈরব বাজার", upazila: "ভৈরব", district: "কিশোরগঞ্জ" },
      payments: [
        { id: "TRX-9001", date: "2026-09-10", category: "ভর্তির ফি", amount: 5000, method: "ব্যাংক একাউন্ট" },
        { id: "TRX-9002", date: "2026-09-12", category: "মাসিক বেতন", amount: 2000, method: "বিকাশ" }
      ]
    },
    {
      id: "STU-2026-1002",
      nameBn: "সুমাইয়া আক্তার",
      nameEn: "SUMAIYA AKTER",
      batch: "১৬তম",
      fatherNameBn: "মো: আনোয়ার হোসেন",
      motherNameBn: "নাসিমা আক্তার",
      dob: "2007-02-18",
      courseName: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
      session: "২০২৫-২০২৬",
      studentPhone: "01822334455",
      permanentAddress: { village: "কমলপুর", unionWard: "ওয়ার্ড-০২", postOffice: "ভৈরব", upazila: "ভৈরব", district: "কিশোরগঞ্জ" },
      payments: [
        { id: "TRX-9003", date: "2026-09-13", category: "ভর্তির ফি", amount: 5000, method: "ক্যাশ (নগদ)" }
      ]
    }
  ]);

  const [selectedStudent, setSelectedStudent] = useState<DocxStudentItem | null>(null);

  // স্টেটমেন্ট ফিল্টার
  const [statementFilter, setStatementFilter] = useState<StatementFilterState>({
    type: "daily",
    date: "2026-09-12",
    month: "09",
    year: "2026"
  });

  // ব্যয় সেভ করা
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(expenseFormData.amount);
    if (!expenseFormData.category || amountNum <= 0 || !expenseFormData.spentBy.trim()) {
      alert("সঠিক ব্যয়ের খাত, টাকার পরিমাণ ও খরচকারীর নাম লিখুন");
      return;
    }

    if (isEditingExpense) {
      setExpenses(
        expenses.map((exp) =>
          exp.id === expenseFormData.id ? { ...exp, ...expenseFormData, amount: amountNum } : exp
        )
      );
      setIsEditingExpense(false);
      alert("ভাউচার সফলভাবে আপডেট হয়েছে!");
    } else {
      const newVoucher: DocxExpenseItem = {
        id: `EXP-${Date.now().toString().slice(-4)}`,
        category: expenseFormData.category,
        amount: amountNum,
        spentBy: expenseFormData.spentBy,
        designation: expenseFormData.designation,
        method: expenseFormData.method,
        date: expenseFormData.date,
        time: expenseFormData.time,
        description: expenseFormData.description
      };
      setExpenses([newVoucher, ...expenses]);
      alert("নতুন ব্যয় ভাউচার সফলভাবে যুক্ত হয়েছে!");
    }
    setExpenseFormData(initialExpenseForm);
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই ভাউচারটি মুছে ফেলতে চান?")) {
      setExpenses(expenses.filter((e) => e.id !== id));
      if (activeExpenseReceipt && activeExpenseReceipt.id === id) setActiveExpenseReceipt(null);
    }
  };

  // অডিট হিসাব
  const { filteredIncomes, filteredExpenses } = useMemo(() => {
    const allInc: StudentPayment[] = [];
    students.forEach((s) => {
      s.payments.forEach((p) => {
        allInc.push({ ...p, source: s.nameBn, studentId: s.id });
      });
    });

    const isMatch = (dateStr: string) => {
      const d = new Date(dateStr);
      const year = d.getFullYear().toString();
      const month = String(d.getMonth() + 1).padStart(2, "0");

      if (statementFilter.type === "daily") return dateStr === statementFilter.date;
      if (statementFilter.type === "monthly") return year === statementFilter.year && month === statementFilter.month;
      return true;
    };

    return {
      filteredIncomes: allInc.filter((i) => isMatch(i.date)),
      filteredExpenses: expenses.filter((e) => isMatch(e.date))
    };
  }, [students, expenses, statementFilter]);

  const totalFilteredIncome = filteredIncomes.reduce((acc, curr) => acc + curr.amount, 0);
  const totalFilteredExpense = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const netBalance = totalFilteredIncome - totalFilteredExpense;

  // অফিশিয়াল হেডার কম্পোনেন্ট
  const InstitutionHeader = () => (
    <div className="border-b-2 border-slate-900 pb-3 mb-4 text-center">
      <h1 className="text-xl font-black text-slate-900 leading-tight">{institutionInfo.nameBn}</h1>
      <p className="text-xs font-bold text-slate-700 uppercase">{institutionInfo.nameEn}</p>
      <p className="text-[11px] text-slate-600 mt-0.5">{institutionInfo.address}</p>
      <p className="text-[10px] text-slate-500 font-mono">{institutionInfo.emailWebsite}</p>
    </div>
  );

  // জলছাপ সম্পূর্ণ নিষ্ক্রিয় (Zero watermark)
  const InstitutionWatermark = () => null;

  // এক্সপোর্ট কন্ট্রোল বার (.DOCX ডিরেক্ট বাটনসহ)
  const UniversalDocxBar = ({
    filename = "Document",
    onGenuineDownload
  }: {
    filename?: string;
    onGenuineDownload?: () => void;
  }) => (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-300 p-2.5 rounded-lg text-xs print:hidden mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold text-slate-700 flex items-center gap-1">
          <Settings2 size={15} className="text-indigo-600" /> ফরম্যাট সেটিংস:
        </span>
        <select
          value={printConfig.paperSize}
          onChange={(e) => setPrintConfig({ ...printConfig, paperSize: e.target.value })}
          className="border border-slate-300 px-2 py-1 rounded bg-white text-indigo-700 font-semibold cursor-pointer"
        >
          <option value="a4">A4 পেপার (.DOCX)</option>
          <option value="legal">Legal পেপার (.DOCX)</option>
        </select>
        <select
          value={printConfig.orientation}
          onChange={(e) => setPrintConfig({ ...printConfig, orientation: e.target.value })}
          className="border border-slate-300 px-2 py-1 rounded bg-white cursor-pointer"
        >
          <option value="portrait">পোর্ট্রেট (Portrait)</option>
          <option value="landscape">ল্যান্ডস্কেপ (Landscape)</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* আসল বাইনারি OpenXML .DOCX জেনারেশন বাটন */}
        <button
          type="button"
          onClick={() => {
            if (onGenuineDownload) {
              onGenuineDownload();
            } else {
              triggerDocxDownloadAndOpen(filename);
            }
          }}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded font-bold shadow-xs transition cursor-pointer"
        >
          <Sparkles size={14} className="text-amber-300" /> জেনুইন OpenXML (.DOCX) ডাউনলোড
        </button>
        <button
          type="button"
          onClick={() => triggerDocxDownloadAndOpen(filename)}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-black text-white px-3.5 py-1.5 rounded font-bold shadow-xs transition cursor-pointer"
        >
          <Printer size={14} /> এইচটিএমএল ওয়ার্ড বা প্রিন্ট
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex font-sans rounded-2xl overflow-hidden border border-slate-200">
      {/* ডাউনলোড সাকসেস ফ্লোটিং নোটিশ */}
      {downloadSuccessMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={18} />
          <span>{downloadSuccessMessage}</span>
        </div>
      )}

      {/* সাইডবার */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 print:hidden">
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <h1 className="text-base font-bold text-indigo-400">একাডেমিক ইআরপি</h1>
          </div>
          <p className="text-xs text-slate-400">সকল প্রিন্ট ও সনদ সরাসরি .DOCX ফরম্যাটে</p>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          {[
            { id: "expenses" as const, label: "ব্যয় ও ভাউচার এন্ট্রি (.DOCX)", icon: Wallet },
            { id: "statement" as const, label: "আয়-ব্যয় স্টেটমেন্ট (.DOCX)", icon: FileSpreadsheet },
            { id: "students" as const, label: "শিক্ষার্থী ও প্রশংসাপত্র (.DOCX)", icon: Users },
            { id: "genuine" as const, label: "জেনুইন OpenXML এক্সপোর্টার", icon: Sparkles }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === item.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-300"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* মূল কন্টেন্ট এরিয়া */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* মডিউল ১: ব্যয় ও ভাউচার এন্ট্রি */}
        {activeTab === "expenses" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Wallet size={16} className="text-rose-600" />
                    {isEditingExpense ? "ব্যয় ভাউচার সংশোধন" : "নতুন ব্যয় ভাউচার তৈরি"}
                  </h3>
                  {isEditingExpense && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingExpense(false);
                        setExpenseFormData(initialExpenseForm);
                      }}
                      className="text-xs text-rose-500 hover:underline cursor-pointer"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <form onSubmit={handleSaveExpense} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">ব্যয়ের খাত *</label>
                    <select
                      required
                      value={expenseFormData.category}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, category: e.target.value })}
                      className="w-full border border-slate-300 p-2 rounded bg-white text-xs"
                    >
                      <option value="">-- ব্যয়ের খাত সিলেক্ট করুন --</option>
                      {expenseCategories.map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">টাকার পরিমাণ (৳) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="যেমন: 2500"
                      value={expenseFormData.amount}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, amount: e.target.value })}
                      className="w-full border border-slate-300 p-2 rounded font-bold text-rose-600 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">খরচকারীর নাম *</label>
                      <input
                        type="text"
                        required
                        placeholder="কর্মকর্তার নাম"
                        value={expenseFormData.spentBy}
                        onChange={(e) => setExpenseFormData({ ...expenseFormData, spentBy: e.target.value })}
                        className="w-full border border-slate-300 p-2 rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">পদবী *</label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: ল্যাব ইন-চার্জ"
                        value={expenseFormData.designation}
                        onChange={(e) => setExpenseFormData({ ...expenseFormData, designation: e.target.value })}
                        className="w-full border border-slate-300 p-2 rounded text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">পেমেন্ট মাধ্যম</label>
                    <select
                      value={expenseFormData.method}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, method: e.target.value })}
                      className="w-full border border-slate-300 p-2 rounded bg-white text-xs"
                    >
                      {paymentMethods.map((m, i) => (
                        <option key={i} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">তারিখ</label>
                    <input
                      type="date"
                      value={expenseFormData.date}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, date: e.target.value })}
                      className="w-full border border-slate-300 p-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">খরচের নোট / বিবরণ</label>
                    <textarea
                      rows={2}
                      placeholder="খরচের সুনির্দিষ্ট কারণ লিখুন..."
                      value={expenseFormData.description}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, description: e.target.value })}
                      className="w-full border border-slate-300 p-2 rounded text-xs"
                    />
                  </div>
                  <button type="submit" className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded text-xs transition cursor-pointer">
                    {isEditingExpense ? "আপডেট করুন" : "ব্যয় ভাউচার নিশ্চিত করুন"}
                  </button>
                </form>
              </div>

              <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">ব্যয়ের ভাউচার তালিকা</h3>
                    <p className="text-[11px] text-slate-400">সরাসরি .DOCX ফাইলে ডাউনলোড করে ওয়ার্ডে এডিট ও প্রিন্ট করুন</p>
                  </div>
                  <span className="text-xs bg-rose-50 text-rose-700 px-2.5 py-1 rounded font-bold border border-rose-200">
                    মোট: {expenses.length} টি
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b uppercase font-semibold text-slate-500">
                      <tr>
                        <th className="p-2.5">ভাউচার</th>
                        <th className="p-2.5">খাত</th>
                        <th className="p-2.5">খরচকারী</th>
                        <th className="p-2.5">তারিখ</th>
                        <th className="p-2.5">টাকা</th>
                        <th className="p-2.5 text-center">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono font-bold text-indigo-600">{exp.id}</td>
                          <td className="p-2.5 font-medium">{exp.category}</td>
                          <td className="p-2.5">{exp.spentBy}</td>
                          <td className="p-2.5">{exp.date}</td>
                          <td className="p-2.5 font-bold text-rose-600">৳{exp.amount}</td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                title="রসিদ (.DOCX প্রিভিউ)"
                                onClick={() => setActiveExpenseReceipt(exp)}
                                className="p-1 text-slate-600 hover:text-indigo-600 rounded cursor-pointer"
                              >
                                <Receipt size={15} />
                              </button>
                              <button
                                type="button"
                                title="মুছুন"
                                onClick={() => handleDeleteExpense(exp.id)}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* মডিউল ২: আয়-ব্যয় অডিট স্টেটমেন্ট (.DOCX এক্সপোর্টসহ) */}
        {activeTab === "statement" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3 pb-2 border-b">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileSpreadsheet className="text-indigo-600" /> আয়-ব্যয় অডিট স্টেটমেন্ট
                  </h2>
                  <p className="text-xs text-slate-400">সকল প্রিন্ট ও এক্সপোর্ট সরাসরি .DOCX এক্সটেনশনে ডাউনলোড হবে</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded font-bold">
                    আয়: ৳{totalFilteredIncome}
                  </span>
                  <span className="text-xs bg-rose-50 text-rose-800 border border-rose-200 px-3 py-1.5 rounded font-bold">
                    ব্যয়: ৳{totalFilteredExpense}
                  </span>
                  <span className="text-xs bg-indigo-50 text-indigo-900 border border-indigo-200 px-3 py-1.5 rounded font-black">
                    ব্যালেন্স: ৳{netBalance}
                  </span>
                </div>
              </div>

              {/* ফিল্টার কন্ট্রোলসমূহ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg text-xs print:hidden">
                <div>
                  <label className="block text-slate-600 mb-1 font-bold">হিসাবের ধরন</label>
                  <select
                    value={statementFilter.type}
                    onChange={(e) => setStatementFilter({ ...statementFilter, type: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white cursor-pointer"
                  >
                    <option value="daily">দৈনিক হিসাব (Daily)</option>
                    <option value="monthly">মাসিক হিসাব (Monthly)</option>
                  </select>
                </div>

                {statementFilter.type === "daily" ? (
                  <div>
                    <label className="block text-slate-600 mb-1 font-bold">তারিখ নির্বাচন</label>
                    <input
                      type="date"
                      value={statementFilter.date}
                      onChange={(e) => setStatementFilter({ ...statementFilter, date: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-600 mb-1 font-bold">মাস</label>
                    <select
                      value={statementFilter.month}
                      onChange={(e) => setStatementFilter({ ...statementFilter, month: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white cursor-pointer"
                    >
                      <option value="01">জানুয়ারি</option>
                      <option value="02">ফেব্রুয়ারি</option>
                      <option value="03">মার্চ</option>
                      <option value="04">এপ্রিল</option>
                      <option value="05">মে</option>
                      <option value="06">জুন</option>
                      <option value="07">জুলাই</option>
                      <option value="08">আগস্ট</option>
                      <option value="09">সেপ্টেম্বর</option>
                      <option value="10">অক্টোবর</option>
                      <option value="11">নভেম্বর</option>
                      <option value="12">ডিসেম্বর</option>
                    </select>
                  </div>
                )}
              </div>

              {/* .DOCX এক্সপোর্ট বার */}
              <UniversalDocxBar
                filename="Financial_Audit_Statement"
                onGenuineDownload={generateGenuineStatementDocx}
              />
            </div>

            {/* .DOCX এক্সপোর্ট কনটেইনার */}
            <div ref={exportDocxContainerRef} className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative">
              <InstitutionWatermark />
              <InstitutionHeader />

              <div className="relative z-10 space-y-5">
                <div className="text-center">
                  <h3 className="text-base font-bold underline uppercase text-slate-900">
                    আয়-ব্যয় অডিট বিবরণী (Financial Statement)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    সময়কাল: {statementFilter.type === "daily" ? `দৈনিক (${statementFilter.date})` : `মাসিক (${statementFilter.month}/${statementFilter.year})`}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-bold text-xs text-emerald-800 mb-1 border-b pb-1">সংগৃহীত আয়ের তালিকা</h4>
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 border-b">
                        <tr>
                          <th className="p-1.5">তারিখ</th>
                          <th className="p-1.5">উৎস</th>
                          <th className="p-1.5 text-right">টাকা</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredIncomes.map((inc, i) => (
                          <tr key={i}>
                            <td className="p-1.5">{inc.date}</td>
                            <td className="p-1.5">{inc.source}</td>
                            <td className="p-1.5 text-right font-bold text-emerald-700">৳{inc.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-rose-800 mb-1 border-b pb-1">নির্বাহকৃত ব্যয়ের তালিকা</h4>
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 border-b">
                        <tr>
                          <th className="p-1.5">তারিখ</th>
                          <th className="p-1.5">খাত</th>
                          <th className="p-1.5 text-right">টাকা</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredExpenses.map((exp, i) => (
                          <tr key={i}>
                            <td className="p-1.5">{exp.date}</td>
                            <td className="p-1.5">{exp.category}</td>
                            <td className="p-1.5 text-right font-bold text-rose-700">৳{exp.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-slate-50 border p-3 rounded flex justify-between text-xs font-bold">
                  <span>মোট আয়: ৳{totalFilteredIncome} | মোট ব্যয়: ৳{totalFilteredExpense}</span>
                  <span className={netBalance >= 0 ? "text-indigo-800" : "text-red-700"}>
                    নিট স্থিতি: ৳{netBalance}
                  </span>
                </div>

                <div className="pt-12 flex justify-between text-[11px]">
                  <span className="border-t border-slate-500 pt-1 px-4">হিসাবরক্ষক</span>
                  <span className="border-t border-slate-500 pt-1 px-4">অর্থ সম্পাদক</span>
                  <span className="border-t border-slate-500 pt-1 px-4">অধ্যক্ষ / পরিচালক</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* মডিউল ৩: শিক্ষার্থী সনদপত্র ও প্রশংসাপত্র */}
        {activeTab === "students" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-800">শিক্ষার্থী ও সনদপত্র (.DOCX এক্সপোর্ট)</h2>
                <p className="text-xs text-slate-500">শিক্ষার্থীর নাম নির্বাচন করে সরাসরি .DOCX প্রশংসাপত্র ডাউনলোড ও প্রিন্ট করুন</p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b font-semibold text-slate-600">
                  <tr>
                    <th className="p-3">নাম ও আইডি</th>
                    <th className="p-3">কোর্স ও ব্যাচ</th>
                    <th className="p-3">মোবাইল</th>
                    <th className="p-3 text-center">প্রশংসাপত্র (.DOCX)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-indigo-700">{st.nameBn} ({st.id})</td>
                      <td className="p-3">{st.courseName} - {st.batch}</td>
                      <td className="p-3">{st.studentPhone}</td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(st)}
                          className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-1.5 rounded text-xs font-bold hover:bg-indigo-100 transition cursor-pointer"
                        >
                          প্রশংসাপত্র ওপেন করুন
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* মডিউল ৪: জেনুইন OpenXML (.DOCX) এক্সপোর্টার ইঞ্জিন */}
        {activeTab === "genuine" && (
          <div className="space-y-4">
            <GenuineDocxExporter />
          </div>
        )}

        {/* একক ব্যয় ভাউচার মডাল (.DOCX এক্সপোর্ট) */}
        {activeExpenseReceipt && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4 pb-2 border-b">
                <h3 className="font-bold text-sm text-slate-800">ডেবিট ভাউচার প্রিভিউ ও .DOCX ডাউনলোড</h3>
                <button
                  type="button"
                  onClick={() => setActiveExpenseReceipt(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* .DOCX ডাউনলোড ও ওপেন বাটন */}
              <UniversalDocxBar
                filename={`Debit_Voucher_${activeExpenseReceipt.id}`}
                onGenuineDownload={() => generateGenuineVoucherDocx(activeExpenseReceipt)}
              />

              <div ref={exportDocxContainerRef} className="p-6 border-2 border-slate-400 rounded-xl font-mono text-xs relative bg-white">
                <InstitutionWatermark />
                <InstitutionHeader />

                <div className="relative z-10 space-y-4">
                  <div className="text-center font-bold text-sm uppercase underline">ডেবিট ভাউচার / ব্যয়ের রসিদ</div>
                  <div className="flex justify-between border-b pb-2">
                    <div>
                      <p>ভাউচার নং: <strong>{activeExpenseReceipt.id}</strong></p>
                      <p>ব্যয়ের খাত: <strong>{activeExpenseReceipt.category}</strong></p>
                      <p>পেমেন্ট মাধ্যম: <strong>{activeExpenseReceipt.method}</strong></p>
                    </div>
                    <div className="text-right">
                      <p>তারিখ: <strong>{activeExpenseReceipt.date}</strong></p>
                      <p>সময়: <strong>{activeExpenseReceipt.time}</strong></p>
                    </div>
                  </div>

                  <div className="border p-3 rounded space-y-1">
                    <p>খরচকারীর নাম: <strong>{activeExpenseReceipt.spentBy}</strong></p>
                    <p>পদবী: <strong>{activeExpenseReceipt.designation}</strong></p>
                    <p>বিবরণ: <em>{activeExpenseReceipt.description || "নেই"}</em></p>
                  </div>

                  <div className="flex justify-between items-center text-sm font-bold border p-3">
                    <span>অনুমোদিত খরচের পরিমাণ:</span>
                    <span className="text-rose-700 text-lg">৳{activeExpenseReceipt.amount}</span>
                  </div>

                  <div className="pt-10 flex justify-between text-[11px]">
                    <span className="border-t border-slate-500 pt-1 px-4">গ্রহীতার স্বাক্ষর</span>
                    <span className="border-t border-slate-500 pt-1 px-4">হিসাবরক্ষক</span>
                    <span className="border-t border-slate-500 pt-1 px-4">অনুমোদনকারী অধ্যক্ষ</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* শিক্ষার্থী প্রশংসাপত্র মডাল (.DOCX এক্সপোর্ট) */}
        {selectedStudent && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full p-6 shadow-2xl max-h-[95vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4 pb-2 border-b">
                <h3 className="font-bold text-sm text-slate-800">শিক্ষার্থী প্রশংসাপত্র (.DOCX ফরম্যাট)</h3>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* .DOCX ডাউনলোড ও ওপেন বাটন */}
              <UniversalDocxBar
                filename={`Testimonial_${selectedStudent.id}`}
                onGenuineDownload={() => generateGenuineTestimonialDocx(selectedStudent)}
              />

              <div ref={exportDocxContainerRef} className="p-8 border-4 border-double border-slate-400 rounded-xl font-serif text-center relative bg-white">
                <InstitutionWatermark />
                <InstitutionHeader />

                <div className="relative z-10 mt-6">
                  <h2 className="text-2xl font-bold uppercase tracking-wide text-slate-900 mb-1">
                    প্রশংসাপত্র / Testimonial
                  </h2>
                  <p className="text-xs text-slate-500 mb-6 font-sans">স্মারক নং: প্রশং/২০২৬/{selectedStudent.id}</p>

                  <p className="text-sm leading-loose text-slate-800 text-justify mb-8 font-serif">
                    এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <strong>{selectedStudent.nameBn}</strong>, পিতা: <strong>{selectedStudent.fatherNameBn}</strong>, মাতা: <strong>{selectedStudent.motherNameBn}</strong>, জন্ম তারিখ: <strong>{selectedStudent.dob}</strong>, গ্রাম: {selectedStudent.permanentAddress.village}, উপজেলা: {selectedStudent.permanentAddress.upazila}, জেলা: {selectedStudent.permanentAddress.district}। সে এই প্রতিষ্ঠানের <strong>{selectedStudent.courseName}</strong> কোর্সের <strong>{selectedStudent.batch}</strong> ব্যাচের এবং শিক্ষাবর্ষ <strong>{selectedStudent.session}</strong>-এর একজন নিয়মিত শিক্ষার্থী ছিল।
                  </p>
                  <p className="text-sm leading-loose text-slate-800 text-justify mb-12 font-serif">
                    অধ্যয়নকালে সে প্রতিষ্ঠানের যাবতীয় নিয়ম-শৃঙ্খলা বজায় রেখেছে এবং তার নৈতিক চরিত্র প্রশংসনীয়। আমরা তার জীবনের সার্বিক সাফল্য ও উজ্জ্বল ভবিষ্যৎ কামনা করি।
                  </p>

                  <div className="flex justify-between items-end text-xs pt-12 border-t border-slate-300 font-sans">
                    <span>তারিখ: {new Date().toLocaleDateString("bn-BD")}</span>
                    <span className="border-t border-slate-600 px-6 pt-1">অধ্যক্ষের স্বাক্ষর ও সিল</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
