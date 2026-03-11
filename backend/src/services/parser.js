import csvParser from "csv-parser";
import * as XLSX from "xlsx";
import { Readable } from "stream";

function parseCsv(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];
    const stream = Readable.from(buffer.toString());
    stream
      .pipe(csvParser())
      .on("data", (row) => rows.push(row))
      .on("end", () => resolve(rows))
      .on("error", (err) => reject(err));
  });
}

function parseXlsx(buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(sheet);
}

function rowsToText(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(" | ")];
  for (const row of rows) {
    lines.push(headers.map((h) => row[h] ?? "").join(" | "));
  }
  return lines.join("\n");
}

function computeStats(rows) {
  if (!rows.length) return {};
  const headers = Object.keys(rows[0]);
  const stats = {};
  for (const col of headers) {
    const nums = rows.map((r) => parseFloat(r[col])).filter((n) => !isNaN(n));
    if (nums.length) {
      stats[col] = {
        count: nums.length,
        sum: nums.reduce((a, b) => a + b, 0).toFixed(2),
        min: Math.min(...nums),
        max: Math.max(...nums),
        avg: (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2),
      };
    }
  }
  return stats;
}

export async function parseFile(buffer, filename) {
  const ext = filename.split(".").pop().toLowerCase();
  let rows;

  if (ext === "csv") {
    rows = await parseCsv(buffer);
  } else if (ext === "xlsx") {
    rows = parseXlsx(buffer);
  } else {
    throw new Error("Unsupported file type.");
  }

  if (!rows.length) throw new Error("File contains no data.");

  return {
    rows,
    stats: computeStats(rows),
    tableText: rowsToText(rows),
    rowCount: rows.length,
    columns: Object.keys(rows[0]),
  };
}