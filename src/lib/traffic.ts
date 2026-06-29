export const gbToBytes = (gb: number) => BigInt(Math.round(gb * 1024 ** 3));

export const bytesToGb = (bytes: bigint | number) =>
  Number(bytes) / 1024 ** 3;

export const formatGb = (bytes: bigint | number) =>
  new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 2,
  }).format(bytesToGb(bytes));

export const parsePositiveGb = (value: unknown) => {
  const gb = Number(value);

  if (!Number.isFinite(gb) || gb <= 0) {
    throw new Error("trafficLimitGb must be a positive number");
  }

  return gb;
};
