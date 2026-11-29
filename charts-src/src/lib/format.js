// Number formatting shared by both charts, so a label and its axis never disagree.

export function times(value) {
  return `${value.toFixed(1)}×`;
}

export function milliseconds(value) {
  if (value >= 100) return Math.round(value).toString();
  if (value >= 10) return value.toFixed(1);
  return value.toFixed(2);
}

export function seconds(value) {
  return value.toFixed(3);
}
