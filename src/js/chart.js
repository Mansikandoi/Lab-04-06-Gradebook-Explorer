// src/js/chart.js
// D3 charting for Gradebook Explorer

/**
 * Draw (or redraw) the letter-grade bar chart inside #chart-container.
 *
 * @param {{ A:number, B:number, C:number, D:number, F:number }} freqObj
 *   – frequency object where each value is 0–1 (proportion).
 */
function drawChart(freqObj) {
  var container = document.getElementById('chart-container');
  if (!container) return;

  // Clear previous chart
  d3.select('#chart-container').selectAll('*').remove();

  var letters = ['A', 'B', 'C', 'D', 'F'];
  var data = letters.map(function (l) {
    return { letter: l, freq: freqObj[l] || 0 };
  });

  var margin = { top: 20, right: 20, bottom: 50, left: 55 };
  var totalWidth  = container.clientWidth  || 700;
  var totalHeight = container.clientHeight || 320;
  var width  = totalWidth  - margin.left - margin.right;
  var height = totalHeight - margin.top  - margin.bottom;

  var svg = d3.select('#chart-container')
    .append('svg')
    .attr('width',  totalWidth)
    .attr('height', totalHeight)
    .append('g')
    .attr('transform', 'translate(' + margin.left + ',' + margin.top + ')');

  // X scale
  var x = d3.scaleBand()
    .domain(letters)
    .range([0, width])
    .padding(0.25);

  // Y scale – always 0 → 1
  var y = d3.scaleLinear()
    .domain([0, 1])
    .range([height, 0]);

  // X axis
  svg.append('g')
    .attr('transform', 'translate(0,' + height + ')')
    .call(d3.axisBottom(x))
    .selectAll('text')
    .style('font-size', '13px');

  // X axis label
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', height + 42)
    .attr('text-anchor', 'middle')
    .style('font-size', '13px')
    .text('Letter Grade');

  // Y axis – percentage ticks
  svg.append('g')
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickFormat(function (d) { return Math.round(d * 100) + '%'; })
    )
    .selectAll('text')
    .style('font-size', '12px');

  // Y axis label
  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -height / 2)
    .attr('y', -45)
    .attr('text-anchor', 'middle')
    .style('font-size', '13px')
    .text('Frequency');

  // Bars
  svg.selectAll('.bar')
    .data(data)
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .attr('x', function (d) { return x(d.letter); })
    .attr('y', function (d) { return y(d.freq); })
    .attr('width', x.bandwidth())
    .attr('height', function (d) { return height - y(d.freq); })
    .attr('fill', '#111111');
}
