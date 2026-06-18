import { useEffect, useState } from 'react';
import { LiveSession, Order } from '../../../types';
import { fetchCommandesByLive } from '../../../api/commandes.api';
import { mapOrderFromApi } from '../utils/orderMappers';

const POLL_INTERVAL_MS = 5000;

/** Un live réel (créé côté backend) possède un id numérique ; les lives locaux/démo ont un id textuel. */
function isBackendLive(liveId: string | null): boolean {
  return liveId != null && /^\d+$/.test(liveId);
}

interface UseLiveOrdersResult {
  orders: Order[];
  loading: boolean;
  error: string | null;
  /** true quand on alimente la vue avec les vraies commandes du backend. */
  enabled: boolean;
}

/**
 * Récupère et rafraîchit (polling) les commandes réellement capturées pour le
 * live sélectionné, tant qu'il est « En cours » et qu'il s'agit d'un live réel
 * (créé côté backend, id numérique). Pour un live local/démo, `enabled` est
 * false et l'appelant conserve sa source de commandes existante.
 */
export function useLiveOrders(session: LiveSession | undefined): UseLiveOrdersResult {
  const liveId = session?.id ?? null;
  const isRunning = session?.status === 'En cours';
  const enabled = Boolean(liveId && isRunning && isBackendLive(liveId));

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !liveId) {
      setOrders([]);
      setError(null);
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      try {
        setError(null);
        const data = await fetchCommandesByLive(liveId);
        if (active) setOrders(data.map(mapOrderFromApi));
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Erreur chargement des commandes');
      } finally {
        if (active) setLoading(false);
      }
    };

    setLoading(true);
    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [enabled, liveId]);

  return { orders, loading, error, enabled };
}
