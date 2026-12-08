
import worldCountries from "world-countries";

function createSlug(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function createFlagUrl(code) {
  return `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
}

// Custom slugs for countries where the preferred URL differs
// from the automatically generated country name.
const customSlugs = {
  "US": "usa",
};

// 193 UN member states + Palestine + Holy See.
const observerStateCodes = new Set(["PS", "VA"]);

export const countries = worldCountries
  .filter(
    (country) =>
      country.unMember || observerStateCodes.has(country.cca2)
  )
  .map((country) => ({
    code: country.cca2,
    name: country.name.common,
    slug: customSlugs[country.cca2] || createSlug(country.name.common),
    flagUrl: createFlagUrl(country.cca2),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function getCountryBySlug(slug) {
  return countries.find((country) => country.slug === slug) || null;
}
