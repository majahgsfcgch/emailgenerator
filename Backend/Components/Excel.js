import express from 'express';
import xlsx from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';



function Excel(){

const excel = express.Router();

// ES Module fix for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

excel.get('/', (req, res) => {
   try {
        const excelPath = path.join(__dirname, '..', 'data.xlsx');
        const workbook = xlsx.readFile(excelPath);
        const sheetName = workbook.SheetNames[0];
        let sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        // Trim keys & values
        sheetData = sheetData.map(row => {
            const cleanedRow = {};
            Object.keys(row).forEach(key => {
                const cleanKey = key.trim(); // Remove spaces from key
                const value = typeof row[key] === 'string' ? row[key].trim() : row[key]; // Trim string values
                cleanedRow[cleanKey] = value;
            });
            return cleanedRow;
        });

        res.json(sheetData);
    } catch (error) {
        res.status(500).json({ error: 'Error reading Excel file', details: error.message });
    }
});
return excel;
}

export default Excel;
