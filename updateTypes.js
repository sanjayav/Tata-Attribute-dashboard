import fs from 'fs';

let content = fs.readFileSync('./src/data.ts', 'utf-8');

const jsonStrMatch = content.match(/export const attributesData: Attribute\[\] = (\[[\s\S]*\]);/);
if (jsonStrMatch) {
    let arr = JSON.parse(jsonStrMatch[1]);

    // User lists:
    const staticsCompany = ["Company Name", "Main Plant Address", "Bara Complex Address", "Manufacturing Route Covered"];
    const staticsProduct = ["Product Name", "Manufacturer", "Production Route", "Declared Unit", "Thickness Range", "Width Range", "Manufacturing Geography", "EPD Registration No", "EPD Registration Number"];
    const staticsCert = ["Certificate ID", "Standard Version", "Certification Body", "ISO Standard", "Certificate Number"];
    const staticsSite = ["Site Name", "Location", "Year of Commissioning"];

    for (let item of arr) {
        let name = item.name.trim();
        let group = item.group;
        let originalType = item.type;

        let newType = 'Dynamic'; // Default everything to Dynamic
        const gLow = group.toLowerCase();

        if (gLow.includes('company')) {
            if (staticsCompany.includes(name)) newType = 'Static';
        } else if (gLow.includes('product & manufacturing')) {
            if (staticsProduct.includes(name)) newType = 'Static';
        } else if (gLow.includes('environmental')) {
            newType = 'Dynamic';
        } else if (gLow.includes('social & labour')) {
            newType = 'Dynamic';
        } else if (gLow.includes('innovation & technology')) {
            newType = 'Dynamic';
        } else if (gLow.includes('financial')) {
            newType = 'Dynamic';
        } else if (gLow.includes('certification')) {
            if (staticsCert.includes(name)) newType = 'Static';
        } else if (gLow.includes('site & operational')) {
            if (staticsSite.includes(name)) newType = 'Static';
        } else if (gLow.includes('infrastructure')) {
            newType = 'Static';
        }

        item.type = newType;
    }

    const newJson = JSON.stringify(arr, null, 2);
    // Replace the old JSON array with the new one
    content = content.replace(jsonStrMatch[1], newJson.replace(/"([^"]+)":/g, '$1:'));

    content = `export interface Attribute {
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

export const attributesData: Attribute[] = ${newJson};
`;

    fs.writeFileSync('./src/data.ts', content, 'utf-8');
    console.log('Successfully updated strictly based on user lists.');
}
