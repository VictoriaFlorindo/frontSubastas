const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8080/api";

const fallbackAuctions = [
  {
    id: 1,
    title: "Joyeria Rosa",
    description: "Piezas verificadas con documentacion y seguro activo.",
    date: "2026-06-02",
    time: "18:30:00",
    status: "ABIERTA",
    category: "ORO",
    location: "Av. Santa Fe 1860, CABA",
    capacity: 80,
    coverImageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: 2,
    title: "Obras de arte",
    description: "Catalogo de pintura argentina y objetos de coleccion.",
    date: "2026-06-08",
    time: "19:00:00",
    status: "ABIERTA",
    category: "PLATA",
    location: "Calle 1345, Rosario",
    capacity: 80,
    coverImageUrl: "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1200&q=80"
  }
];

const fallbackProducts = [
  {
    id: 1,
    auctionId: 1,
    title: "Anillo Oval cut",
    description: "Anillo de oro blanco con piedra central corte oval y certificado de autenticidad.",
    basePrice: 5400,
    commission: 540,
    currentPrice: 5400,
    imageUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: 2,
    auctionId: 1,
    title: "Reloj de lujo Acero y Oro",
    description: "Reloj automatico con caja mixta, excelente estado y estuche original.",
    basePrice: 203400,
    commission: 1800,
    currentPrice: 203400,
    imageUrl: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: 3,
    auctionId: 2,
    title: "Oleo clasico de jardin",
    description: "Oleo sobre tela con marco original y peritaje incluido.",
    basePrice: 18200,
    commission: 950,
    currentPrice: 18200,
    imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80"
  }
];

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "No se pudo completar la operacion");
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export const api = {
  login: async (email, password) => {
    try {
      return await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    } catch {
      if (email === "demo@bidvault.com" && password === "123456") {
        return { id: 1, name: "Martina Aguila", email, documentNumber: "30123456", phone: "+54 11 5555-1818", category: "ORO" };
      }
      throw new Error("Usuario o clave incorrectos");
    }
  },
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  auctions: async () => {
    try {
      return await request("/auctions?status=abierta");
    } catch {
      return fallbackAuctions;
    }
  },
  products: async (auctionId) => {
    try {
      return await request(auctionId ? `/auctions/${auctionId}/products` : "/products");
    } catch {
      return auctionId ? fallbackProducts.filter((item) => item.auctionId === auctionId) : fallbackProducts;
    }
  },
  product: async (id) => {
    try {
      return await request(`/products/${id}`);
    } catch {
      return fallbackProducts.find((item) => item.id === id);
    }
  },
  bids: async (productId) => {
    try {
      return await request(`/products/${productId}/bids`);
    } catch {
      return [];
    }
  },
  createBid: (productId, userId, amount) => request(`/products/${productId}/bids`, {
    method: "POST",
    body: JSON.stringify({ userId, amount: Number(amount) })
  }),
  notifications: async (userId) => {
    try {
      return await request(`/users/${userId}/notifications`);
    } catch {
      return [{ id: 1, title: "Proxima subasta", message: "Joyeria Rosa abre el catalogo esta semana.", readed: false }];
    }
  },
  favorites: async (userId) => {
    try {
      return await request(`/users/${userId}/favorites`);
    } catch {
      return fallbackProducts.slice(0, 2);
    }
  },
  addFavorite: (userId, productId) => request(`/users/${userId}/favorites`, {
    method: "POST",
    body: JSON.stringify({ userId, productId })
  }),
  paymentMethods: async (userId) => {
    try {
      return await request(`/users/${userId}/payment-methods`);
    } catch {
      return [{ id: 1, brand: "Visa", lastFour: "4242", expiration: "08/29", preferred: true }];
    }
  },
  addresses: async (userId) => {
    try {
      return await request(`/users/${userId}/addresses`);
    } catch {
      return [{ id: 1, street: "Calle 12345", city: "CABA", province: "Buenos Aires", postalCode: "C1000", preferred: true }];
    }
  }
};
