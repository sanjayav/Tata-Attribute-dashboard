import xlsx from 'xlsx';
import * as fs from 'fs';

const workbook = xlsx.readFile('./public/TataSteel_Kalinganagar_DPP_Consolidated.xlsx');
const sheetName = 'Consolidated Attributes';
let worksheet = workbook.Sheets[sheetName];
if (!worksheet) {
    worksheet = workbook.Sheets[workbook.SheetNames[0]];
}

const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: "A" });
console.log(jsonData.slice(0, 5));
console.log(jsonData.slice(23, 28));
