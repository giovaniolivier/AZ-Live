export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  prixUnitaire: number;
  jpCode: string;
}

export interface ProductImage {
  id: string;
  url: string;
  createdAt?: string;
}

export interface ProductVendeur {
  id: number;
  nom: string;
  facebookPageName?: string;
}

export interface Product {
  id: string;
  name: string;
  image?: string;
  images?: ProductImage[];
  vendeur_id?: number;
  vendeur?: ProductVendeur;
  variants: ProductVariant[];
}

export type OrderStatus = 'JP capturé' | 'confirmé' | 'préparé' | 'en livraison' | 'livré' | 'annulé';
export type ChatStatus = 'En attente' | 'Confirmé' | 'Relancé x1' | 'Relancé x2' | 'Relancé x3' | 'Pas de réponse';
export type DeliveryStatus = 'au bureau' | 'en préparation' | 'assigné livreur' | 'en livraison' | 'livré';

export interface Order {
  id: string;
  jpCode: string;
  customerName: string;
  customerPhone: string;
  customerHandle: string;
  productId: string;
  productName: string;
  price: number;
  currency: string;
  orderTime: string;
  status: OrderStatus;
  isPriority: boolean;
  chatStatus: ChatStatus;
  chatMessage: string;
  remindersCount: number;
  deliveryStatus: DeliveryStatus;
  deliveryAddress: string;
  prefDeliveryDate: string;
  sentToDelivery: boolean;
  paymentType: 'À la livraison' | 'Mobile Money';
  isPaid: boolean;
  mobileMoneyScreenshot?: string;
  commentSnippet?: string;
  liveSessionId?: string;
}

export interface Collaborator {
  id: string;
  name: string;
  role: 'Commercial' | 'Modérateur' | 'Secrétaire' | 'Superviseur';
  avatar: string;
  phone: string;
  connectedPages: string[];
  stats: {
    claimsInputs: number;
    validatedPayments: number;
    ticketsPrinted: number;
  };
  isActive: boolean;
}

export interface LiveSession {
  id: string;
  title: string;
  date: string;
  status: 'Créé' | 'En cours' | 'Terminé';
  connectedPages?: string[];
  selectedProductIds?: string[];
  assignedCollaborator?: string;
  operateurId?: number | null;
  vendeurId?: number;
  totalOrders: number;
  revenue: number;
  orders: Order[];
}
