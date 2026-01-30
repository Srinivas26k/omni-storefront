export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description?: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface StoreConfig {
  name: string;
  whatsappNumber: string;
  currency: string;
  heroImage: string;
  themeColor: string; // Hex code for accent
  categories: string[];
  menu: MenuItem[];
}