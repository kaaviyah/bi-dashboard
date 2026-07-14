function generateSalesData() {
  const regions = ['North', 'South', 'East', 'West']
  const countryByRegion = {
    North: ['USA', 'Canada'],
    South: ['Brazil', 'Mexico', 'Argentina'],
    East:  ['UK', 'Germany', 'France', 'Netherlands'],
    West:  ['Japan', 'Australia', 'Singapore', 'India'],
  }
  const productsByCategory = {
    Electronics: ['Laptop Pro', 'Wireless Headphones', 'Tablet X', 'Smart Watch', 'USB-C Hub'],
    Software:    ['CRM Suite', 'Analytics Platform', 'Security Suite', 'Project Manager', 'Cloud Storage'],
    Services:    ['Implementation', 'Training', 'Support Contract', 'Consulting', 'Managed Service'],
    Hardware:    ['Server Rack', 'Network Switch', 'Firewall Appliance', 'Storage Array', 'Monitor'],
  }
  const categories = Object.keys(productsByCategory)
  const channels  = ['Online', 'Retail', 'Partner']
  const segments  = ['Enterprise', 'SMB', 'Consumer']
  const salesReps = [
    'Alex Chen', 'Maya Patel', 'Jordan Smith', 'Taylor Brown',
    'Chris Lee', 'Sam Wilson', 'Riley Davis', 'Morgan Taylor',
    'Jamie Roberts', 'Drew Martinez', 'Casey Anderson', 'Pat Thompson',
  ]

  // Deterministic LCG — no Math.random() so output is stable across builds
  let seed = 12345
  const next = () => {
    seed = (seed * 1664525 + 1013904223) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const pick    = (arr) => arr[Math.floor(next() * arr.length)]
  const randInt = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1))

  const msPerDay = 86_400_000
  const startMs  = new Date('2025-07-14').getTime()
  const daySpan  = 365
  const isoDate  = (ms) => new Date(ms).toISOString().slice(0, 10)

  const priceRange = {
    Electronics: [200,  2000],
    Software:    [500,  5000],
    Services:    [1000, 10000],
    Hardware:    [800,  8000],
  }
  const baseCostRate = {
    Electronics: 0.60,
    Software:    0.18,
    Services:    0.38,
    Hardware:    0.55,
  }
  const unitRange = {
    Enterprise: [5, 50],
    SMB:        [1, 20],
    Consumer:   [1,  5],
  }

  const rows = []
  for (let i = 0; i < 520; i++) {
    const region           = pick(regions)
    const country          = pick(countryByRegion[region])
    const product_category = pick(categories)
    const product_name     = pick(productsByCategory[product_category])
    const channel          = pick(channels)
    const customer_segment = pick(segments)
    const sales_rep        = pick(salesReps)
    const date             = isoDate(startMs + randInt(0, daySpan) * msPerDay)

    const [pLo, pHi]      = priceRange[product_category]
    const unitPrice       = randInt(pLo, pHi)
    const [uLo, uHi]      = unitRange[customer_segment]
    const units_sold      = randInt(uLo, uHi)
    const revenue         = unitPrice * units_sold
    const cost            = Math.round(revenue * (baseCostRate[product_category] + next() * 0.08))
    const profit          = revenue - cost

    rows.push({
      date,
      region,
      country,
      product_category,
      product_name,
      sales_rep,
      channel,
      units_sold,
      revenue,
      cost,
      profit,
      customer_segment,
    })
  }

  return rows
}

export const sampleSales = generateSalesData()
