# Himal Suppliers — Billing System 🇳🇵

A modern, premium billing and invoicing web application built for **Himal Suppliers, Nepal**. Features 13% VAT calculation, Nepali (Bikram Sambat) date support, customer management, and beautiful dark/light themes.

![Billing System](logo.png)

## ✨ Features

- **Invoice Management** — Create, edit, preview, print, and delete invoices
- **13% VAT Calculation** — Automatic Nepal VAT computation
- **Nepali Date (BS)** — Bidirectional AD ↔ BS date conversion  
- **Customer Management** — Save, edit, search, and auto-complete customer details
- **Dashboard** — Real-time statistics with total invoices, revenue, VAT collected, and monthly overview
- **Print-Ready Invoices** — Professional invoice layout with company branding
- **Dark & Light Themes** — Premium glassmorphism UI with smooth theme toggle
- **Responsive Design** — Works beautifully on desktop, tablet, and mobile
- **Local Storage** — All data persists in browser localStorage
- **Multi-Tab Sync** — Real-time data sync across browser tabs
- **Amount in Words** — Nepali numbering system (Crore, Lakh, Thousand)
- **Search & Filter** — Quick search across invoices and customers

## 🚀 Live Demo

Visit the live app: [https://muhamadhanjla01.github.io/Bill/](https://muhamadhanjla01.github.io/Bill/)

## 🛠️ Tech Stack

- **HTML5** — Semantic markup with accessibility
- **CSS3** — Custom properties, glassmorphism, responsive grid, animations
- **Vanilla JavaScript** — No frameworks, pure ES6+ with IIFE module pattern
- **nepali-date-converter** — AD ↔ BS date conversion library (CDN)
- **Google Fonts** — Inter & Outfit typefaces

## 📦 Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/MuhamadHanjla01/Bill.git
   ```

2. Open `index.html` in your browser, or serve with any static server:
   ```bash
   # Using Python
   python -m http.server 8080

   # Using Node.js
   npx serve .
   ```

3. Start creating invoices! 🎉

## 📁 Project Structure

```
Bill/
├── index.html      # Main HTML with all views (dashboard, invoices, customers, profile)
├── style.css       # Complete styling with dark/light themes & responsive design
├── app.js          # Application logic — CRUD, VAT calc, date conversion, autocomplete
├── logo.png        # Company logo
└── .gitignore      # Git ignore rules
```

## 🎨 Screenshots

### Dashboard
Premium neumorphic stat cards with pastel gradients showing total invoices, revenue, VAT collected, and monthly stats.

### Invoice Creation
Full-featured form with customer autocomplete, item management, automatic calculations, and discount support.

### Invoice Preview & Print
Professional invoice layout with company branding, itemized table, amount in words, and signature line.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Hanjla** — Built with ❤️ in Nepal
