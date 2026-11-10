# MercadoLibre Apartment Scraper

Playwright script that goes through MercadoLibre's "apartments for sale" listings for a neighborhood, filters them and writes the results sorted by price per square meter.

## Filters

- Maximum total price (USD).
- Minimum covered square meters.
- Excluded keywords in the title (garage, office, studio apartment, rental, etc.).

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npx ts-node mercadolibre-departamentos-scrap.ts
```

The search can be configured with environment variables:

| Variable | Default | Description |
| --- | --- | --- |
| `CITY` | `palermo` | Neighborhood/city slug used in the MercadoLibre URL |
| `MAX_PRICE_USD` | `150000` | Maximum total price |
| `MIN_M2` | `40` | Minimum covered area |
| `HEADLESS` | `false` | Set to `true` to run the browser without a window |

Example:

```bash
CITY=belgrano MAX_PRICE_USD=120000 MIN_M2=50 npx ts-node mercadolibre-departamentos-scrap.ts
```

A Chromium window opens and the script pages through the results until there are no more.

## Output

Results are saved to `<city>_<dd-mm-yyyy>.txt`, sorted by price per square meter:

```
1. U$D 80000 | 75 m² cubiertos => U$D 1067 por m² cubierto
https://inmuebles.mercadolibre.com.ar/...
```
