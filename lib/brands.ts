export type Brand = {
  /** Nombre visible del cliente en el dashboard. */
  name: string;
  /** Color principal (hex). Se inyecta como variable CSS --brand. */
  primary: string;
  /** Color secundario para series de comparación. */
  secondary: string;
  /** Ruta pública del logo (carpeta public/). */
  logo?: string;
};

/**
 * Configuración de marca blanca por slug de cliente (la parte de la URL).
 * Añade aquí un cliente nuevo para que su ruta /<slug> use su identidad.
 */
export const BRANDS: Record<string, Brand> = {
  "bizarro-fm": {
    name: "Bizarro FM",
    // Paleta de los materiales Bizarro FM: naranja óxido, carbón y gris claro.
    primary: "#A84B06",
    secondary: "#1D1D1B",
    logo: "/brand/bizarro-fm-logo.svg",
  },
};

const DEFAULT_BRAND: Brand = {
  name: "Reporte de marketing",
  primary: "#2563eb",
  secondary: "#f97316",
};

export function getBrand(slug: string): Brand {
  return BRANDS[slug] ?? { ...DEFAULT_BRAND, name: slug };
}
