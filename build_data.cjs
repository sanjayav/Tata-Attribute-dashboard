const xlsx = require('xlsx');
const fs = require('fs');

const file = xlsx.readFile('./public/TataSteel_Kalinganagar_DPP_Consolidated.xlsx');
const sheet = file.Sheets['Consolidated Attributes'];

const data = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: "" });

let attributes = [];

for (let row of data) {
  if (!row || row.length === 0) continue;

  // Check if row[0] is S.No (integer)
  let id = parseInt(row[0], 10);
  if (!isNaN(id)) {
    attributes.push({
      id: id,
      type: (row[1] || "Static").toString().trim(),
      group: (row[2] || "").toString().trim(),
      category: (row[3] || "").toString().trim(),
      name: (row[4] || "").toString().trim(),
      value: (row[5] || "").toString().trim(),
      sourceSection: (row[6] || "").toString().trim(),
      valueType: (row[7] || "").toString().trim(),
      sourceType: (row[8] || "").toString().trim()
    });
  }
}

const tsContent = `export interface Attribute {
  id: number;
  type: 'Static' | 'Dynamic';
  group: string;
  category: string;
  name: string;
  value: string | number;
  sourceSection?: string;
  sourceType?: string;
  valueType?: string;
}

export const attributesData: Attribute[] = ${JSON.stringify(attributes, null, 2)};
`;

fs.writeFileSync('./src/data.ts', tsContent);
console.log('Restored src/data.ts based on correct sheet! Loaded ' + attributes.length + ' attributes.');

const sqlSetup = `
-- Seed data for Supabase attributes table
TRUNCATE TABLE public.attributes;

INSERT INTO public.attributes (id, type, group_name, category, name, value, sourcesection, valuetype) VALUES
${attributes.map(a => `(${a.id}, '${a.type.replace(/'/g, "''")}', '${a.group.replace(/'/g, "''")}', '${a.category.replace(/'/g, "''")}', '${a.name.replace(/'/g, "''")}', '${String(a.value).replace(/'/g, "''")}', '${a.sourceSection.replace(/'/g, "''")}', '${a.valueType.replace(/'/g, "''")}')`).join(',\n')};
`;

fs.writeFileSync('./SUPABASE_SETUP.sql', sqlSetup);
console.log('Generated SUPABASE_SETUP.sql for database sync');
