# Bright Spark Directory

# MASTER SYSTEM PROMPT: IQRA DIRECTORY - FULL STACK WEB APP

## 1. PROJECT OVERVIEW

Build a high-end, production-ready Full-Stack B2B Software and AI Tool Directory named **"Iqra Directory"**. The web application must feature modern motion graphics, high-contrast dark-mode aesthetics, dynamic search/filtering, Google Sign-In, Razorpay payment processing, vendor submission forms, and a secure Admin Panel.

---

## 2. DESIGN & THEME SPECIFICATIONS (DARK HIGH-CONTRAST)

Strictly enforce the following color palette and typography across all UI components:

- **Background Color**: Pure Deep Black (`#070707`)
- **Card Background**: Dark Grey (`#121212` / `#1A1A1A`)
- **Primary Accent Color**: Electric Bright Yellow (`#FFD700`)
- **Text Colors**:
  - Primary Text: Pure White (`#FFFFFF`) for max readability.
  - Secondary Text: Light Muted Grey (`#A0A0A0`).
- **Primary Action Buttons**: Bright Yellow (`#FFD700`) background with Bold Black (`#000000`) text and `8px` border radius.
- **Input Fields**: Dark Grey (`#1E1E1E`) background, white text, and `#FFD700` glowing focused border.
- **Typography**: Inter or Montserrat font family.

---

## 3. MOTION GRAPHICS & UI/UX REQUIREMENTS

- **Smooth Animations**:
  - Cards must use stagger fade-in and slide-up animations on load.
  - Subtle yellow glow/shimmer sweep effect on featured tool cards.
  - Hover states for buttons: Slight scale-up (`1.02x`) with smooth spring transitions.
- **Responsive Layout**: Desktop layout should center main content within a maximum width of `1200px` with ample padding.

---

## 4. CORE FEATURES & LOGIC

### A. Data Architecture (`Tool` Model)

Each tool document/object must contain:

- `id` (String)
- `name` (String)
- `shortDescription` (String)
- `fullDescription` (String)
- `category` (String: e.g., 'B2B Automation', 'AI Media', 'Marketing', 'SEO', 'Developer Tools')
- `websiteUrl` (String)
- `logoUrl` (String)
- `isVerified` (Boolean, default: `false`)
- `status` (String: `'pending'`, `'approved'`, `'rejected'`)
- `pros` (List of Strings, minimum 2)
- `cons` (List of Strings, minimum 2)
- `createdAt` (Timestamp/DateTime)

---

### B. Smart Search & Category Filtering

1. **Search Bar**: A sticky header input field that dynamically filters tools by tool name and description on every keystroke.
2. **Category Chips**: A horizontal scrolling chip list (`All`, `B2B Automation`, `AI Media`, `Marketing`, `SEO`, etc.).
   - Selected Chip: Solid Yellow (`#FFD700`) background with Black text.
   - Unselected Chips: Dark grey background with White text and subtle border.

---

### C. Authentication & Strict Admin Security Guard

1. **Google Sign-In**: Integrate OAuth via Firebase Auth / Supabase Auth.
2. **Admin Panel Access Guard**:
   - Strictly check the current logged-in user's email address.
   - **ONLY allow access if email strictly equals `tasters1b1@gmail.com`**.
   - If any other user attempts to open `/admin` or click Admin Dashboard, block access immediately and display a glowing yellow notification: _"Access Denied: Restricted Admin Privileges."_

---

### D. Vendor Tool Submission & Razorpay Integration

1. **Vendor Submission Form (`/submit-tool`)**:
   - Fields: Tool Name, Website URL, Category Dropdown, Logo Image URL, Short Description, Full Description.
   - Submitting the form creates a Firestore/Database entry with status set to `'pending'` and `isVerified = false`.
2. **Razorpay "Fast-Track & Verification" Flow**:
   - Optionally allow vendors to fast-track approval for ₹4,000 / $49.
   - Trigger Razorpay Web SDK popup with the Yellow (`#FFD700`) brand theme.
   - On successful Razorpay payment callback:
     - Automatically update the tool in the database: set `isVerified = true` and `status = 'approved'`.
     - Display a success banner: _"Payment Successful! Your tool is now Verified and Live."_

---

### E. Admin Control Panel (`/admin`) - Reserved for `tasters1b1@gmail.com`

Provide a dashboard displaying:

- **Pending Tools Table**: List all submissions where `status == 'pending'`.
- **Quick Action Buttons**:
  - **Approve**: Sets `status = 'approved'`.
  - **Verify**: Toggles `isVerified = true` (attaches the yellow verified check badge).
  - **Reject/Delete**: Sets `status = 'rejected'` or removes from database.

---

## 5. STEP-BY-STEP IMPLEMENTATION INSTRUCTIONS FOR AI

Execute the build in these exact logical steps:

1. **Setup Foundation**: Configure theme colors, dark mode CSS variables, global font configurations, and component routing setup.
2. **Database & Auth Setup**: Configure Firebase / Supabase client, setup Google OAuth provider, and write auth state hooks.
3. **Build Core Components**:
   - Navbar with Logo, Google Login Button, Submit Tool button, and conditional Admin link (visible only to `tasters1b1@gmail.com`).
   - Hero Section with smart search bar and category filter chips.
   - Tool Card Component with animated hover effects and yellow "Get Deal" action button.
4. **Implement Interactive Views**:
   - Tool Detail Page (`/tool/:id`) displaying pros/cons, verified badge, logo, and external deal button.
   - Vendor Submission Form page with field validation.
5. **Implement Razorpay Web Payment Service**: Integrate SDK payment triggers for fast-track tool verification.
6. **Implement Guarded Admin Dashboard**: Create the admin panel screen with approval/rejection logic strictly bound to `tasters1b1@gmail.com`.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://iqra-shine-hub.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e96b2840-8c16-4d89-8f50-a0e901669c0a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
