# TaxGEO Tracker

**Brand Visibility Monitor for AI Search Results**

A professional Next.js application that simulates and analyzes brand visibility in generative AI search results. Built with Google Gemini AI, comprehensive security features, and ready for production deployment.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)
![Security](https://img.shields.io/badge/Security-Enhanced-green)

---

## Features

### Core Functionality
- 🔍 **AI-Powered Analysis** - Uses Google Gemini to simulate realistic search results
- 📊 **Visual Dashboard** - Charts and stats for brand visibility tracking
- 📈 **Trend Analysis** - Track brand performance over time
- 💾 **Historical Tracking** - Automatic saving of all searches
- 📥 **CSV Export** - Export data for reporting and analysis
- 🔖 **Saved Queries** - Save and re-run important queries

### Security Features
- 🛡️ **Rate Limiting** - 10 requests per 15 minutes per IP
- 🎫 **Access Control** - 3 free requests, then access code required
- 🔐 **API Key Protection** - Secure environment variable management
- ✅ **Input Validation** - Comprehensive sanitization and validation
- 🔒 **Security Headers** - XSS, clickjacking, and MIME-type protection
- 👨‍💼 **Admin Controls** - Protected endpoints for access code management

---

## Screenshots

### Main Dashboard
![Dashboard](./screenshot/3/Screenshot%202025-10-26%20074247.png)

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript + JavaScript
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **AI:** Google Gemini API (gemini-2.0-flash-exp)
- **Icons:** Lucide React
- **Deployment:** Vercel-ready

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Google Gemini API key ([Get one here](https://aistudio.google.com/apikey))

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Kamvacodes2/taxgeo-tracker.git
   cd taxgeo-tracker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**

   Create `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ADMIN_SECRET_KEY=your_secure_admin_secret_here
   ```

   **Generate a strong admin secret:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Enable Gemini API:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com)
   - Enable the Generative Language API
   - Create a fresh API key (see TROUBLESHOOTING.md if issues)

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## Usage

### For End Users:

1. **Enter a search query** (e.g., "best tax consultants Johannesburg")
2. **Add brands to track** (default: PwC, Deloitte, KPMG, EY, BDO)
3. **Click "Analyze Brand Visibility"**
4. **View results:**
   - Brand visibility scores and positions
   - Visual charts (horizontal for many brands, vertical for few)
   - Detailed search results table with pagination
   - AI-generated insights

5. **Free Tier:** 3 requests included
6. **After 3 requests:** Enter an access code to continue
7. **Rate Limit:** Max 10 requests per 15 minutes

### For Administrators:

#### Generate Access Codes

```bash
curl -X POST http://localhost:3000/api/admin/grant-access \
  -H "Content-Type: application/json" \
  -d '{
    "adminKey": "YOUR_ADMIN_SECRET_KEY",
    "usesLimit": 50,
    "expiresInDays": 30
  }'
```

**Response:**
```json
{
  "success": true,
  "accessCode": "abc123xyz789",
  "usesLimit": 50,
  "expiresInDays": 30
}
```

Give the `accessCode` to users who need premium access.

#### View Statistics

```bash
curl http://localhost:3000/api/admin/grant-access \
  -H "x-admin-key: YOUR_ADMIN_SECRET_KEY"
```

---

## Project Structure

```
taxgeo-tracker/
├── app/
│   ├── api/
│   │   ├── analyze/route.js          # Main analysis endpoint
│   │   ├── validate-code/route.js    # Access code validation
│   │   └── admin/
│   │       └── grant-access/route.js # Admin endpoint
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Main page with access code UI
├── components/
│   ├── Dashboard.js                  # Results dashboard
│   ├── SearchForm.js                 # Search input form
│   ├── ResultsTable.js               # Paginated results table
│   ├── History.js                    # Search history view
│   ├── SavedQueries.js               # Saved queries manager
│   └── TrendChart.js                 # Trend visualization
├── lib/
│   ├── gemini.js                     # Gemini AI integration
│   ├── storage.js                    # LocalStorage utilities
│   ├── export.js                     # CSV export functions
│   ├── rateLimit.js                  # Rate limiting middleware
│   ├── accessControl.js              # Access code management
│   └── security.js                   # Security utilities
├── .env.local                        # Environment variables (gitignored)
├── .env.example                      # Environment template
├── SECURITY.md                       # Complete security docs
├── SECURITY_SUMMARY.md               # Quick security reference
├── TROUBLESHOOTING.md                # Gemini API troubleshooting
└── VERCEL_DEPLOY.md                  # Deployment guide
```

---

## Security

This application includes production-ready security features:

- ✅ Rate limiting (10 req/15min per IP)
- ✅ Access control (3 free, then code required)
- ✅ Input validation & sanitization
- ✅ Environment variable protection
- ✅ Security headers (XSS, MIME, clickjacking)
- ✅ Admin authentication

**See SECURITY.md for complete details.**

---

## Deployment

### Deploy to Vercel:

1. **Push to GitHub**
2. **Import to Vercel** ([vercel.com/new](https://vercel.com/new))
3. **Add environment variables in Vercel dashboard:**
   - `GEMINI_API_KEY`
   - `ADMIN_SECRET_KEY`
4. **Deploy!**

**See VERCEL_DEPLOY.md for step-by-step guide.**

---

## API Endpoints

### Public Endpoints

**POST /api/analyze**
- Analyze search query with brand tracking
- Rate limited: 10 req/15min
- Access control: 3 free requests
- Optional: `accessCode` in request body

**POST /api/validate-code**
- Validate and activate access code
- Rate limited: 10 req/15min

### Admin Endpoints

**POST /api/admin/grant-access**
- Generate new access codes (admin only)
- Auth: `adminKey` in request body

**GET /api/admin/grant-access**
- View access statistics (admin only)
- Auth: `x-admin-key` header

---

## Documentation

- **[SECURITY.md](./SECURITY.md)** - Complete security documentation
- **[SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md)** - Quick security reference
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Gemini API troubleshooting
- **[VERCEL_DEPLOY.md](./VERCEL_DEPLOY.md)** - Deployment guide

---

## Troubleshooting

### "API Key not found" Error
1. Enable Generative Language API in Google Cloud Console
2. Create a fresh API key AFTER enabling
3. Restart dev server after updating `.env.local`

**See TROUBLESHOOTING.md for detailed solutions.**

### "Model not found" Error
Use model: `gemini-2.0-flash-exp` (tested and working)

### Rate Limit Issues
- Wait 15 minutes for reset
- Check if multiple users share your IP
- Request access code for premium tier

---

## Future Improvements

- [ ] Persistent storage (Redis/Database)
- [ ] User authentication system
- [ ] Email notifications for access requests
- [ ] Advanced analytics dashboard
- [ ] CAPTCHA for bot protection
- [ ] Multi-language support

---

## Contributing

This is a portfolio project, but feedback and suggestions are welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## License

This project is open source and available for educational and portfolio purposes.

**Note:** Google Gemini API usage is subject to Google's terms and quota limits.

---

## Author

**Kamva**

- LinkedIn: [Mtika Kamva Soga](https://www.linkedin.com/in/mtika-kamva-soga-58547b291/)
- GitHub: [@Kamvacodes2](https://github.com/Kamvacodes2)

---

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Google Gemini API](https://ai.google.dev/gemini-api/docs)
- Charts by [Recharts](https://recharts.org/)
- Icons by [Lucide](https://lucide.dev/)

---

## Project Status

✅ **Production Ready** - Fully functional with security features

**Last Updated:** October 26, 2025

---

**Star ⭐ this repo if you find it useful!**
