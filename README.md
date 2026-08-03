# 🚗 TCO Calculator — Total Cost of Ownership for Indian Cars

> **Don't just see the sticker price — know the true cost.**

A beautiful, real-time **Total Cost of Ownership (TCO) calculator** built for Indian car buyers. See every hidden cost over 5 years — depreciation, fuel, EMI, insurance, and maintenance — all visualised with interactive charts.

**Live Demo** → _Coming soon on Vercel_

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🧮 **5-Year TCO Breakdown** | Full cost analysis across depreciation, fuel, EMI interest, insurance & maintenance |
| ⚖️ **Compare Any Two Cars** | Side-by-side head-to-head cost comparison with shared parameters |
| 📊 **Interactive Charts** | Donut chart (cost composition) + stacked bar chart (year-by-year trend) |
| 📄 **Export PDF Report** | Download a professional cost breakdown PDF to share |
| 🚗 **50+ Real Indian Cars** | Pre-loaded data for Maruti, Hyundai, Tata, Honda, Kia, Toyota, Mahindra & more |
| ⚡ **Live Calculations** | Every slider/dropdown updates results instantly — no page reload |
| 🔐 **OTP Authentication** | Phone/email OTP verification flow (dev mode shows code on-screen) |
| 🏠 **Landing Page** | Stunning animated home page with hero, features & how-it-works sections |
| 🌙 **Dark / Light Mode** | Smooth theme toggle with persistence across sessions |
| 📱 **Fully Responsive** | Works great on mobile, tablet, and desktop |

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Vanilla CSS (CSS Variables, Glassmorphism, Animations)
- **Charts:** [Recharts](https://recharts.org/)
- **PDF Export:** [jsPDF](https://github.com/parallax/jsPDF)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Fonts:** Inter + Outfit (Google Fonts)

---

## 🗂️ Project Structure

```
app/
├── page.tsx                  # 🏠 Landing page
├── layout.tsx                # Root layout + metadata
├── globals.css               # Design tokens + global styles
├── (auth)/
│   └── login/page.tsx        # 🔐 OTP login flow
├── (app)/
│   ├── layout.tsx            # Protected layout (auth guard)
│   └── calculator/page.tsx   # 🧮 TCO Calculator
├── components/
│   ├── HomePage.tsx          # Hero, features, CTA sections
│   ├── AuthFlow.tsx          # OTP authentication UI
│   ├── Navbar.tsx            # Shared navigation bar
│   ├── Footer.tsx            # Shared footer
│   ├── TCOCalculator.tsx     # Main calculator orchestrator
│   ├── InputPanel.tsx        # Vehicle & parameter inputs
│   ├── ResultsPanel.tsx      # Charts, metrics & breakdown
│   ├── CompareView.tsx       # Side-by-side comparison
│   ├── VehicleSelector.tsx   # Brand/Model/Variant dropdowns
│   ├── DonutChart.tsx        # Cost composition donut
│   ├── StackedBarChart.tsx   # Year-by-year stacked bar
│   ├── MetricCard.tsx        # Headline metric cards
│   └── ExportPDFButton.tsx   # PDF generation
└── lib/
    ├── auth.ts               # Auth state + OTP helpers
    ├── tco.ts                # TCO calculation engine
    └── carData.ts            # 50+ Indian car database
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repo
git clone https://github.com/TheShivamCodeX/TrueCarOwnership-Calculator.git
cd TrueCarOwnership-Calculator

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Copy `.env.local.example` to `.env.local` for production OTP configuration:

```bash
cp .env.local.example .env.local
```

---

## 🔐 OTP Authentication

The app includes a complete OTP authentication UI:

- **Development mode** — OTP code is shown on-screen for easy testing
- **Production ready** — Plug in [Twilio](https://www.twilio.com/), [Firebase Auth](https://firebase.google.com/docs/auth), or [SendGrid](https://sendgrid.com/) by updating `app/lib/auth.ts`

Auth state is stored in `localStorage` and persists across page refreshes.

---

## 📊 How TCO is Calculated

The calculator uses a 5-year ownership model with:

| Cost Component | Methodology |
|---------------|-------------|
| **Depreciation** | 20% / 15% / 12% / 10% / 8% per year of on-road price |
| **Fuel** | Monthly km × 12 × fuel price ÷ mileage |
| **Loan Interest** | Amortised EMI schedule (monthly compound) |
| **Insurance** | Decreases 5% per year (IDV reduction) |
| **Maintenance** | Increases 15% per year (vehicle ageing) |
| **Registration** | RTO % of ex-showroom + ₹5,000 fixed fees |

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/TheShivamCodeX/TrueCarOwnership-Calculator)

```bash
# Or via CLI
npm i -g vercel
vercel
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Shivam** — [@TheShivamCodeX](https://github.com/TheShivamCodeX)

---

<p align="center">Built with ❤️ for Indian car buyers</p>
