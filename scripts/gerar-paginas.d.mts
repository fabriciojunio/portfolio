type Idioma = "pt" | "en" | "es";
export function montarPagina(modelo: string, textos: Record<string, string>, idioma: Idioma): string;
export function paginas(): Record<Idioma, string>;
