import fs from 'fs';
let content = fs.readFileSync('./src/data.ts', 'utf-8');
const jsonStrMatch = content.match(/export const attributesData: Attribute\[\] = (\[[\s\S]*\]);/);
let arr = JSON.parse(jsonStrMatch[1]);
let st = 0, dy = 0;
let groupStats = {};
arr.forEach(i => {
    if (i.type === 'Static') st++;
    else if (i.type === 'Dynamic') dy++;

    if (!groupStats[i.group]) groupStats[i.group] = { st: 0, dy: 0 };
    if (i.type === 'Static') groupStats[i.group].st++;
    else groupStats[i.group].dy++;
});
console.log('Total Static:', st, 'Total Dynamic:', dy);
console.log(groupStats);
