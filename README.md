# AutoCare — Car Service Centre Platform

Single-vendor car service centre web platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Modules
- **Website (`/`)**: Public landing page and service overview.
- **Service Slot Booking (`/book`)**: Customer appointment & bay slot scheduling.
- **Job Card Management (`/job-cards`)**: Vehicle intake, diagnostics, technician assignment, and repair tracking.
- **Customer CRM (`/crm`)**: Customer profiles, vehicle records, and service history.
- **AI Chatbot (`ChatbotWidget`)**: Assistant for bookings, job card status, and service inquiries.

## Getting Started

1. Add your Supabase credentials in `.env`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

2. Start the development server:
   ```bash
   npm run dev
   ```

