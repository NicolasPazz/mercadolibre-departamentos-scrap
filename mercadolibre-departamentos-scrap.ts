import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

type Publicacion = {
  link: string;
  precio: number;
  metrosCuadrados: number;
  precioPorM2: number;
};

// Search settings (override with environment variables)
const ciudad = process.env.CITY ?? 'palermo';
const PRECIO_MAXIMO_TOTAL = Number(process.env.MAX_PRICE_USD ?? 150000); // Precio máximo total en USD
const baseUrl = `https://inmuebles.mercadolibre.com.ar/departamentos/venta/${ciudad}_PriceRange_0USD-${PRECIO_MAXIMO_TOTAL}USD`;
const PALABRAS_PROHIBIDAS = ['cochera', 'garage', 'terreno', 'local', 'oficina', 'alquiler', 'alquilo', 'estados unidos', 'monoambiente', 'mono ambiente', '1 amb', '1 ambiente', 'mono', 'monoamb', 'profesional', 'consultorio', 'consultorios']; // Palabras prohibidas para filtrar publicaciones
const m2Min = Number(process.env.MIN_M2 ?? 40); // Metros cuadrados mínimos para filtrar
if (!Number.isFinite(PRECIO_MAXIMO_TOTAL) || PRECIO_MAXIMO_TOTAL <= 0 || !Number.isFinite(m2Min) || m2Min < 0) {
  console.error('MAX_PRICE_USD debe ser un número positivo y MIN_M2 un número no negativo.');
  process.exit(1);
}

// Obtener fecha actual para el nombre del archivo
const now = new Date();
const dia = String(now.getDate()).padStart(2, '0');
const mes = String(now.getMonth() + 1).padStart(2, '0');
const anio = now.getFullYear();
const nombreArchivo = `${ciudad}_${dia}-${mes}-${anio}.txt`;
const rutaArchivo = path.resolve(nombreArchivo);

// Inicializar archivo
fs.writeFileSync(rutaArchivo, '', 'utf8');

function logLinea(texto: string) {
  fs.appendFileSync(rutaArchivo, texto + '\n', 'utf8');
}

(async () => {
  const browser = await chromium.launch({ headless: process.env.HEADLESS === 'true' });
  try {
    const page = await browser.newPage();

    const publicaciones: Publicacion[] = [];
    let pagina = 0;

    while (true) {
      const offset = pagina === 0 ? '' : `_Desde_${pagina * 48 + 1}`;
      const url = `${baseUrl}${offset}`;
      console.log(`\nNavegando a: ${url}`);
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded' });
      } catch (error) {
        console.log(`Error al cargar ${url}: ${error}. Se guardan los resultados obtenidos.`);
        break;
      }

      const items = await page.$$('ol.ui-search-layout > li');
      if (items.length === 0) {
        console.log(`No se encontraron más resultados en la página ${pagina + 1}. Terminando.`);
        break;
      }

      for (const item of items) {
        let link: string | null = null;
        try {
          const titulo = await item.$eval('a.poly-component__title', el =>
            el.textContent?.toLowerCase() || ''
          ).catch(() => '');
       
          const extraText = await item.$eval('#\\:ru\\: > div:nth-child(2) > span:nth-child(1)', el =>
            el.textContent?.toLowerCase() || ''
          ).catch(() => '');
        
          if (PALABRAS_PROHIBIDAS.length > 0) {
            const textoCompleto = `${titulo} ${extraText}`;
            const contieneProhibida = PALABRAS_PROHIBIDAS.some(palabra =>
              textoCompleto.includes(palabra)
            );
            if (contieneProhibida) continue;
          }        

          link = await item.$eval('div.poly-card__content > h3 > a', el =>
            (el as HTMLAnchorElement).href
          ).catch(() => null);
          if (!link) continue;

          const precioStr = await item.$eval(
            'div.poly-component__price > div > span > span.andes-money-amount__fraction',
            el => el.textContent?.trim() || ''
          ).catch(() => null);
          if (!precioStr) throw new Error('No se pudo obtener el precio');

          const metrosStr = await item.$$eval(
            'div.poly-component__attributes-list > ul > li',
            (lis) => {
              const m2Item = lis.find(li => li.textContent?.includes('m²'));
              return m2Item ? m2Item.textContent?.trim() || '' : '';
            }
          ).catch(() => null);
          if (!metrosStr) throw new Error('No se pudo obtener los metros');

          const metrosLimpios = metrosStr.includes('-')
            ? metrosStr.split('-')[0].trim()
            : metrosStr;

          const precio = parseInt(precioStr.replace(/[^\d]/g, ''), 10);
          const metros = parseFloat(metrosLimpios.replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, ''));

          if (isNaN(precio) || isNaN(metros)) throw new Error('Datos inválidos');
          if (metros <= 0 || metros < m2Min) continue;

          publicaciones.push({
            link,
            precio,
            metrosCuadrados: metros,
            precioPorM2: Math.round(precio / metros),
          });
        } catch (error) {
          if (link) {
            const msg = `Error al procesar publicación: ${link}`;
            console.log(msg);
            logLinea(msg);
          }
          continue;
        }
      }

      pagina++;
    }

    publicaciones.sort((a, b) => a.precioPorM2 - b.precioPorM2);

    const total = publicaciones.length;
    logLinea(`\n${total} departamentos en venta en ${ciudad.replace(/-/g, ' ')} (hasta U$D ${PRECIO_MAXIMO_TOTAL}) ordenados por precio por m²:\n`);

    publicaciones.forEach((pub, i) => {
      const linea1 = `${i + 1}. U$D ${pub.precio} | ${pub.metrosCuadrados} m² cubiertos => U$D ${pub.precioPorM2} por m² cubierto`;
      const linea2 = pub.link;
      const separador = '------------------------------------------------------';

      logLinea(linea1);
      logLinea(linea2);
      logLinea(separador);
    });
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(`Error inesperado: ${error}`);
  process.exitCode = 1;
});

// npx ts-node mercadolibre-departamentos-scrap.ts