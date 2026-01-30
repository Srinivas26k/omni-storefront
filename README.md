# Omni Storefront

A lightweight, customizable, and "WhatsApp-first" storefront component for React. Perfect for small businesses, restaurants, gyms, or any service that wants to capture orders/leads and redirect them to WhatsApp.

![Version](https://img.shields.io/npm/v/omni-storefront)
![License](https://img.shields.io/npm/l/omni-storefront)

## Features

- 📱 **WhatsApp Integration**: Seamlessly redirects orders/inquiries to WhatsApp.
- 🛒 **Built-in Cart**: Full shopping cart logic (add, remove, update quantities).
- 🎨 **Fully Customizable**: Use simplified "receipt" mode or provide your own message formatter.
- 🧩 **Modular**: Includes a standalone `WhatsAppWrapper` for simple buttons.
- ⚡ **Lightweight**: Built with modern React and Tailwind CSS.
- 🔒 **Type-Safe**: Full TypeScript support.

## Installation

```bash
npm install omni-storefront
# or
yarn add omni-storefront
```

## Usage

### 1. The Full Storefront

The `OmniStorefront` component renders a complete catalog and handling cart logic.

```tsx
import OmniStorefront, { StoreConfig, CartItem } from 'omni-storefront';

const MY_STORE_CONFIG: StoreConfig = {
  name: "My Awesome Store",
  whatsappNumber: "1234567890", // No '+' symbol
  currency: "$",
  heroImage: "https://example.com/hero.jpg",
  themeColor: "#2563EB",
  categories: ["Products", "Services"],
  menu: [
    { 
      id: 1, 
      name: "Product A", 
      price: 100, 
      category: "Products", 
      image: "...",
      description: "Great product."
    }
  ]
};

function App() {
  return (
    <OmniStorefront 
      config={MY_STORE_CONFIG} 
      // Optional: Customize the WhatsApp message
      messageFormatter={(cart, total, currency) => {
        return `Hi! getting ${cart.length} items. Total: ${currency}${total}`;
      }}
    />
  );
}
```

### 2. The Simple Wrapper

If you just need a button that opens WhatsApp with a pre-filled message:

```tsx
import { WhatsAppWrapper } from 'omni-storefront';

// Default style button
<WhatsAppWrapper 
  phoneNumber="1234567890" 
  message="I'm interested!" 
  defaultStyle 
/>

// Wrap your own custom button/component
<WhatsAppWrapper phoneNumber="1234567890" message="I'm interested!">
  <button className="my-btn">Contact Us</button>
</WhatsAppWrapper>
```

## Utilities

We also export helpful utilities:

```tsx
import { formatWhatsAppUrl } from 'omni-storefront';

const url = formatWhatsAppUrl("1234567890", "Hello there!");
// Returns: https://wa.me/1234567890?text=Hello%20there!
```

## License

MIT
