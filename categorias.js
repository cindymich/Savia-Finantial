// Diccionario de comercios -> categoría, basado en el historial de Cindy.
// Cada entrada es una palabra clave en minúsculas que, si aparece dentro
// de la descripción escrita, sugiere esa categoría automáticamente.

const CATEGORIAS = [
  "Alimentos Básicos",
  "Alimentos por Pedido",
  "Viáticos - Auto",
  "Viáticos - App",
  "Viáticos - TP",
  "Estudio",
  "Salud",
  "Farmacia",
  "Servicios",
  "Departamento",
  "Departamento - Gastos Especiales",
  "Gastos Especiales - Cumpleaños",
  "Regalos",
  "Salida/Ocio",
  "Mascotas",
  "Ahorro",
  "Indumentaria",
  "Otro / Sin clasificar"
];

// Presupuesto (tope mensual, en pesos) definido por Cindy a partir de julio 2026.
// Las categorías sin tope quedan con null (se muestran como "Sin tope").
const PRESUPUESTO = {
  "Alimentos Básicos": null,
  "Alimentos por Pedido": 30000,
  "Viáticos - Auto": null,        // se calcula distinto: sólo el seguro (ver notas)
  "Viáticos - App": null,
  "Viáticos - TP": 70000,
  "Estudio": null,
  "Salud": null,
  "Farmacia": null,
  "Servicios": null,
  "Departamento": null,
  "Departamento - Gastos Especiales": 30000,
  "Gastos Especiales - Cumpleaños": null,
  "Regalos": 50000,
  "Salida/Ocio": null,
  "Mascotas": null,
  "Ahorro": 70000,
  "Indumentaria": null,
  "Otro / Sin clasificar": null
};

const SUELDO_BASE = 2400000;

// palabra clave (minúsculas, sin acentos) -> categoría
const DICCIONARIO = {
  "el delfin": "Alimentos Básicos",
  "disco": "Alimentos Básicos",
  "dia tienda": "Alimentos Básicos",
  "cencosud": "Alimentos Básicos",
  "coto": "Alimentos Básicos",
  "carrefour": "Alimentos Básicos",
  "eneldo": "Alimentos Básicos",

  "pedidosya": "Alimentos por Pedido",
  "pedidos ya": "Alimentos por Pedido",
  "rappi": "Alimentos por Pedido",
  "tercera docena": "Alimentos por Pedido",
  "melinasolange": "Alimentos por Pedido",

  "ypf": "Viáticos - Auto",
  "shell": "Viáticos - Auto",
  "axion": "Viáticos - Auto",
  "vtv": "Viáticos - Auto",
  "autopista": "Viáticos - Auto",
  "patente": "Viáticos - Auto",
  "pat nby": "Viáticos - Auto",
  "buenosaires.gob": "Viáticos - Auto",
  "la segunda": "Viáticos - Auto",
  "seguro": "Viáticos - Auto",
  "verif policial": "Viáticos - Auto",
  "montes de oca": "Viáticos - Auto",

  "uber": "Viáticos - App",
  "cabify": "Viáticos - App",
  "didi": "Viáticos - App",

  "sube": "Viáticos - TP",
  "subte": "Viáticos - TP",
  "colectivo": "Viáticos - TP",
  "tren": "Viáticos - TP",

  "uai": "Estudio",

  "osde": "Salud",
  "swiss medical": "Salud",
  "medicus": "Salud",

  "farmacity": "Farmacia",
  "farmacia": "Farmacia",

  "edesur": "Servicios",
  "edenor": "Servicios",
  "metrogas": "Servicios",
  "telecentro": "Servicios",
  "personal": "Servicios",
  "movistar": "Servicios",
  "claro": "Servicios",
  "disney": "Servicios",
  "spotify": "Servicios",
  "netflix": "Servicios",
  "apple.com": "Servicios",

  "shopferretero": "Departamento",
  "sodimac": "Departamento",
  "easy": "Departamento - Gastos Especiales",
  "opvip": "Departamento - Gastos Especiales",
  "gardenlife": "Departamento - Gastos Especiales",
  "alpina": "Departamento - Gastos Especiales",

  "el condor": "Gastos Especiales - Cumpleaños",
  "algavi": "Gastos Especiales - Cumpleaños",
  "cumple": "Gastos Especiales - Cumpleaños",

  "mercadolibre": "Regalos",
  "regalo": "Regalos",

  "patisserie": "Salida/Ocio",
  "bardot": "Salida/Ocio",
  "lamaris": "Salida/Ocio",
  "open25": "Salida/Ocio",
  "bar ": "Salida/Ocio",
  "restaurant": "Salida/Ocio",
  "cine": "Salida/Ocio",

  "assamtex": "Mascotas",
  "petsuppli": "Mascotas",
  "gracie": "Mascotas",
  "veterinaria": "Mascotas",

  "ver ": "Indumentaria",
  "zara": "Indumentaria",
  "indumentaria": "Indumentaria"
};

function quitarAcentos(s){
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Devuelve la categoría sugerida (o null si no matchea ninguna palabra clave)
function sugerirCategoria(descripcion){
  const texto = quitarAcentos(descripcion.toLowerCase());
  for (const clave in DICCIONARIO){
    if (texto.includes(quitarAcentos(clave))){
      return DICCIONARIO[clave];
    }
  }
  return null;
}
