export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
}

export type UserRole = 'admin' | 'customer' | null;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
