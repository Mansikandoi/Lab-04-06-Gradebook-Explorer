// src/js/spreadsheet.js
// DOM generation + jQuery interactivity + editing + summary updates

// ─── State ────────────────────────────────────────────────────────────────────
var currentSelection = null; // { type: 'row'|'col', index: number, label: string }

// ─── Build table from gradebookData ──────────────────────────────────────────
function buildTable() {
  var $table = $('<table id="gradebook-table"></table>');

  // Header row
  var $thead = $('<thead></thead>');
  var $headerRow = $('<tr></tr>');
  // Corner cell
  $headerRow.append($('<th class="col-header corner-header">Student</th>'));
  // Assessment headers – clickable
  gradebookData.headers.forEach(function (h, ci) {
    var $th = $('<th class="col-header assessment-header"></th>').text(h);
    $th.attr('data-col', ci);
    $th.on('click', function () { selectColumn(ci); });
    $headerRow.append($th);
  });
  $thead.append($headerRow);
  $table.append($thead);

  // Body rows
  var $tbody = $('<tbody></tbody>');
  gradebookData.rows.forEach(function (rowObj, ri) {
    var $tr = $('<tr></tr>').attr('data-row', ri);

    // Row header – clickable
    var $th = $('<th class="row-header"></th>').text(rowObj.name);
    $th.attr('data-row', ri);
    $th.on('click', function () { selectRow(ri); });
    $tr.append($th);

    // Grade cells – editable
    rowObj.grades.forEach(function (grade, ci) {
      var $td = $('<td class="grade-cell"></td>');
      $td.attr('data-row', ri).attr('data-col', ci);
      $td.text(grade !== null ? grade : '');
      $td.on('click', function () { startEditing($td); });
      $tr.append($td);
    });

    $tbody.append($tr);
  });

  $table.append($tbody);

  var $container = $('#gradebook-table-container');
  $container.empty().append($table);
}

// ─── Selection ────────────────────────────────────────────────────────────────
function deselectAll() {
  $('.grade-cell').removeClass('selected');
  currentSelection = null;
}

function selectRow(rowIndex) {
  if (!isValidRowIndex(rowIndex)) return;
  deselectAll();
  $('[data-row="' + rowIndex + '"].grade-cell').addClass('selected');
  var label = gradebookData.rows[rowIndex].name;
  currentSelection = { type: 'row', index: rowIndex, label: label };
  updateSummary();
  updateChart();
}

function selectColumn(colIndex) {
  if (!isValidColIndex(colIndex)) return;
  deselectAll();
  $('[data-col="' + colIndex + '"].grade-cell').addClass('selected');
  var label = gradebookData.headers[colIndex];
  currentSelection = { type: 'col', index: colIndex, label: label };
  updateSummary();
  updateChart();
}

// ─── Summary panel ────────────────────────────────────────────────────────────
function updateSummary() {
  if (!currentSelection) {
    $('#summary-selected').text('None: —');
    $('#summary-count').text('0');
    $('#summary-mean').text('—');
    $('#summary-min').text('—');
    $('#summary-max').text('—');
    return;
  }

  var values = currentSelection.type === 'row'
    ? getRow(currentSelection.index)
    : getColumn(currentSelection.index);

  var stats = computeSummary(values);
  var prefix = currentSelection.type === 'row' ? 'Row' : 'Column';

  $('#summary-selected').text(prefix + ': ' + currentSelection.label);
  $('#summary-count').text(stats.count);
  $('#summary-mean').text(stats.mean !== null ? stats.mean.toFixed(2) : '—');
  $('#summary-min').text(stats.min !== null ? stats.min.toFixed(2) : '—');
  $('#summary-max').text(stats.max !== null ? stats.max.toFixed(2) : '—');
}

// ─── Chart update ─────────────────────────────────────────────────────────────
function updateChart() {
  if (!currentSelection) return;
  var values = currentSelection.type === 'row'
    ? getRow(currentSelection.index)
    : getColumn(currentSelection.index);
  var freq = computeLetterFrequencies(values);
  $('#chart-section').show();
  drawChart(freq);
}

// ─── Cell editing ─────────────────────────────────────────────────────────────
function startEditing($td) {
  // Avoid double-editing
  if ($td.find('input').length > 0) return;

  var prev = $td.text();
  var $input = $('<input type="text" class="grade-input" />')
    .val(prev)
    .on('keydown', function (e) {
      if (e.key === 'Enter') {
        saveEdit($td, $input.val());
      } else if (e.key === 'Escape') {
        $td.text(prev);
      }
    })
    .on('blur', function () {
      saveEdit($td, $input.val());
    });

  $td.empty().append($input);
  $input.focus().select();
}

function saveEdit($td, rawVal) {
  var ri = parseInt($td.attr('data-row'));
  var ci = parseInt($td.attr('data-col'));
  var parsed = parseGradeValue(rawVal);

  // Update the in-memory data
  gradebookData.rows[ri].grades[ci] = parsed;

  // Restore cell display
  $td.empty().text(parsed !== null ? parsed : '');

  // Re-compute summary/chart if this cell is in the current selection
  if (currentSelection) {
    var inSelection = (currentSelection.type === 'row' && currentSelection.index === ri) ||
                      (currentSelection.type === 'col' && currentSelection.index === ci);
    if (inSelection) {
      updateSummary();
      updateChart();
    }
  }
}

// ─── CSV loading (Lab 06) ────────────────────────────────────────────────────
function initApp() {
  // Try to load CSV from local server; fall back to hard-coded sample
  loadGradesFromFile('../data/grades.csv')
    .then(function (data) {
      gradebookData = data;
      buildTable();
      updateSummary();
    })
    .catch(function (err) {
      console.warn('CSV load failed, using sample data:', err.message);
      useSampleData();
    });
}

function useSampleData() {
  // Hard-coded sample (Lab 04 requirement: 2-3 students × 2-3 assessments)
  var raw = [
    ['Student', 'Lab 1', 'Lab 2', 'Lab 3', 'Midterm', 'Final'],
    ['Ava',   '92', '85', '88', '79', '91'],
    ['Noah',  '76', '81', '74', '69', '72'],
    ['Mia',   '88', '90', '84', '93', '86'],
    ['Liam',  '63', '58', '71', '66', '60'],
    ['Zoe',   '95', '92', '97', '89', '94'],
    ['Ethan', '82', '77', '80', '74', '79'],
    ['Ivy',   '70', '73', '68', '72', '75'],
    ['Sam',   '55', '61', '59', '63', '58'],
    ['Kai',   '84', '86', '83', '81', '85'],
    ['Emma',  '91', '88', '90', '87', '92']
  ];
  gradebookData = parseGradeData(raw);
  buildTable();
  updateSummary();
}

// ─── Bootstrap ───────────────────────────────────────────────────────────────
$(document).ready(function () {
  initApp();
});
