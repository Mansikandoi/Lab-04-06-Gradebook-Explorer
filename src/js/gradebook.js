// src/js/gradebook.js
// Data + parsing + utilities for Gradebook Explorer

// ─── A) Data storage ────────────────────────────────────────────────────────

/**
 * Global gradebook state.
 * headers : string[]         – column labels (assessments)
 * rows    : {name, grades}[] – each student row
 */
var gradebookData = {
  headers: [],
  rows: []
};

/**
 * Convert a raw 2-D array (first row = headers, rest = data rows)
 * into the gradebookData structure.
 *
 * @param {string[][]} raw  – parsed CSV rows
 * @returns {{ headers: string[], rows: {name:string, grades:(number|null)[]}[] }}
 */
function parseGradeData(raw) {
  if (!raw || raw.length < 2) return { headers: [], rows: [] };

  // First row: skip first cell ("Student"), rest are assessment names
  var headers = raw[0].slice(1).map(function (h) { return h.trim(); });

  var rows = raw.slice(1).map(function (row) {
    var name = (row[0] || '').trim();
    var grades = row.slice(1).map(function (cell) {
      return parseGradeValue(cell);
    });
    return { name: name, grades: grades };
  });

  return { headers: headers, rows: rows };
}

/**
 * Safely parse a single grade cell string to a number or null.
 * @param {*} val
 * @returns {number|null}
 */
function parseGradeValue(val) {
  if (val === null || val === undefined) return null;
  var s = String(val).trim();
  if (s === '') return null;
  var n = parseFloat(s);
  return isNaN(n) ? null : n;
}

// ─── B) Row / column retrieval ───────────────────────────────────────────────

/**
 * Return a row's grades as a numeric array (nulls excluded).
 * @param {number} rowIndex – 0-based student index
 * @returns {number[]}
 */
function getRow(rowIndex) {
  if (!isValidRowIndex(rowIndex)) return [];
  return gradebookData.rows[rowIndex].grades.filter(function (v) {
    return v !== null;
  });
}

/**
 * Return a column's grades as a numeric array (nulls excluded).
 * @param {number} colIndex – 0-based assessment index
 * @returns {number[]}
 */
function getColumn(colIndex) {
  if (!isValidColIndex(colIndex)) return [];
  return gradebookData.rows.map(function (r) {
    return r.grades[colIndex];
  }).filter(function (v) {
    return v !== null;
  });
}

// ─── B) Equality / safety checks ────────────────────────────────────────────

/**
 * Is rowIndex a valid row index (not a header)?
 * @param {number} idx
 * @returns {boolean}
 */
function isValidRowIndex(idx) {
  return Number.isInteger(idx) && idx >= 0 && idx < gradebookData.rows.length;
}

/**
 * Is colIndex a valid column index?
 * @param {number} idx
 * @returns {boolean}
 */
function isValidColIndex(idx) {
  return Number.isInteger(idx) && idx >= 0 && idx < gradebookData.headers.length;
}

/**
 * Safe numeric equality check.
 * @param {*} a
 * @param {*} b
 * @returns {boolean}
 */
function safeEqual(a, b) {
  var na = parseGradeValue(a);
  var nb = parseGradeValue(b);
  if (na === null || nb === null) return false;
  return na === nb;
}

// ─── Numeric summary helpers ─────────────────────────────────────────────────

/**
 * Compute summary statistics for an array of valid numbers.
 * @param {number[]} values
 * @returns {{ count:number, mean:number|null, min:number|null, max:number|null }}
 */
function computeSummary(values) {
  var valid = values.filter(function (v) { return v !== null && !isNaN(v); });
  if (valid.length === 0) {
    return { count: 0, mean: null, min: null, max: null };
  }
  var sum = valid.reduce(function (acc, v) { return acc + v; }, 0);
  return {
    count: valid.length,
    mean: sum / valid.length,
    min: Math.min.apply(null, valid),
    max: Math.max.apply(null, valid)
  };
}

// ─── Letter-grade conversion ─────────────────────────────────────────────────

/**
 * Convert a numeric grade to a letter grade A–F.
 * @param {number} grade
 * @returns {string}  'A'|'B'|'C'|'D'|'F'
 */
function numericToLetter(grade) {
  if (grade >= 90) return 'A';
  if (grade >= 80) return 'B';
  if (grade >= 70) return 'C';
  if (grade >= 60) return 'D';
  return 'F';
}

/**
 * Compute letter-grade frequency object for an array of numeric grades.
 * Each value is a proportion between 0 and 1.
 * @param {number[]} grades
 * @returns {{ A:number, B:number, C:number, D:number, F:number }}
 */
function computeLetterFrequencies(grades) {
  var freq = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  var valid = grades.filter(function (v) { return v !== null && !isNaN(v); });
  if (valid.length === 0) return freq;
  valid.forEach(function (g) {
    freq[numericToLetter(g)]++;
  });
  var total = valid.length;
  Object.keys(freq).forEach(function (k) {
    freq[k] = freq[k] / total;
  });
  return freq;
}

// ─── C) Async loader placeholder (completed in Lab 06 via fetch) ─────────────

/**
 * Load grades from a CSV file asynchronously.
 * Returns a Promise that resolves to a parsed gradebook data object.
 *
 * @param {string} csvPath  – URL/path to the CSV file
 * @returns {Promise<{ headers: string[], rows: {name:string, grades:(number|null)[]}[] }>}
 */
function loadGradesFromFile(csvPath) {
  return fetch(csvPath)
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Failed to load CSV: ' + response.statusText);
      }
      return response.text();
    })
    .then(function (text) {
      // Simple CSV parse (handles plain commas, no quoted fields with commas)
      var lines = text.trim().split('\n').map(function (line) {
        return line.split(',');
      });
      return parseGradeData(lines);
    });
}

// console.log unit tests (informal, Lab 04)
(function selfTest() {
  var raw = [
    ['Student', 'Lab 1', 'Lab 2'],
    ['Alice', '90', '80'],
    ['Bob', '', '70']
  ];
  var data = parseGradeData(raw);
  console.assert(data.headers.length === 2, 'headers length');
  console.assert(data.rows[0].name === 'Alice', 'Alice name');
  console.assert(data.rows[0].grades[0] === 90, 'Alice lab1');
  console.assert(data.rows[1].grades[0] === null, 'Bob missing grade is null');
  console.assert(!isValidRowIndex(-1), 'negative row invalid');
  console.assert(safeEqual('80', 80), 'safeEqual numeric strings');
  var summary = computeSummary([90, 80, 70]);
  console.assert(summary.mean === 80, 'mean correct');
  console.assert(numericToLetter(95) === 'A', 'A grade');
  console.assert(numericToLetter(55) === 'F', 'F grade');
  console.log('gradebook.js: all self-tests passed.');
})();
