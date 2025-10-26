export const exportToCSV = (analysis) => {
  if (!analysis || !analysis.searchResults) return;

  const { query, timestamp, searchResults, brandSummary } = analysis;

  let csv = 'TaxGEO Tracker - Search Results Export\n';
  csv += `Query:,${query}\n`;
  csv += `Analyzed:,${new Date(timestamp).toLocaleString()}\n\n`;

  csv += 'BRAND SUMMARY\n';
  csv += 'Brand,Position,Visible,Mentions\n';
  Object.entries(brandSummary).forEach(([brand, data]) => {
    csv += `${brand},${data.position || 'N/A'},${data.visible ? 'Yes' : 'No'},${data.mentions}\n`;
  });

  csv += '\n';

  csv += 'SEARCH RESULTS DETAIL\n';
  csv += 'Position,Title,Snippet,Brand\n';
  searchResults.forEach(result => {
    const title = `"${result.title.replace(/"/g, '""')}"`;
    const snippet = `"${result.snippet.replace(/"/g, '""')}"`;
    const brand = result.brand || 'None';

    csv += `${result.position},${title},${snippet},${brand}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const filename = `taxgeo-${query.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${Date.now()}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportHistoryToCSV = (history) => {
  if (!history || history.length === 0) return;

  let csv = 'TaxGEO Tracker - Search History Export\n\n';
  csv += 'Timestamp,Query,Brands Tracked,Visible Brands,Visibility Rate,Avg Position\n';

  history.forEach(record => {
    const { query, brands, analysis, timestamp } = record;
    const brandSummary = analysis.brandSummary || {};

    const visibleBrands = Object.values(brandSummary).filter(b => b.visible).length;
    const totalBrands = Object.keys(brandSummary).length;
    const visibilityRate = totalBrands > 0 ? ((visibleBrands / totalBrands) * 100).toFixed(0) : 0;

    const avgPosition = visibleBrands > 0
      ? (Object.values(brandSummary)
          .filter(b => b.visible)
          .reduce((sum, b) => sum + b.position, 0) / visibleBrands).toFixed(1)
      : 'N/A';

    const brandsStr = `"${brands.join(', ')}"`;
    const dateStr = new Date(timestamp).toLocaleString();

    csv += `${dateStr},"${query}",${brandsStr},${visibleBrands}/${totalBrands},${visibilityRate}%,${avgPosition}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `taxgeo-history-${Date.now()}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
