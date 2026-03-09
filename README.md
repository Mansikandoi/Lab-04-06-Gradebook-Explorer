# Lab 04–06: Gradebook Explorer
## Name: Mansi Kandoi (100821953)


#### Github Link: https://github.com/Mansikandoi/Lab-04-06-Gradebook-Explorer


A web-based gradebook explorer built with HTML, CSS, JavaScript, jQuery, and D3.

## Features
- **Part 1 (Lab 04):** Page layout, table styling, core data structures and utility functions.
- **Part 2 (Lab 05):** Row/column selection via jQuery, selection summary panel, inline cell editing.
- **Part 3 (Lab 06):** CSV loading via `fetch()`, D3 bar chart of letter-grade distributions.

## File structure
```
lab04_06_gradebook_explorer/
├─ README.md
├─ src/
│  ├─ pages/
│  │  └─ spreadsheet.html
│  ├─ css/
│  │  └─ spreadsheet.css
│  ├─ js/
│  │  ├─ gradebook.js
│  │  ├─ chart.js
│  │  └─ spreadsheet.js
│  └─ data/
│     └─ grades.csv
└─ assets/
   └─ img/
```

## How to run
Because the app loads `grades.csv` via `fetch()`, it must be served from a local HTTP server (not opened as a plain file).

```bash
python -m http.server 8000
```

Then open: http://localhost:8000/src/pages/spreadsheet.html

## Usage
- Click a **column header** to select an entire assessment column.
- Click a **row header** (student name) to select an entire student row.
- Click any **grade cell** to edit it inline; press **Enter** to save.
- The **Selection Summary** panel updates with count, mean, min, and max.
- The **Grade Distribution** chart (A–F) updates below the table on each selection.
