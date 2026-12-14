# Every Time Zones

A visual time zone converter for comparing local times and finding meeting hours.

Production domain: https://everytimezones.com

## Develop

```bash
npm install
npm run dev
```

## Analytics

Google Analytics 4 stays off until a Measurement ID is provided.

Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in the Vercel project environment variables. Do not commit a tracking ID.

## Deploy

Import the repository into Vercel. The production domain is `everytimezones.com`.

```bash
npm run build
```
