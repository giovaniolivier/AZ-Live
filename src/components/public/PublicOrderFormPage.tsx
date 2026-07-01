import React, { useEffect, useRef, useState } from 'react';
import {
  ShoppingBag,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  User,
  Calendar,
  Clock,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import {
  fetchPublicTikTokLoginUrl,
  lookupPublicOrders,
  submitPublicOrder,
  PublicOrderLookup,
  PublicOrderItem,
} from '../../api/public.api';

interface PublicOrderFormPageProps {
  liveId: number;
}

type Step = 'identifying' | 'no_orders' | 'form' | 'success';

const PLACEHOLDER_NAMES = ['Client Live', 'Client TikTok', 'Client Facebook'];

export default function PublicOrderFormPage({ liveId }: PublicOrderFormPageProps) {
  const [step, setStep] = useState<Step>('identifying');
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lookup, setLookup] = useState<PublicOrderLookup | null>(null);
  const oauthStarted = useRef(false);

  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [adresse, setAdresse] = useState('');
  const [dateLivraison, setDateLivraison] = useState('');
  const [heureLivraison, setHeureLivraison] = useState('');
  const [quantites, setQuantites] = useState<Record<number, number>>({});

  const applyLookupResult = (result: PublicOrderLookup, resolvedHandle: string) => {
    setLookup(result);
    setHandle(resolvedHandle);
    if (result.found && result.commandes.length > 0) {
      setNom(
        result.client?.nom && !PLACEHOLDER_NAMES.includes(result.client.nom)
          ? result.client.nom
          : '',
      );
      setTelephone(result.client?.telephone || '');
      setAdresse(result.client?.adresse || '');
      const initialQty: Record<number, number> = {};
      result.commandes.forEach((c) => {
        initialQty[c.commande_id] = c.quantite && c.quantite > 0 ? c.quantite : 1;
      });
      setQuantites(initialQty);
      setStep('form');
    } else {
      setStep('no_orders');
    }
  };

  const runLookup = async (resolvedHandle: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await lookupPublicOrders(liveId, resolvedHandle);
      applyLookupResult(result, resolvedHandle);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la vérification.';
      setError(message);
      setStep('no_orders');
    } finally {
      setLoading(false);
    }
  };

  const startTikTokIdentification = async () => {
    setLoading(true);
    setError(null);
    try {
      const { auth_url } = await fetchPublicTikTokLoginUrl(liveId);
      window.location.href = auth_url;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Connexion TikTok indisponible.';
      setError(message);
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    const handleFromUrl = params.get('handle')?.trim();

    if (oauthError) {
      setError(decodeURIComponent(oauthError));
      setStep('no_orders');
      return;
    }

    if (handleFromUrl) {
      runLookup(handleFromUrl);
      return;
    }

    if (!oauthStarted.current) {
      oauthStarted.current = true;
      startTikTokIdentification();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookup || !handle) return;
    if (!nom.trim() || !telephone.trim() || !adresse.trim() || !dateLivraison || !heureLivraison) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await submitPublicOrder(liveId, {
        handle: handle.trim(),
        nom: nom.trim(),
        telephone: telephone.trim(),
        adresse: adresse.trim(),
        date_livraison: dateLivraison,
        heure_livraison: heureLivraison,
        items: lookup.commandes.map((c) => ({
          commande_id: c.commande_id,
          quantite: quantites[c.commande_id] || 1,
        })),
      });
      if (result.traitees.length === 0 && result.erreurs.length > 0) {
        setError(result.erreurs.map((er) => er.detail).join(' • '));
        return;
      }
      setStep('success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur lors de l'envoi.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const setQty = (id: number, value: number) => {
    setQuantites((prev) => ({ ...prev, [id]: Math.max(1, value) }));
  };

  const liveTitle = lookup?.live?.titre;
  const vendeurName = lookup?.vendeur;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center px-4 py-8 font-sans">
      <div className="w-full max-w-md">
        {(liveTitle || vendeurName) && step !== 'identifying' && (
          <p className="text-center text-xs text-slate-500 font-medium mb-4">
            {liveTitle && (
              <>
                Live : <span className="font-bold text-slate-700">{liveTitle}</span>
              </>
            )}
            {vendeurName ? ` • ${vendeurName}` : ''}
          </p>
        )}

        {error && step !== 'identifying' && (
          <div className="mb-4 flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl p-3">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === 'identifying' && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-10 text-center space-y-4">
            <Loader2 className="h-10 w-10 text-secondary animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-800">Identification via TikTok…</p>
            <p className="text-xs text-slate-500 font-serif">
              Connexion à votre compte pour retrouver vos commandes de ce live.
            </p>
            {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
          </div>
        )}

        {step === 'no_orders' && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center space-y-4">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-amber-50 text-amber-600">
              <MessageCircle className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-black text-slate-900">Aucune commande trouvée</h2>
            {handle && (
              <p className="text-xs text-slate-500">
                Compte : <span className="font-mono font-bold text-slate-700">@{handle}</span>
              </p>
            )}
            <p className="text-sm text-slate-600 font-serif leading-relaxed">
              Pour commander, commentez sur le <strong>live TikTok</strong> en tapant le{' '}
              <strong>code JP</strong> du produit (ex. <span className="font-mono">JP ROUGE</span>
              ), puis revenez sur cette page.
            </p>
            <button
              type="button"
              onClick={() => {
                oauthStarted.current = false;
                window.location.href = `/commander/${liveId}`;
              }}
              className="w-full py-3 bg-secondary hover:opacity-90 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all"
            >
              Réessayer
            </button>
          </div>
        )}

        {step === 'form' && lookup && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {handle && (
              <p className="text-center text-xs text-slate-500">
                Connecté en tant que{' '}
                <span className="font-mono font-bold text-secondary">@{handle}</span>
              </p>
            )}

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
              <h2 className="font-extrabold text-slate-900 text-sm mb-3 flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-secondary" />
                Vos articles réservés
              </h2>
              <div className="space-y-2">
                {lookup.commandes.map((c: PublicOrderItem) => (
                  <div
                    key={c.commande_id}
                    className="flex items-center justify-between gap-3 bg-slate-50 rounded-xl p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{c.produit}</p>
                      <p className="text-[11px] text-slate-500">
                        <span className="font-mono font-bold text-secondary">{c.code_jp || '—'}</span>
                        {c.taille || c.couleur
                          ? ` • ${[c.taille, c.couleur].filter(Boolean).join(' / ')}`
                          : ''}
                        {c.prix_unitaire
                          ? ` • ${Number(c.prix_unitaire).toLocaleString()} Ar`
                          : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setQty(c.commande_id, (quantites[c.commande_id] || 1) - 1)}
                        className="h-7 w-7 rounded-lg bg-white border border-slate-200 font-black text-slate-600 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-black text-slate-900 text-sm">
                        {quantites[c.commande_id] || 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(c.commande_id, (quantites[c.commande_id] || 1) + 1)}
                        className="h-7 w-7 rounded-lg bg-white border border-slate-200 font-black text-slate-600 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-4">
              <h2 className="font-extrabold text-slate-900 text-sm">Informations de livraison</h2>

              <Field icon={<User className="h-4 w-4" />} label="Nom complet">
                <input
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex. Mialy Rakoto"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary text-slate-900 font-semibold"
                />
              </Field>

              <Field icon={<Phone className="h-4 w-4" />} label="Téléphone">
                <input
                  type="tel"
                  required
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="034 12 345 67"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary text-slate-900 font-semibold"
                />
              </Field>

              <Field icon={<MapPin className="h-4 w-4" />} label="Adresse de livraison">
                <textarea
                  required
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  rows={2}
                  placeholder="Quartier, ville, points de repère…"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary text-slate-900 font-semibold resize-none"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field icon={<Calendar className="h-4 w-4" />} label="Date livraison">
                  <input
                    type="date"
                    required
                    value={dateLivraison}
                    onChange={(e) => setDateLivraison(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary text-slate-900 font-semibold"
                  />
                </Field>
                <Field icon={<Clock className="h-4 w-4" />} label="Heure">
                  <input
                    type="time"
                    required
                    value={heureLivraison}
                    onChange={(e) => setHeureLivraison(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary text-slate-900 font-semibold"
                  />
                </Field>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-secondary hover:opacity-90 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Confirmer ma commande
            </button>
          </form>
        )}

        {step === 'success' && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center space-y-3">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="text-lg font-black text-slate-900">Commande enregistrée !</h2>
            <p className="text-sm text-slate-500 font-serif">
              Merci {nom || ''}. Vos informations ont bien été transmises au vendeur. Vous serez
              contacté(e) pour la livraison.
            </p>
          </div>
        )}

        <p className="text-center text-[10px] text-slate-400 mt-6 font-mono">© 2026 AZLive Madagascar</p>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-slate-400 mb-1.5 font-bold">
        <span className="text-secondary">{icon}</span> {label}
      </label>
      {children}
    </div>
  );
}
