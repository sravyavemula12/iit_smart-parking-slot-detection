const SITES = ['mall', 'apartment', 'retail', 'restaurant'];

// Simple in-memory slot maps per site
// Each site has a grid with rows x cols slots
const siteConfigs = {
  mall: { rows: 5, cols: 10 },
  apartment: { rows: 4, cols: 8 },
  retail: { rows: 3, cols: 6 },
  restaurant: { rows: 3, cols: 8 }
};

// Initialize grids with some occupied pattern
const siteGrids = Object.fromEntries(
  SITES.map(site => {
    const { rows, cols } = siteConfigs[site];
    const grid = [];
    let counter = 0;
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const slotId = `${site.toUpperCase()}-${r + 1}-${c + 1}`;
        const occupied = (counter % 3 === 0); // 1/3 occupied as a demo
        row.push({ id: slotId, occupied });
        counter++;
      }
      grid.push(row);
    }
    return [site, grid];
  })
);

export function getSlotsOverview(site) {
  const grid = siteGrids[site];
  if (!grid) return null;
  let total = 0;
  let occupied = 0;
  for (const row of grid) {
    for (const slot of row) {
      total += 1;
      if (slot.occupied) occupied += 1;
    }
  }
  const free = total - occupied;
  return { site, total, occupied, free };
}

export function getSlotsGrid(site) {
  const grid = siteGrids[site];
  if (!grid) return null;
  return { site, grid };
}


