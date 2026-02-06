import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dashboard } from './components/Dashboard';
import { OrderManagement } from './components/OrderManagement';
import { TechnicianWorkflow } from './components/TechnicianWorkflow';
import { AssetInventory } from './components/AssetInventory';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { LayoutDashboard, ClipboardList, Wrench, Package, Settings, Wifi } from 'lucide-react';
import { Button } from './components/ui/button';
import { api } from './utils/api';
import {
  mockOrders,
  mockDashboardStats,
  mockTechnicians,
  mockClients,
  mockEquipment,
} from './data/mockData';
import { Order, Equipment, ChecklistItem, Photo, DashboardStats, Technician, Client } from './types';

export default function App() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [equipment, setEquipment] = useState<Equipment[]>(mockEquipment);
  const [technicians, setTechnicians] = useState<Technician[]>(mockTechnicians);
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [stats, setStats] = useState<DashboardStats>(mockDashboardStats);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || '');
  const [userRole, setUserRole] = useState<'admin' | 'dispatcher' | 'technician'>('admin');
  const [loading, setLoading] = useState(true);
  const [useBackend, setUseBackend] = useState(false);

  // Load data from backend
  useEffect(() => {
    if (useBackend) {
      loadBackendData();
    } else {
      setLoading(false);
    }
  }, [useBackend]);

  const loadBackendData = async () => {
    try {
      setLoading(true);
      const [ordersRes, equipmentRes, clientsRes, techsRes, statsRes] = await Promise.all([
        api.getOrders().catch(() => ({ orders: [] })),
        api.getEquipment().catch(() => ({ equipment: [] })),
        api.getClients().catch(() => ({ clients: [] })),
        api.getTechnicians().catch(() => ({ technicians: [] })),
        api.getStats().catch(() => ({ stats: mockDashboardStats })),
      ]);

      // If no data, use mock data
      if (ordersRes.orders.length === 0) {
        setOrders(mockOrders);
        setEquipment(mockEquipment);
        setClients(mockClients);
        setTechnicians(mockTechnicians);
        setStats(mockDashboardStats);
      } else {
        // Hydrate orders with full client and technician data
        const hydratedOrders = ordersRes.orders.map((order: any) => ({
          ...order,
          client: clientsRes.clients.find((c: any) => c.id === order.clientId) || mockClients[0],
          technician: order.technicianId 
            ? techsRes.technicians.find((t: any) => t.id === order.technicianId)
            : undefined,
          equipmentRequired: order.equipmentIds 
            ? equipmentRes.equipment.filter((eq: any) => order.equipmentIds.includes(eq.id))
            : [],
        }));

        setOrders(hydratedOrders);
        setEquipment(equipmentRes.equipment);
        setClients(clientsRes.clients);
        setTechnicians(techsRes.technicians);
        setStats(statsRes.stats);
      }
      
      toast.success('Data loaded from backend');
    } catch (error) {
      console.error('Error loading backend data:', error);
      toast.error('Failed to load data from backend, using local data');
    } finally {
      setLoading(false);
    }
  };

  const initializeBackendData = async () => {
    try {
      await api.initData();
      toast.success('Backend data initialized');
      await loadBackendData();
    } catch (error) {
      console.error('Error initializing backend:', error);
      toast.error('Failed to initialize backend data');
    }
  };

  const handleCreateOrder = async (newOrder: Partial<Order>) => {
    const order: Order = {
      id: 'ord-' + Date.now(),
      ...newOrder,
    } as Order;
    
    if (useBackend) {
      try {
        const orderData = {
          ...order,
          clientId: order.client.id,
          technicianId: order.technician?.id,
          equipmentIds: order.equipmentRequired?.map(eq => eq.id) || [],
        };
        await api.createOrder(orderData);
        await loadBackendData();
        toast.success('Order created and saved to backend');
      } catch (error) {
        console.error('Error creating order:', error);
        toast.error('Failed to save order to backend');
      }
    } else {
      setOrders([order, ...orders]);
    }
  };

  const handleUpdateOrder = async (orderId: string, updates: Partial<Order>) => {
    if (useBackend) {
      try {
        const updateData = {
          ...updates,
          clientId: updates.client?.id,
          technicianId: updates.technician?.id,
          equipmentIds: updates.equipmentRequired?.map(eq => eq.id),
        };
        await api.updateOrder(orderId, updateData);
        await loadBackendData();
        toast.success('Order updated');
      } catch (error) {
        console.error('Error updating order:', error);
        toast.error('Failed to update order');
      }
    } else {
      setOrders(orders.map((order) => (order.id === orderId ? { ...order, ...updates } : order)));
    }
  };

  const handleUpdateChecklist = (orderId: string, checklist: ChecklistItem[]) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId ? { ...order, checklist } : order
      )
    );
  };

  const handleAddPhoto = (orderId: string, photo: Photo) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId ? { ...order, photos: [...order.photos, photo] } : order
      )
    );
  };

  const handleCompleteOrder = (orderId: string, signature: string, signedBy: string) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'completed',
              signature,
              signedBy,
              completedAt: new Date().toISOString(),
            }
          : order
      )
    );
  };

  const handleUpdateEquipment = (equipmentId: string, updates: Partial<Equipment>) => {
    setEquipment(
      equipment.map((eq) => (eq.id === equipmentId ? { ...eq, ...updates } : eq))
    );
  };

  const selectedOrder = orders.find((order) => order.id === selectedOrderId);

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Field Operations Management System</h1>
              <p className="text-sm text-muted-foreground">
                ISP Installation & Service Management Platform
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <Select value={userRole} onValueChange={(val: any) => setUserRole(val)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin View</SelectItem>
                    <SelectItem value="dispatcher">Dispatcher View</SelectItem>
                    <SelectItem value="technician">Technician View</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-muted-foreground" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUseBackend(!useBackend)}
                >
                  {useBackend ? 'Use Local Data' : 'Use Backend Data'}
                </Button>
              </div>
              {useBackend && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={initializeBackendData}
                  >
                    Initialize Backend Data
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto">
        {userRole === 'admin' && (
          <Tabs defaultValue="dashboard" className="w-full">
            <div className="border-b bg-card sticky top-0 z-10">
              <TabsList className="w-full justify-start rounded-none h-auto p-0 bg-transparent">
                <TabsTrigger
                  value="dashboard"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
                >
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger
                  value="orders"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
                >
                  <ClipboardList className="mr-2 h-4 w-4" />
                  Orders
                </TabsTrigger>
                <TabsTrigger
                  value="assets"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
                >
                  <Package className="mr-2 h-4 w-4" />
                  Assets
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="dashboard" className="mt-0">
              <Dashboard stats={stats} />
            </TabsContent>

            <TabsContent value="orders" className="mt-0">
              <OrderManagement
                orders={orders}
                technicians={technicians}
                clients={clients}
                equipment={equipment}
                onCreateOrder={handleCreateOrder}
                onUpdateOrder={handleUpdateOrder}
              />
            </TabsContent>

            <TabsContent value="assets" className="mt-0">
              <AssetInventory equipment={equipment} onUpdateEquipment={handleUpdateEquipment} />
            </TabsContent>
          </Tabs>
        )}

        {userRole === 'dispatcher' && (
          <OrderManagement
            orders={orders}
            technicians={technicians}
            clients={clients}
            equipment={equipment}
            onCreateOrder={handleCreateOrder}
            onUpdateOrder={handleUpdateOrder}
          />
        )}

        {userRole === 'technician' && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">My Assigned Orders</h2>
              <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
                <SelectTrigger className="w-full max-w-md">
                  <SelectValue placeholder="Select an order" />
                </SelectTrigger>
                <SelectContent>
                  {orders
                    .filter((order) => order.status === 'assigned' || order.status === 'in_progress' || order.status === 'completed')
                    .map((order) => (
                      <SelectItem key={order.id} value={order.id}>
                        {order.orderNumber} - {order.client.name} ({order.status})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {selectedOrder && (
              <TechnicianWorkflow
                order={selectedOrder}
                onUpdateChecklist={handleUpdateChecklist}
                onAddPhoto={handleAddPhoto}
                onCompleteOrder={handleCompleteOrder}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>© 2026 Field Operations Management System. Built for ISP Installation Teams.</p>
            <p>Version 1.0.0 (MVP)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}