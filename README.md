# BloodBridge — Backend

BloodBridge is a blood donation management platform that connects blood donors
with people who need blood. This repository contains the backend REST API built
with Node.js, Express.js, TypeScript, and MongoDB.

## 🚀 Features

- User authentication with Better Auth.
- JWT-based API authentication and verification.
- Role-based authorization (Admin, Donor, Volunteer).
- User profile management.
- Admin user management (block/unblock users and update roles).
- Blood donation request management.
- Donation status management (Pending, In Progress, Done, Canceled).
- Funding management and total funding calculation.
- Stripe Checkout payment integration.
- Stripe payment session verification.
- AI-powered blood donation chatbot.
- Protected routes and account status verification.
- Modular and maintainable backend architecture.

## 🛠️ Technologies Used

- Node.js
- Express.js
- TypeScript
- MongoDB
- Better Auth
- JWT (JSON Web Token)
- Zod
- Stripe
- Google Gemini API
- CORS
- dotenv

## 📁 Project Structure

```text
bloodbridge-server/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   ├── better-auth.ts
│   │   └── stripe.ts
│   ├── middlewares/
│   │   ├── verify-token.ts
│   │   ├── authorize-role.ts
│   │   ├── check-user-status.ts
│   │   └── load-current-user.ts
│   ├── modules/
│   │   ├── users/
│   │   ├── donation-requests/
│   │   ├── funding/
│   │   ├── payments/
│   │   ├── contact/
│   │   └── chatbot/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_SERVER_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd bloodbridge-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and add the following variables:

```env
PORT=5000
CLIENT_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=bloodbridge

BETTER_AUTH_URL=http://localhost:5000
BETTER_AUTH_SECRET=your_better_auth_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your own credentials. Never commit your
`.env` file or expose secret keys publicly.

### 5. Run the Development Server

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

## 📜 Available Scripts

| Command             | Description              |
| ------------------- | ------------------------ |
| `npm run dev`       | Start development server |
| `npm run build`     | Compile TypeScript       |
| `npm start`         | Start production server  |
| `npm run typecheck` | Check TypeScript errors  |

## 🔐 Authentication & Authorization

BloodBridge uses Better Auth with the MongoDB adapter for authentication.

JWT verification protects private API routes.

### User Roles

| Role      | Permissions                                             |
| --------- | ------------------------------------------------------- |
| Admin     | Manage users, donation requests, and platform resources |
| Donor     | Manage own profile and donation requests                |
| Volunteer | View all donation requests and update donation status   |

### Account Status

- `active` — User can access permitted features.
- `blocked` — User is restricted from protected actions.

## 🩸 Donation Request Status

- `pending`
- `inprogress`
- `done`
- `canceled`

New donation requests are created with the `pending` status by default.

## 💳 Payment Integration

Stripe Checkout is used to process funding payments.

The backend verifies successful Checkout Sessions before creating funding
records. Each successful payment is associated with the authenticated user.

## 🤖 AI Chatbot

The backend integrates Google Gemini API to provide basic information about:

- Blood donor eligibility
- Donation preparation
- Blood donation process
- Post-donation care

The chatbot provides general educational information and advises users to
consult healthcare professionals for personal medical advice.

## 🌐 API Base URL

```text
http://localhost:5000/api
```

## 🚀 Deployment

Before deploying:

1. Configure all required environment variables.
2. Set the production frontend URL in `CLIENT_URL`.
3. Configure the production Better Auth URL.
4. Build the TypeScript project.
5. Start the production server.
6. Verify API routes and authentication in production.

## 👨‍💻 Author

**Tarek Rahman**

- GitHub: https://github.com/tarekcodes62
- LinkedIn: https://linkedin.com/in/tarek-rahman1/
- Portfolio: https://tarek-rahman.vercel.app/
