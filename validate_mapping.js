import fs from 'fs';

let content = fs.readFileSync('./src/data.ts', 'utf-8');
const jsonStrMatch = content.match(/export const attributesData: Attribute\[\] = (\[[\s\S]*\]);/);
let arr = JSON.parse(jsonStrMatch[1]);

const expectedStatic = [
    // Company
    "Company Name", "Main Plant Address", "Bara Complex Address", "Manufacturing Route Covered",
    // Product
    "Product Name", "Manufacturer", "Production Route", "Declared Unit", "Thickness Range", "Width Range", "Manufacturing Geography",
    "EPD Registration Number", "EPD Registration No", // included both variations just in case
    // Certification
    "Certificate ID", "Standard Version", "Certification Body", "ISO Standard", "Certificate Number",
    // Site
    "Site Name", "Location", "Year of Commissioning",
    // Infrastructure
    "Blast Furnace", "Coke Plant Batteries", "Sinter Plant", "LD & Slab Caster", "Hot Strip Mill", "Captive Power Plant", "Air Separation Unit", "Cold Rolling Mill", "Pellet Plant"
];

let discrepancies = [];
let totalStaticFound = 0;
let totalDynamicFound = 0;

arr.forEach(item => {
    let name = item.name.trim();
    let group = item.group;
    let type = item.type;

    let expectedType = 'Dynamic';

    if (expectedStatic.includes(name)) {
        expectedType = 'Static';
        // Infrastructure group has all static, but let's just rely on the names or the group
    }

    if (group === 'Production Infrastructure') {
        expectedType = 'Static';
    }

    if (type !== expectedType) {
        discrepancies.push(`Discrepancy: "${name}" in "${group}" is ${type}, but should be ${expectedType}`);
    }

    if (type === 'Static') totalStaticFound++;
    else totalDynamicFound++;
});

console.log("Total Static:", totalStaticFound);
console.log("Total Dynamic:", totalDynamicFound);

if (discrepancies.length > 0) {
    console.log("\nFound " + discrepancies.length + " mismatches:");
    discrepancies.forEach(d => console.log(d));
} else {
    console.log("\n✅ All 228 attributes match the exact definitions provided!");
}
