const intMoneyFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const decMoneyFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numFmt = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatMoney(paise: number): string {
  const rounded = Math.round(paise);
  const rupees = rounded / 100;
  return rounded % 100 === 0 ? intMoneyFmt.format(rupees) : decMoneyFmt.format(rupees);
}

export function formatKg(kg: number): string {
  return `${numFmt.format(Math.round(kg))} kg`;
}

export function formatPrice(paise: number): string {
  return `${formatMoney(paise)} / kg`;
}
