import React from 'react';
import { AnimatePresence } from 'motion/react';
import { PlusCircle } from 'lucide-react';
import { LiveSession, Order, Product, Collaborator, ChatStatus } from '../../../types';
import { playNotificationSound } from '../../../sound';

import { useLiveHub } from '../hooks/useLiveHub';
import { useOwnedLiveSessions } from '../hooks/useOwnedLiveSessions';
import { useLiveOrders } from '../hooks/useLiveOrders';
import { useLiveBroadcast } from '../hooks/useLiveBroadcast';
import { convertToInputValue } from '../utils/dateUtils';

import LiveSessionList from '../components/LiveSessionList';
import LiveCreateForm from '../components/LiveCreateForm';
import LiveSessionDetail from '../components/LiveSessionDetail';
import PrintTicketsModal from '../components/PrintTicketsModal';
import ManualOrderModal from '../components/ManualOrderModal';


interface LiveShoppingHubPageProps {
  orders: Order[];
  products: Product[];
  productsLoading?: boolean;

  collaborators: Collaborator[];

  liveSessions: LiveSession[];

  facebookPages: string[];

  livesLoading?: boolean;
  livesError?: string | null;
  livesSaving?: boolean;


  onCreateLiveSession: (params: {
    title: string;
    dateLive: string;
    operateurId?: number | null;
    pages: string[];
    productIds?: string[];
  }) => Promise<LiveSession>;


  onUpdateLiveSession: (
    sessionId: string,
    params: {
      title?: string;
      dateLive?: string;
      operateurId?: number | null;
      pages?: string[];
      productIds?: string[];
    }
  ) => Promise<LiveSession>;


  onUpdateLiveDressing: (
    sessionId: string,
    productIds: string[]
  ) => Promise<LiveSession>;


  onStartLiveSession: (
    sessionId: string
  ) => Promise<LiveSession>;


  onCloseLiveSession: (
    sessionId: string
  ) => Promise<LiveSession>;


  onUpdateOrder: (
    id: string,
    updates: Partial<Order>
  ) => void;


  onDeleteOrder: (id: string) => void;


  onSendToDelivery: (
    orderIds: string[]
  ) => void;


  onAddManualOrder: (
    jpCode: string,
    customerName: string,
    chatStatus: ChatStatus,
    sessionId?: string
  ) => void;


  onAddProduct: (
    prod: Omit<Product, 'id'>
  ) => void | Promise<void>;


  onEditProduct: (
    id: string,
    updates: Partial<Product>
  ) => void | Promise<void>;


  onDeleteProduct: (
    id: string
  ) => void | Promise<void>;


  simulationActive: boolean;

  setSimulationActive: (
    active: boolean
  ) => void;
}



export default function LiveShoppingHubPage({

  orders,
  products,

  productsLoading = false,

  collaborators,

  liveSessions,

  facebookPages,

  livesLoading = false,
  livesError = null,
  livesSaving = false,


  onCreateLiveSession,
  onUpdateLiveSession,
  onUpdateLiveDressing,
  onStartLiveSession,
  onCloseLiveSession,

  onUpdateOrder,
  onDeleteOrder,
  onSendToDelivery,

  onAddManualOrder,

  onAddProduct,
  onEditProduct,
  onDeleteProduct,

  simulationActive,
  setSimulationActive,

}: LiveShoppingHubPageProps) {


  const hub = useLiveHub();

  const broadcast = useLiveBroadcast();


  const ownedLiveSessions =
    useOwnedLiveSessions(liveSessions);



  const selectedSession =
    ownedLiveSessions.find(
      (s) => s.id === hub.selectedSessionId
    );


  const activeAndCreatedSessions =
    ownedLiveSessions.filter(
      (s) =>
        s.status === 'En cours' ||
        s.status === 'Créé'
    );


  const completedSessions =
    ownedLiveSessions.filter(
      (s) =>
        s.status === 'Terminé'
    );



  const liveOrders =
    useLiveOrders(selectedSession);



  const detailOrders =
    liveOrders.enabled
      ? liveOrders.orders
      : orders;



  const livesFetchStarted =
    React.useRef(false);


  React.useEffect(() => {

    if (livesLoading) {
      livesFetchStarted.current = true;
    }

  }, [livesLoading]);



  const isRestoringLive =
    Boolean(hub.selectedSessionId) &&
    !selectedSession &&
    (livesLoading ||
      !livesFetchStarted.current);



  React.useEffect(() => {

    if (
      livesFetchStarted.current &&
      !livesLoading &&
      hub.selectedSessionId &&
      !selectedSession
    ) {

      hub.setSelectedSessionId(null);

    }

  }, [
    livesLoading,
    hub.selectedSessionId,
    selectedSession
  ]);



  const resolvePages = (): string[] => {

    if (hub.selectedPages.length > 0) {
      return hub.selectedPages;
    }


    if (facebookPages.length > 0) {
      return [facebookPages[0]];
    }


    return [];

  };