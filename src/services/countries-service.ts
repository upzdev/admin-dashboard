import axios from "axios";

export interface Country {
  code: string; // ISO 3166-1 alpha-2
  name: string; // Common English name
}

// Minimal shape from REST Countries v3.1 "all" response for requested fields
interface RestCountry {
  cca2?: string;
  name?: {
    common?: string;
  };
}

/**
 * Fetch countries from REST Countries (open-source API)
 * https://restcountries.com/
 */
export const fetchCountries = async (): Promise<Country[]> => {
  const url = "https://restcountries.com/v3.1/all?fields=name,cca2";
  const res = await axios.get<RestCountry[]>(url);
  const data: RestCountry[] = Array.isArray(res.data) ? res.data : [];

  const countries: Country[] = data
    .map((c): Country | null => {
      const code = c.cca2 || "";
      const name = c.name?.common || "";
      if (!code || !name) return null;
      return { code, name };
    })
    .filter((c): c is Country => c !== null)
    .sort((a, b) => a.name.localeCompare(b.name));

  return countries;
};
