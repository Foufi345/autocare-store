# Yacine Autox - Dual-Purpose Automotive Website

A modern, professional website for Yacine Autox, combining an e-commerce platform for car accessories with a service booking portal for automotive maintenance.

## 🚀 Features

### E-Commerce System
- **Product Catalog**: Browse 500+ premium car accessories
- **Advanced Filtering**: Filter by category, make, model, year, and price range
- **Smart Search**: Real-time product search functionality
- **Shopping Cart**: Full cart management with quantity controls
- **Responsive Grid**: Beautiful product cards with hover effects

### Service Booking System
- **Oil Change Services**: Multiple service packages (Basic, Synthetic, Full Service)
- **Interactive Booking Form**: Schedule appointments with date/time picker
- **Vehicle Details**: Capture car make, model, year, and license plate
- **Location Integration**: Google Maps integration showing shop location
- **Opening Hours Display**: Clear visibility of business hours

### User Experience
- **Mobile-First Design**: Fully responsive across all devices
- **Dark Mode Theme**: Professional automotive aesthetic with logo-derived colors
- **Smooth Animations**: Micro-interactions and transitions throughout
- **Fast Performance**: Optimized Vue.js SPA with lazy-loaded routes
- **SEO Optimized**: Proper meta tags, headings, and semantic HTML

## 🎨 Design System

### Color Palette (Logo-Derived)
- **Primary Red/Orange**: `#E63946` - CTAs, highlights, and important elements
- **Secondary Silver/Gray**: `#A8A9AD` - Borders, subtle accents
- **Dark Background**: `#0F0F0F`, `#1A1A1A`, `#2A2A2A` - Premium dark theme

### Typography
- **Headings**: Outfit (Google Fonts)
- **Body**: Inter (Google Fonts)

## 🛠️ Tech Stack

- **Frontend Framework**: Vue.js 3 (Composition API)
- **Routing**: Vue Router 4 (SPA with lazy loading)
- **State Management**: Pinia
- **Styling**: Tailwind CSS 3
- **Build Tool**: Vite
- **Development**: Hot Module Replacement (HMR)

## 📂 Project Structure

```
yacine-autox-webstore/
├── src/
│   ├── assets/
│   │   ├── logo.png
│   │   └── main.css (Tailwind styles)
│   ├── components/
│   │   ├── NavBar.vue
│   │   ├── Footer.vue
│   │   ├── ProductCard.vue
│   │   └── ServiceBookingForm.vue
│   ├── views/
│   │   ├── HomeView.vue
│   │   ├── ShopView.vue
│   │   ├── ServicesView.vue
│   │   ├── CartView.vue
│   │   ├── AboutView.vue
│   │   └── ContactView.vue
│   ├── router/
│   │   └── index.js
│   ├── stores/
│   │   └── cart.js
│   ├── App.vue
│   └── main.js
├── public/
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd yacine-autox-webstore
```

2. Install dependencies
```bash
npm install
```

3. Start development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## 📱 Pages

### Home (`/`)
- Hero section with dual CTAs
- Feature highlights
- Category showcase
- Stats display
- Call-to-action sections

### Shop (`/shop`)
- Product grid with filters
- Search functionality
- Category filtering
- Price range slider
- Sort options
- Add to cart

### Services (`/services`)
- Service packages display
- Location & hours information
- Google Maps integration
- Booking form with:
  - Service selection
  - Personal information
  - Date/time picker
  - Vehicle details
  - Additional notes

### Cart (`/cart`)
- Cart items list
- Quantity controls
- Order summary with tax calculation
- Promo code field
- Checkout CTA

### About (`/about`)
- Company story
- Mission statement
- Core values
- Team members

### Contact (`/contact`)
- Contact form
- Business information
- Google Maps
- Social media links

## 🎯 Key Components

### NavBar
- Responsive navigation
- Mobile menu toggle
- Cart icon with item count
- Active route highlighting

### ProductCard
- Product image/emoji
- Rating display
- Price
- Add to cart button
- Hover effects

### ServiceBookingForm
- Multi-step form validation
- Date/time selection
- Vehicle information capture
- Success state animation
- API endpoint ready

### Footer
- Quick links
- Contact information
- Opening hours
- Social media links
- Legal links

## 🔧 Customization

### Colors
Edit `tailwind.config.js` to modify the color palette:
```javascript
theme: {
  extend: {
    colors: {
      primary: {...},
      secondary: {...},
      dark: {...}
    }
  }
}
```

### Products
Update the products array in `src/views/ShopView.vue` to add/modify products.

### Services
Modify the services array in `src/views/ServicesView.vue` to change service offerings.

## 📊 Features Roadmap

- [ ] Backend API integration
- [ ] User authentication
- [ ] Order processing
- [ ] Payment gateway integration
- [ ] Admin dashboard
- [ ] Real-time availability checking
- [ ] Email notifications
- [ ] Customer reviews
- [ ] Wishlist functionality
- [ ] Multi-language support

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 📞 Contact

**Yacine Autox**
- Address: N29, Bouinan
- Phone: +213 540 567 890
- Email: info@yacineautox.com
- Hours: Sun-Thu 9AM-6PM, Fri 9AM-11AM

---

Built with ❤️ using Vue.js and Tailwind CSS
