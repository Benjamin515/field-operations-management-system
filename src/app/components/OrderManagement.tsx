import { useState } from 'react';
import { Order, Technician, Client, Equipment } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Calendar, MapPin, User, Package, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface OrderManagementProps {
  orders: Order[];
  technicians: Technician[];
  clients: Client[];
  equipment: Equipment[];
  onCreateOrder: (order: Partial<Order>) => void;
  onUpdateOrder: (orderId: string, updates: Partial<Order>) => void;
}

export function OrderManagement({
  orders,
  technicians,
  clients,
  equipment,
  onCreateOrder,
  onUpdateOrder,
}: OrderManagementProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedTechnicianId, setSelectedTechnicianId] = useState<string>('');
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'emergency'>('medium');
  const [notes, setNotes] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [siteAddress, setSiteAddress] = useState('');

  const statusColors = {
    created: 'bg-gray-500',
    assigned: 'bg-blue-500',
    in_progress: 'bg-amber-500',
    completed: 'bg-green-500',
    closed: 'bg-slate-400',
  };

  const priorityColors = {
    low: 'bg-gray-500',
    medium: 'bg-blue-500',
    high: 'bg-orange-500',
    emergency: 'bg-red-500',
  };

  const handleCreateOrder = () => {
    const selectedClient = clients.find((c) => c.id === selectedClientId);
    const selectedTech = technicians.find((t) => t.id === selectedTechnicianId);
    const selectedEquipmentItems = equipment.filter((e) => selectedEquipment.includes(e.id));

    if (!selectedClient) return;

    const newOrder: Partial<Order> = {
      orderNumber: `INST-2026-${String(orders.length + 1).padStart(3, '0')}`,
      client: selectedClient,
      technician: selectedTech,
      status: selectedTech ? 'assigned' : 'created',
      priority,
      createdAt: new Date().toISOString(),
      scheduledDate: scheduledDate || undefined,
      equipmentRequired: selectedEquipmentItems,
      checklist: [
        { id: 'ch-' + Date.now() + '-1', task: 'Pre-install verification', completed: false },
        { id: 'ch-' + Date.now() + '-2', task: 'Equipment deployment', completed: false },
        { id: 'ch-' + Date.now() + '-3', task: 'Configuration and testing', completed: false },
        { id: 'ch-' + Date.now() + '-4', task: 'Client acceptance', completed: false },
      ],
      photos: [],
      notes,
      siteAddress: siteAddress || selectedClient.address,
    };

    onCreateOrder(newOrder);
    setDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setSelectedClientId('');
    setSelectedTechnicianId('');
    setSelectedEquipment([]);
    setPriority('medium');
    setNotes('');
    setScheduledDate('');
    setSiteAddress('');
  };

  const handleAssignTechnician = (orderId: string, technicianId: string) => {
    const technician = technicians.find((t) => t.id === technicianId);
    if (technician) {
      onUpdateOrder(orderId, {
        technician,
        status: 'assigned',
      });
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Order Management</h2>
          <p className="text-muted-foreground">Create and manage installation orders</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Installation Order</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="client">Client *</Label>
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name} - {client.contactPerson}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="technician">Assign Technician (Optional)</Label>
                <Select value={selectedTechnicianId} onValueChange={setSelectedTechnicianId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a technician" />
                  </SelectTrigger>
                  <SelectContent>
                    {technicians.map((tech) => (
                      <SelectItem key={tech.id} value={tech.id} disabled={!tech.available}>
                        {tech.name} {!tech.available && '(Unavailable)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={priority} onValueChange={(val: any) => setPriority(val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scheduledDate">Scheduled Date</Label>
                  <Input
                    id="scheduledDate"
                    type="datetime-local"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="siteAddress">Site Address</Label>
                <Input
                  id="siteAddress"
                  placeholder="Installation site address"
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Required Equipment</Label>
                <div className="border rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto">
                  {equipment
                    .filter((eq) => eq.status === 'available')
                    .map((eq) => (
                      <label key={eq.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedEquipment.includes(eq.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedEquipment([...selectedEquipment, eq.id]);
                            } else {
                              setSelectedEquipment(selectedEquipment.filter((id) => id !== eq.id));
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm">
                          {eq.name} - {eq.serialNumber}
                        </span>
                      </label>
                    ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes or special requirements"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <Button onClick={handleCreateOrder} disabled={!selectedClientId} className="w-full">
                Create Order
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Order List */}
      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    {order.orderNumber}
                    <Badge className={statusColors[order.status]}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <Badge className={priorityColors[order.priority]}>
                      {order.priority.toUpperCase()}
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Created {format(new Date(order.createdAt), 'PPp')}
                  </p>
                </div>
                {order.status === 'created' && (
                  <Select onValueChange={(techId) => handleAssignTechnician(order.id, techId)}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Assign Technician" />
                    </SelectTrigger>
                    <SelectContent>
                      {technicians
                        .filter((t) => t.available)
                        .map((tech) => (
                          <SelectItem key={tech.id} value={tech.id}>
                            {tech.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{order.client.name}</p>
                    <p className="text-xs text-muted-foreground">{order.client.contactPerson}</p>
                    <p className="text-xs text-muted-foreground">{order.client.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Site Location</p>
                    <p className="text-xs text-muted-foreground">{order.siteAddress}</p>
                  </div>
                </div>

                {order.technician && (
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Technician</p>
                      <p className="text-xs text-muted-foreground">{order.technician.name}</p>
                      <p className="text-xs text-muted-foreground">{order.technician.phone}</p>
                    </div>
                  </div>
                )}

                {order.scheduledDate && (
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Scheduled</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(order.scheduledDate), 'PPp')}</p>
                    </div>
                  </div>
                )}
              </div>

              {order.equipmentRequired.length > 0 && (
                <div className="mt-4 flex items-start gap-2">
                  <Package className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Equipment Required</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {order.equipmentRequired.map((eq) => (
                        <Badge key={eq.id} variant="outline" className="text-xs">
                          {eq.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {order.notes && (
                <div className="mt-4 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Notes</p>
                    <p className="text-xs text-muted-foreground">{order.notes}</p>
                  </div>
                </div>
              )}

              {order.revenueLinked && (
                <div className="mt-4">
                  <p className="text-sm font-medium">
                    Revenue Linked: <span className="text-green-600">KES {order.revenueLinked.toLocaleString()}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
