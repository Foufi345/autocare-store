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

### 1. Database Setup

You need to provision your Supabase database using the included SQL migration.

1. Open your Supabase Dashboard and go to the **SQL Editor**.
2. Copy the contents of `supabase/migrations/20240724013009_initial_schema.sql`.
3. Paste and run the SQL script. This will:
   - Create all necessary tables (`products`, `orders`, `profiles`, etc.)
   - Set up Row Level Security (RLS) policies
   - Insert some initial seed data.

### 2. Environment Variables

Create a `.env.local` file in the root of the project by copying `.env.example`:

```bash
cp .env.example .env.local
```

Fill in the variables with your Supabase project credentials (found in Project Settings -> API):

```env
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

**⚠️ IMPORTANT**: Never expose the Supabase `service_role` key in your frontend environment variables.

### 3. Installation

Install the project dependencies:

```bash
npm install
```

### 4. Running the Development Server

Start the Vite development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Admin Dashboard

The Admin Dashboard is accessible at `/admin`.

### Creating the First Admin

Because the app strictly relies on RLS and avoids using the `service_role` key on the frontend, you cannot create the first administrator from the web UI.

1. Go to your **Supabase Dashboard** -> **Authentication** -> **Users**.
2. Click **Add User** -> **Invite User** (or manually create one).
3. Once the user is created and they log in for the first time, a row is automatically generated in the `profiles` table.
4. Go to the **Supabase Dashboard** -> **Table Editor** -> `profiles`.
5. Find the user row and change their `role` from `customer` to `super_admin`.

They can now log into `/admin` and fully manage the platform, including promoting other users.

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
