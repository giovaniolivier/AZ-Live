import { useEffect, useState } from "react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProductApi,
} from "../../../api/products.api";

import { Product } from "../../../types";

function mapProduct(item: any): Product {
  return {
    id: item.id.toString(),
    name: item.nom,
    jpCode: item.code_jp,
    size: item.taille,
    color: item.couleur,
    price: parseFloat(item.prix),
    currency: "Ar",
    stock: item.stock,
    image: item.photo,
    variants: item.variantes || [],
    vendeur_id: item.vendeur?.id,
  };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchProducts();

      const data = response.results.map(mapProduct);

      setProducts(data);
    } catch (e: any) {
      setError(e.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  };
  const addProduct = async (product: Omit<Product, "id">) => {
    try {
console.log("Test",product);
      const created = await createProduct(product);

      const newProduct = mapProduct(created);

      setProducts((prev) => [...prev, newProduct]);
    } catch (e: any) {
      console.error(e.message);
    }
  };

  const editProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const updated = await updateProduct(id, updates);

      const mapped = mapProduct(updated);

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? mapped : p))
      );
    } catch (e: any) {
      console.error(e.message);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteProductApi(id);

      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e: any) {
      console.error(e.message);
    }
  };

  return {
    products,
    loading,
    error,
    addProduct,
    editProduct,
    deleteProduct,
    reload: loadProducts,
  };
}