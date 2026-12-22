import { plainText } from "./content";

/** "Rajasthan Tourism" → "Rajasthan", "Pind Daan Yatra Packages" → "Pind Daan Yatra" */
export const collectionName = (title) => plainText(title).replace(/\s+(tour packages|tourist packages|packages|tours|tourism)$/i, "");

export const collectionTitle = (title) => `${collectionName(title)} Tour Packages`;

/** "2 to 6 nights", from texts such as "2 Nights / 3 Days". */
export function nightsRange(tours) {
  const nights = tours.map((tour) => Number(plainText(tour.duration).match(/(\d+)\s*night/i)?.[1])).filter(Boolean);
  if (!nights.length) return "";
  const [min, max] = [Math.min(...nights), Math.max(...nights)];
  return min === max ? `${min} night${min === 1 ? "" : "s"}` : `${min} to ${max} nights`;
}
