# PeerGig — University Freelance Marketplace
> **Where Campus Talent Meets Opportunity.**
> Pilot University: **University of Ibadan (UI), Nigeria**

PeerGig is a modern full-stack student freelance marketplace connecting talented university students with clients, businesses, and campus organizations.

---

## 🚀 Key Features

- **Single Unified Account**: Every user can both hire freelancers and offer gigs with a single profile.
- **Strict 3-Gig Limit**: Fair campus marketplace enforcement ensuring high quality services (max 3 gigs per student freelancer).
- **3-Tier Pricing Packages**: Basic, Standard, and Premium packages with custom delivery days, revisions, and feature checklists.
- **Student Verification System**:
  - **Method 1**: University email verification (`@ui.edu.ng`, `@stu.ui.edu.ng`).
  - **Method 2**: Manual document submission (Student ID card, course registration forms) for admin review.
  - **Purple Verified Badge** displayed across profiles, gigs, proposals, and chats.
- **Project Board & Proposals**: Clients can post projects with custom budgets (₦), and students can submit competitive proposals.
- **Order Lifecycle Management**: Order submission, revision requests, approvals, and star ratings.
- **Direct Peer Payment Policy**: Clear payment disclaimers throughout — PeerGig facilitates contracts and deliverables directly between students and clients without withholding escrow funds.
- **Admin Moderation Portal**: User management, verification queue, gig moderation, and platform statistics.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Backend / Database**: [Supabase](https://supabase.com/) (PostgreSQL with Row Level Security)
- **State Management**: React Context Store with hybrid Supabase sync + offline demo fallback

---

## 📦 Getting Started

### 1. Prerequisites
- Node.js 18.17+ or 20+ installed
- npm or yarn

### 2. Installation
```bash
# Clone or extract the project folder
cd peergig

# Install dependencies
npm install
```

### 3. Environment Setup
Rename or check `.env.local`:
```env
NEXT_PUBLIC_PILOT_UNIVERSITY="University of Ibadan"
NEXT_PUBLIC_PILOT_CODE="UI"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Supabase Credentials (optional for mock demo, required for live DB)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Database Setup (Supabase)
1. Go to your Supabase project's **SQL Editor**.
2. Open `supabase/migrations/20261107_init_peergig.sql`.
3. Copy all SQL statements and click **Run**. All tables, enums, RLS policies, and pilot UI data will be created automatically.

### 5. Running Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 6. Production Build
```bash
npm run build
npm start
```

---

## 📂 Project Structure

```
peergig/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── (auth)/               # Login & Signup pages
│   │   ├── admin/                # Admin Moderation Dashboard & queues
│   │   ├── dashboard/            # Freelancer & Client unified dashboard
│   │   │   ├── gigs/             # 6-step gig creation wizard & management
│   │   │   ├── messages/         # Real-time chat & custom offers
│   │   │   ├── orders/           # Order tracking, submission & revisions
│   │   │   ├── projects/         # Project postings & proposals
│   │   │   └── profile/          # Portfolio & user profile management
│   │   ├── explore/              # Gig search, category filters & sorting
│   │   ├── gig/[id]/             # Individual gig page with package comparison
│   │   ├── project/[id]/         # Project details & proposal submission
│   │   ├── profile/[username]/   # Public student freelancer profile
│   │   └── verify/               # Student verification portal
│   ├── components/               # Reusable UI & marketplace components
│   │   ├── gig-wizard/           # Step-by-step gig wizard
│   │   ├── layout/               # Navbar, Footer & Mobile Bottom Navigation
│   │   ├── marketplace/          # Gig cards, Project cards, Offer modals
│   │   └── ui/                   # Buttons, Badges, Modals, Inputs
│   └── lib/
│       ├── store/                # Marketplace React state store & mock DB
│       ├── supabase/             # Supabase client & connection helpers
│       ├── types.ts              # Full TypeScript schemas
│       └── utils.ts              # Formatting (NGN ₦), classes & helpers
├── supabase/
│   └── migrations/               # PostgreSQL schema, RLS policies & seeds
└── README.md
```

---

## 📄 License
MIT License. Built for University of Ibadan students.
