import { Product } from "../types";

const API_URL = import.meta.env.VITE_URL_BACKEND;

function getHeaders() {
  const token = "f5ced7b1d05bbce2f5d73870049c9e94638d5c0c";
  //localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Token ${token}` } : {}),
  };
}

export async function fetchProducts() {
  const res = await fetch(`${API_URL}produits/`, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!res.ok) {
    throw new Error("Erreur chargement produits");
  }

  return res.json(); 
}

export async function createProduct(product: Omit<Product, "id">) {
  const res = await fetch(`${API_URL}produits/`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      nom: product.name,
      taille: product.size,
      couleur: product.color,
      prix: product.price,
      stock: product.stock,
      photo: product.image,
      vendeur_id: product.vendeur_id ?? 1,
      code_jp: product.jpCode,
    }),
  });

  if (!res.ok) {
    throw new Error("Erreur création produit");
  }

  return res.json();
}

export async function updateProduct(id: string, product: Partial<Product>) {
  const res = await fetch(`${API_URL}produits/${id}/`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({
      nom: product.name,
      taille: product.size,
      couleur: product.color,
      prix: product.price,
      stock: product.stock,
      photo: product.image,
      code_jp: product.jpCode,
    }),
  });

  if (!res.ok) {
    throw new Error("Erreur modification produit");
  }

  return res.json();
}

export async function deleteProductApi(id: string) {
  const res = await fetch(`${API_URL}produits/${id}/`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  if (!res.ok) {
    throw new Error("Erreur suppression produit");
  }

  return true;
}