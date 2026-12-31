/**
 * BIMDT ERP - SQLite 3.x Relational Database Dump Parser
 * Handles standard SQLite 3.x SQL dumps (.sql) with CREATE TABLE and INSERT INTO / INSERT OR REPLACE
 */

// Helper to split SQL value tuples e.g. ('val1', 'val2', 123)
export function parseSqlValuesRow(rowStr: string): Array<string | number> {
  const values: Array<string | number> = [];
  let inString = false;
  let currentVal = "";
  let i = 0;

  // Trim leading '(' and trailing ')'
  let trimmed = rowStr.trim();
  if (trimmed.startsWith("(")) trimmed = trimmed.substring(1);
  if (trimmed.endsWith(")")) trimmed = trimmed.substring(0, trimmed.length - 1);
  if (trimmed.endsWith(";")) trimmed = trimmed.substring(0, trimmed.length - 1);
  if (trimmed.endsWith(")")) trimmed = trimmed.substring(0, trimmed.length - 1);

  while (i < trimmed.length) {
    const char = trimmed[i];

    if (char === "'") {
      if (inString) {
        // Escaped quote ''
        if (i + 1 < trimmed.length && trimmed[i + 1] === "'") {
          currentVal += "'";
          i += 2;
          continue;
        } else {
          inString = false;
        }
      } else {
        inString = true;
      }
      i++;
      continue;
    }

    if (char === "," && !inString) {
      const valTrimmed = currentVal.trim();
      if (/^-?\d+(\.\d+)?$/.test(valTrimmed)) {
        values.push(Number(valTrimmed));
      } else {
        values.push(valTrimmed);
      }
      currentVal = "";
      i++;
      continue;
    }

    currentVal += char;
    i++;
  }

  if (currentVal.length > 0 || values.length > 0) {
    const valTrimmed = currentVal.trim();
    if (/^-?\d+(\.\d+)?$/.test(valTrimmed)) {
      values.push(Number(valTrimmed));
    } else {
      values.push(valTrimmed);
    }
  }

  return values;
}

export function parseSqliteDumpToTables(sqlContent: string): Record<string, any> {
  const tables: Record<string, any> = {};

  // Clean lines and strip block comments
  const lines = sqlContent.split("\n");
  let currentTable = "";

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx].trim();
    if (!rawLine || rawLine.startsWith("--") || rawLine.startsWith("/*")) continue;

    // Detect CREATE TABLE
    const createMatch = rawLine.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`]?([a-zA-Z0-9_]+)["`]?/i);
    if (createMatch) {
      currentTable = createMatch[1];
      if (!tables[currentTable]) {
        tables[currentTable] = [];
      }
      continue;
    }

    // Detect INSERT INTO or INSERT OR REPLACE
    const insertMatch = rawLine.match(/INSERT(?:\s+OR\s+REPLACE)?\s+INTO\s+["`]?([a-zA-Z0-9_]+)["`]?/i);
    if (insertMatch) {
      currentTable = insertMatch[1];
      if (!tables[currentTable]) {
        tables[currentTable] = [];
      }

      // Check if line contains VALUES
      const valuesIdx = rawLine.indexOf("VALUES");
      if (valuesIdx !== -1) {
        // Collect value string until semicolon
        let valuesBlock = rawLine.substring(valuesIdx + 6).trim();
        while (!valuesBlock.includes(";") && idx + 1 < lines.length) {
          idx++;
          valuesBlock += " " + lines[idx].trim();
        }

        // Parse tuples in valuesBlock: e.g. ('a', 'b'), ('c', 'd')
        const tupleRegex = /\(([^()]|\([^()]*\))*\)/g;
        const matches = valuesBlock.match(tupleRegex);

        if (matches) {
          matches.forEach((tupleStr) => {
            const vals = parseSqlValuesRow(tupleStr);

            // Format by table
            if (currentTable === "bimdt_institute_settings") {
              const settingObj = {
                nameBangla: String(vals[1] || ""),
                nameEnglish: String(vals[2] || ""),
                address: String(vals[3] || ""),
                mobile: String(vals[4] || ""),
                email: String(vals[5] || ""),
                logoUrl: ""
              };
              tables[currentTable] = settingObj;
            } else if (currentTable === "bimdt_system_auth_user") {
              const userObj = {
                userId: String(vals[0] || "ADMIN-01"),
                name: String(vals[1] || "ডা. মোস্তাফিজুর রহমান"),
                mobile: String(vals[2] || "01333-365590"),
                role: String(vals[3] || "মেডিকেল ও ডেন্টাল প্রশাসন"),
                status: String(vals[4] || "ACTIVE"),
                designation: "প্রশাসনিক প্রধান"
              };
              tables[currentTable] = userObj;
            } else if (currentTable === "bimdt_courses" || currentTable === "bimdt_curriculum_courses") {
              const courseObj = {
                id: String(vals[0] || ""),
                course_id: String(vals[0] || ""),
                name: String(vals[1] || ""),
                course_name: String(vals[1] || ""),
                duration: String(vals[2] || "৪ বছর"),
                totalContractFee: Number(vals[3] || 344000),
                contract_fee: Number(vals[3] || 344000)
              };
              if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
              tables[currentTable].push(courseObj);
            } else if (currentTable === "bimdt_student_profiles") {
              const studentObj = {
                id: String(vals[0] || ""),
                student_id: String(vals[0] || ""),
                name: String(vals[1] || ""),
                course: String(vals[2] || ""),
                batch: String(vals[3] || ""),
                regNo: String(vals[4] || ""),
                reg_no: String(vals[4] || ""),
                semester: String(vals[5] || ""),
                tenure_status: "বর্ধিত মেয়াদী (ইয়ার ড্রপ)",
                fourYearContractFee: Number(vals[6] || 344000),
                contract_fee: Number(vals[6] || 344000),
                fourYearRemainingBalance: Number(vals[7] || 46000),
                base_remaining_due: Number(vals[7] || 46000)
              };
              if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
              tables[currentTable].push(studentObj);
            } else if (currentTable === "bimdt_student_ledger_vouchers") {
              const vObj = {
                voucherNo: String(vals[0] || ""),
                voucher_no: String(vals[0] || ""),
                challanNo: String(vals[1] || ""),
                challan_no: String(vals[1] || ""),
                paymentDate: String(vals[2] || ""),
                payment_date: String(vals[2] || ""),
                paymentMethod: String(vals[3] || "নগদ (Cash)"),
                payment_method: String(vals[3] || "নগদ (Cash)"),
                studentId: String(vals[4] || "STU-2026-L002"),
                student_id: String(vals[4] || "STU-2026-L002"),
                studentName: "আদিবা সুলতানা",
                sectorName: String(vals[5] || "মাসিক বেতন"),
                sector_name: String(vals[5] || "মাসিক বেতন"),
                feeType: String(vals[6] || "চার বছরের চুক্তির ফি"),
                fee_type: String(vals[6] || "চার বছরের চুক্তির ফি"),
                collectedAmount: Number(vals[7] || 0),
                collected_amount: Number(vals[7] || 0),
                previousDue: Number(vals[8] || 0) + Number(vals[7] || 0),
                currentRemainingDue: Number(vals[8] || 0),
                remaining_due: Number(vals[8] || 0)
              };
              if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
              tables[currentTable].push(vObj);
            } else if (currentTable === "bimdt_store_inventory") {
              const invObj = {
                id: String(vals[0] || ""),
                itemCode: String(vals[0] || ""),
                item_code: String(vals[0] || ""),
                itemName: String(vals[1] || ""),
                item_name: String(vals[1] || ""),
                category: String(vals[2] || ""),
                openingBalance: Number(vals[3] || 0),
                opening_balance: Number(vals[3] || 0),
                receivedQuantity: Number(vals[4] || 0),
                received_qty: Number(vals[4] || 0),
                distributedQuantity: Number(vals[5] || 0),
                distributed_qty: Number(vals[5] || 0),
                damagedQuantity: Number(vals[6] || 0),
                damaged_qty: Number(vals[6] || 0),
                closingBalance: Number(vals[7] || 0),
                closing_balance: Number(vals[7] || 0),
                unit: String(vals[8] || "পিস"),
                estimatedValue: Number(vals[9] || 0),
                estimated_value: Number(vals[9] || 0),
                remarks: String(vals[10] || "")
              };
              if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
              tables[currentTable].push(invObj);
            } else if (currentTable === "bimdt_delivery_records") {
              const delObj = {
                id: String(vals[0] || ""),
                delivery_id: String(vals[0] || ""),
                date: String(vals[1] || ""),
                delivery_date: String(vals[1] || ""),
                department: String(vals[2] || ""),
                recipient: String(vals[3] || ""),
                itemName: String(vals[4] || ""),
                item_name: String(vals[4] || ""),
                quantity: Number(vals[5] || 0),
                unit: String(vals[6] || "পিস"),
                status: String(vals[7] || "সম্পন্ন")
              };
              if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
              tables[currentTable].push(delObj);
            } else if (currentTable === "bimdt_damaged_return_logs") {
              const dmgObj = {
                id: String(vals[0] || ""),
                log_id: String(vals[0] || ""),
                date: String(vals[1] || ""),
                log_date: String(vals[1] || ""),
                itemCode: String(vals[2] || ""),
                item_code: String(vals[2] || ""),
                itemName: String(vals[3] || ""),
                item_name: String(vals[3] || ""),
                quantity: Number(vals[4] || 0),
                reason: String(vals[5] || ""),
                action: String(vals[6] || "")
              };
              if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
              tables[currentTable].push(dmgObj);
            } else {
              // Generic payload row or tuple
              if (vals.length === 2 && typeof vals[1] === "string" && (vals[1].startsWith("{") || vals[1].startsWith("["))) {
                try {
                  const parsedPayload = JSON.parse(vals[1]);
                  if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
                  tables[currentTable].push(parsedPayload);
                } catch {
                  if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
                  tables[currentTable].push(vals);
                }
              } else {
                if (!Array.isArray(tables[currentTable])) tables[currentTable] = [];
                tables[currentTable].push(vals);
              }
            }
          });
        }
      }
    }
  }

  // Cross-synchronize aliases if parsed
  if (tables.bimdt_courses && !tables.bimdt_curriculum_courses) {
    tables.bimdt_curriculum_courses = tables.bimdt_courses;
  } else if (tables.bimdt_curriculum_courses && !tables.bimdt_courses) {
    tables.bimdt_courses = tables.bimdt_curriculum_courses;
  }

  if (tables.bimdt_student_profiles && !tables.bimdt_students_database) {
    tables.bimdt_students_database = tables.bimdt_student_profiles;
  }

  return tables;
}
