import { useEffect, useState } from "react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProductApi,
} from "../../../api/products.api";
import { Product } from "../../../types";
import { mapProductFromApi } from "../utils/productUtils";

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
      const data = response.results.map(mapProductFromApi);

      setProducts(data);
    } catch (e: any) {
      setError(e.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async (product: Omit<Product, "id">) => {
    try {
      const created = await createProduct(product);
      const newProduct = mapProductFromApi(created);
      setProducts((prev) => [...prev, newProduct]);
    } catch (e: any) {
      console.error(e.message);
    }
  };

  const editProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const existing = products.find((p) => p.id === id);
      const payload = {
        ...existing,
        ...updates,
        variants: updates.variants ?? existing?.variants ?? [],
      };
      const updated = await updateProduct(id, payload);
      const mapped = mapProductFromApi(updated);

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
