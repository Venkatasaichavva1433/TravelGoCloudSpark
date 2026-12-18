# TravelGo

A responsive travel discovery website built with React and Vite.

## Features

- Indian destination search and filtering, with route search from the Explore page
- Bus, train and flight demo availability, including bus, aircraft and train-compartment berth maps, train coaches, flight cabin classes, bus types, flight seat preferences, booking confirmation and downloadable TravelGo tickets
- Login-gated demo bookings, destination restaurant searches that open current Google Maps listings, and sample IPL/PKL match selection with stadium stand seat maps
- Optional, browser-only device location updates on bus and train demo tickets; location is not transmitted or stored
- Hotel listings, bookings and travel guidance
- Nearby OpenStreetMap results for any searched destination, location search and GPS lookup
- Server-authenticated admin portal at `/admin` for managing bus, train, flight and hotel listings
- Responsive navigation, demo traveller login, saved destinations and checklists

Traveller accounts, demo bookings, saved destinations, checklists and administrator inventory are stored in PostgreSQL. Passwords are hashed on the server and sessions use HTTP-only cookies. Booking and sports flows remain demonstrations: they do not collect payment or make real reservations. Transport and hotel availability is sample data unless entered by an administrator. Sports listings are not live fixtures or ticket inventory. Restaurant searches leave TravelGo and open Google Maps. Device location requires explicit browser permission, stays in the current page session, and is not shared with contacts or operators.

## Deploy to Render

1. Push this repository to GitHub and choose **New → Blueprint** in Render.
2. Select the repository and review the resources in `render.yaml`. The Blueprint creates the Node web service and PostgreSQL database.
3. When prompted, set `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Use a unique password of at least 12 characters; keep it in Render environment settings, never in source control.
4. Choose the PostgreSQL plan that suits your needs, review Render's current pricing and limitations, and deploy. The free PostgreSQL plan expires after 30 days and is not appropriate for durable production data.

The app's `/api/health` endpoint is the Render health check. Database tables are created idempotently when the service starts. Render generates `SESSION_SECRET` and supplies the internal `DATABASE_URL`.

## Deploy to Vercel

The Vercel deployment serves the Vite frontend from `dist` and handles `/api/*` with a serverless function. Configure these environment variables in the Vercel project:

- `DATABASE_URL`, `POSTGRES_URL`, or `DATABASE_URL_UNPOOLED`: a PostgreSQL connection string from a hosted database provider. The API checks them in that order; prefer the pooled `POSTGRES_URL` when provided by Neon.
- `SESSION_SECRET`: a private random secret of at least 32 characters.
- `DATABASE_SSL=true` only if your PostgreSQL provider requires TLS and its connection string does not already specify SSL.

The API creates the required application tables on its first request. Set the database URL and session secret for the Production environment and redeploy if either is changed. Login and registration return a clear service-configuration error until the database and session secret are set. No Render service is required.

## Local development

```powershell
npm install
Copy-Item .env.example .env
# Edit .env to use a local PostgreSQL database and private development credentials.
npm run dev
```

Vite proxies `/api` requests to the local Express server. The API requires a reachable PostgreSQL database, `DATABASE_URL`, and `SESSION_SECRET`.

## AWS integration

The existing Express API is also the AWS integration layer. It never sends AWS credentials to the browser.

- Set `AWS_REGION=ap-southeast-2`.
- Set `AWS_DYNAMODB_TABLE=TravelGo`. The existing table uses `id` as its partition key.
- Set `AWS_SNS_TOPIC_ARN=arn:aws:sns:ap-southeast-2:568382903400:TravelGoNotifications`.
- Set `AWS_ROLE_ARN=arn:aws:iam::568382903400:role/<existing-Vercel-OIDC-role>` after creating a dedicated Vercel OIDC role.

AWS writes are mirrors of the existing application operations: traveller registration, login metadata, preferences, bookings, inventory and destinations are stored under prefixed `id` values such as `USER#...`, `BOOKING#...`, `INVENTORY#...` and `DESTINATION#...`. SNS publishes a booking confirmation after a booking is saved.

Do not put `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` in Vite variables or committed files. For Vercel, configure an AWS IAM OIDC role and use `VERCEL_OIDC_TOKEN` as the workload identity. For EC2, attach an IAM instance role instead of adding credentials. The current EC2 instance is not required for Vercel deployment.

## Production build and start

```powershell
npm run build
npm start
```

`npm start` serves both the built frontend and API on the port provided by Render.

Existing browser-only demo accounts, bookings and inventory are not imported automatically. Create traveller accounts and administrator listings after deployment. Guest favorites and checklists remain browser-specific and do not migrate into an account automatically.
