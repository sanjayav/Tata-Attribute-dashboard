const xlsx = require('xlsx');
const fs = require('fs');

const file = xlsx.readFile('./public/TataSteel_Kalinganagar_DPP_Consolidated.xlsx');
const sheet = file.Sheets[file.SheetNames[0]];

const data = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: "" });

let attributes = [];

for (let row of data) {
    if (!row || row.length === 0) continue;

    let maybeSno = parseInt(row[1], 10);
    if (isNaN(maybeSno)) {
        maybeSno = parseInt(row[0], 10);
        if (isNaN(maybeSno)) continue;

        attributes.push({
            id: maybeSno,
            type: (row[1] || "Static").toString().trim(),
            group: (row[2] || "").toString().trim(),
            category: (row[3] || "").toString().trim(),
            name: (row[4] || "").toString().trim(),
            value: (row[5] || "").toString().trim(),
            sourceSection: (row[6] || "").toString().trim(),
            valueType: (row[7] || "").toString().trim(),
            sourceType: (row[8] || "").toString().trim()
        });
        continue;
    }

    attributes.push({
        id: maybeSno,
        type: (row[2] || "Static").toString().trim(),
        group: (row[3] || "").toString().trim(),
        category: (row[4] || "").toString().trim(),
        name: (row[5] || "").toString().trim(),
        value: (row[6] || "").toString().trim(),
        sourceSection: (row[7] || "").toString().trim(),
        valueType: (row[8] || "").toString().trim(),
        sourceType: (row[9] || "").toString().trim()
    });
}

const dataContent = `export interface Attribute {
  id: number;
  type: "Static" | "Dynamic" | string;
  group: string;
  category: string;
  name: string;
  value: string;
  sourceSection?: string;
  valueType?: string;
  sourceType?: string;
}

export const attributesData: Attribute[] = ${JSON.stringify(attributes, null, 2)};
`;

fs.writeFileSync('./src/data.ts', dataContent);
console.log(`Generated src/data.ts with ${attributes.length} attributes.`);
