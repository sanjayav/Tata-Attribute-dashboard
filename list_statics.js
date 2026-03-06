import fs from 'fs';

let content = fs.readFileSync('./src/data.ts', 'utf-8');
const jsonStrMatch = content.match(/export const attributesData: Attribute\[\] = (\[[\s\S]*\]);/);
let arr = JSON.parse(jsonStrMatch[1]);

const statics = arr.filter(a => a.type === 'Static');
const grouped = {};
statics.forEach(s => {
    if (!grouped[s.group]) grouped[s.group] = [];
    grouped[s.group].push(s.name);
});

console.log('List of all Static attributes by group:');
for (let g in grouped) {
    console.log('\n--- ' + g + ' (' + grouped[g].length + ') ---');
    grouped[g].forEach(n => console.log('  - ' + n));
}
