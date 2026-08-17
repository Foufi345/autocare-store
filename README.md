# Yacine Lubrifiants Webstore

A modern, responsive e-commerce and booking platform for Yacine Lubrifiants, built with Vue 3, Vite, Tailwind CSS, Pinia, and Supabase.

## Features

- **E-Commerce Shop**: Browse and filter products by category, vehicle compatibility, and price.
- **Service Booking**: Allow customers to book service appointments (e.g., oil changes, maintenance) online.
- **Cart & Checkout**: A streamlined checkout process with dynamic cart management.
- **Admin Dashboard**: A secure, authenticated backend to manage products, categories, orders, bookings, promo codes, and site settings.
- **Realtime Sync**: Orders and Bookings appear in the Admin Dashboard instantly via Supabase Realtime without needing a refresh.
- **Secure by Default**: Powered by Supabase Authentication and robust PostgreSQL Row Level Security (RLS) policies.

## Brand Guidelines

The project was rebranded to **Yacine Lubrifiants** (formerly Yacine Autox), positioning as a premium auto parts, battery, and express oil-change shop.

- **Primary Color (Gold)**: `#FFB800` (Used for accents, buttons, glowing borders).
- **Secondary Color (Silver)**: `#C0C0C0` (Used for secondary elements, extracted from the metallic silver logo).
- **Dark Base**: `#0A0B0D` (Used for main background, with elevated surfaces at `#141519` and `#1C1D21`).
- **Typography**: 
  - **Latin**: Outfit (headings) & Inter (body).
  - **Arabic**: Tajawal (headings) & IBM Plex Sans Arabic (body).
- **Tagline**: Vidange Huile Moteur & Accessoires Auto - Blida, Algérie.

## Tech Stack

- **Frontend Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Pinia
- **Routing**: Vue Router
- **Backend & Database**: Supabase (PostgreSQL, Auth, Storage, Realtime)

## Architecture

This project is built on a fully relational, scalable database using **Supabase**.
The frontend interacts directly with the Supabase API. Data integrity and security are strictly enforced at the database level via Row Level Security (RLS) and custom PL/pgSQL functions.

## Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn
- A Supabase Project (Create one for free at [supabase.com](https://supabase.com))

### 1. Database Setup (New Supabase Project)

You can provision your new Supabase database either via the Supabase Dashboard SQL Editor or using the Supabase CLI.

#### Option A: Supabase Dashboard SQL Editor (Recommended & Fastest)
1. Open your new Supabase Project Dashboard and navigate to the **SQL Editor** tab.
2. Open and run the migrations in order:
   - `supabase/migrations/20240724013009_initial_schema.sql` (Creates all tables, RLS policies, triggers, and functions)
   - `supabase/migrations/20260724160200_add_cloudinary_support.sql` (Adds `public_id` column to `product_images`)
3. *(Optional for testing)* Run `supabase/seed.sql` to populate temporary test data for verifying storefront and admin views end-to-end.

#### Option B: Supabase CLI
If using the Supabase CLI with your linked project:
```bash
npx supabase link --project-ref <YOUR_NEW_PROJECT_REF>
npx supabase db push
```

### 2. Edge Functions Deployment

Deploy the Cloudinary Edge Functions to your Supabase project:
```bash
npx supabase functions deploy cloudinary-sign --no-verify-jwt
npx supabase functions deploy cloudinary-delete --no-verify-jwt
```
And set the required Cloudinary environment secret in your Supabase project:
```bash
npx supabase secrets set CLOUDINARY_API_SECRET=your_cloudinary_api_secret VITE_CLOUDINARY_API_KEY=your_cloudinary_api_key VITE_CLOUDINARY_CLOUD_NAME=da5mmg3su
```

### 3. Environment Variables Configuration

Copy `.env.example` to `.env` (or `.env.local`):

```bash
cp .env.example .env
```

Fill in the variables with your new Supabase project credentials (found in **Project Settings -> API** in the Supabase Dashboard):

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://<your-new-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-new-project-anon-key>

# Cloudinary Configuration
VITE_CLOUDINARY_CLOUD_NAME=da5mmg3su
VITE_CLOUDINARY_UPLOAD_PRESET=yacine-autox-pictures
```

**⚠️ IMPORTANT**: Never expose your Supabase `service_role` key in frontend environment variables.

### 4. Installation

Install project dependencies:

```bash
npm install
```

### 5. Running the Development Server

Start the Vite development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Admin Dashboard & First User Setup

The Admin Dashboard is accessible at `/admin`.

### Creating the First Administrator

1. Open your **Supabase Dashboard** -> **Authentication** -> **Users**.
2. Click **Add User** -> **Create User** or **Invite User** with your admin email and password.
3. Once created, the database trigger `on_auth_user_created` automatically provisions a row with `super_admin` role in `public.profiles`.
4. Log into `/admin` using your email and password.

## Project Structure

```
├── public/                 # Static assets
├── src/
│   ├── assets/             # Global CSS and images
│   ├── components/         # Reusable Vue components (UI elements, cards, forms)
│   ├── layouts/            # Layout wrappers (Public vs Admin)
│   ├── lib/                # Library initializations (e.g., supabase.js)
│   ├── router/             # Vue Router configuration and navigation guards
│   ├── stores/             # Pinia state management (cart, auth, toast)
│   ├── views/              # Page-level components
│   │   ├── admin/          # Admin Dashboard views
│   │   └── ...             # Public facing views
│   ├── App.vue             # Root component
│   └── main.js             # Entry point
├── supabase/
│   └── migrations/         # SQL definitions and seed data
└── tailwind.config.js      # Tailwind CSS configuration
```
