# 🏠 Scraper de Departamentos en venta en MercadoLibre

Este proyecto permite automatizar la extracción de publicaciones de departamentos en venta desde MercadoLibre, filtrando por ubicación, precio máximo, metros cuadrados mínimos y palabras clave excluidas.

Los resultados se guardan en un archivo `.txt` nombrado por ciudad y fecha, ordenados por precio por metro cuadrado.

---

## ⚙️ Requisitos

- **Node.js** (versión 18 o superior recomendada)  
  https://nodejs.org/

---

## 📦 Instalación

```bash
npm install
```

```bash
npx playwright install
```

---

## 🛠️ Configuración

Editá los siguientes valores en el script `mercadolibre-departamentos-scrap.ts`:

```ts
const ciudad;                      
const PRECIO_MAXIMO_TOTAL;            
const m2Min;                              
const PALABRAS_PROHIBIDAS = [];
```

---

## 🚀 Ejecución

Para correr el scraper:

```bash
npx ts-node mercadolibre-departamentos-scrap.ts
```

> Se abrirá un navegador Chromium y navegará automáticamente por las páginas de resultados, guardando el listado filtrado.

El resultado se guardará en un archivo con nombre como:

```
palermo_06-05-2025.txt
```

---

## 📁 Estructura de salida

Cada archivo generado contiene:

```
1. U$D 80000 | 75 m² cubiertos => U$D 1067 por m² cubierto
https://inmuebles.mercadolibre.com.ar/...

------------------------------------------------------
```

---

## ✅ Qué filtra automáticamente

- Publicaciones que contengan palabras **prohibidas** en el título.
- Publicaciones con **menos de X m²**.
- Publicaciones con **precio mayor al definido**.

---

## 🧪 Notas adicionales

- El navegador está en modo `headless: false` para que puedas ver lo que hace. Podés cambiarlo a `true` si querés que corra en segundo plano.
- El script avanza por las páginas automáticamente hasta que no encuentra más resultados.
- Solo se guardan publicaciones **válidas** y completas.

---

## 📄 Licencia

Este proyecto no tiene licencia. Usalo, adaptalo y compartilo con crédito si querés.