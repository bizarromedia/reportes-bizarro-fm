export type Brand = {
  /** Nombre visible del cliente en el dashboard. */
  name: string;
  /** Color principal (hex). Se inyecta como variable CSS --brand. */
  primary: string;
  /** Color secundario para series de comparación. */
  secondary: string;
};

/**
 * Configuración de marca blanca por slug de cliente (la parte de la URL).
 * Añade aquí un cliente nuevo para que su ruta /<slug> use su identidad.
 */
export const BRANDS: Record<string, Brand> = {
  "bizarro-fm": {
    name: "Bizarro FM",
    primary: "#7c3aed",
    secondary: "#f59e0b",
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
