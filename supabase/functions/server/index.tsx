import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2.39.3";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-1491f263/health", (c) => {
  return c.json({ status: "ok" });
});

// Initialize sample data
app.post("/make-server-1491f263/init-data", async (c) => {
  try {
    // Check if already initialized
    const existing = await kv.get("system:initialized");
    if (existing) {
      return c.json({ message: "Data already initialized" });
    }

    // Set sample orders
    const sampleOrders = [
      {
        id: 'ord1',
        orderNumber: 'INST-2026-001',
        clientId: 'c1',
        technicianId: 't1',
        status: 'in_progress',
        priority: 'high',
        createdAt: '2026-02-04T09:00:00Z',
        scheduledDate: '2026-02-06T10:00:00Z',
        equipmentIds: ['eq1', 'eq2'],
        checklist: [
          { id: 'ch1', task: 'Verify fiber termination at client premises', completed: true, timestamp: '2026-02-06T10:15:00Z' },
          { id: 'ch2', task: 'Install and mount ONU/Router', completed: true, timestamp: '2026-02-06T10:45:00Z' },
          { id: 'ch3', task: 'Configure WAN and LAN settings', completed: false },
          { id: 'ch4', task: 'Run speed and latency tests', completed: false },
          { id: 'ch5', task: 'Client training and sign-off', completed: false },
        ],
        photos: [],
        notes: 'Client requested installation between 10 AM - 12 PM',
        siteAddress: 'Westlands, Nairobi',
        revenueLinked: 45000,
      },
    ];

    const sampleEquipment = [
      {
        id: 'eq1',
        name: 'Fiber Router MikroTik RB4011',
        serialNumber: 'SN-MTK-001234',
        warrantyExpiry: '2027-12-31',
        status: 'deployed',
        location: 'Nairobi Tech Hub',
      },
      {
        id: 'eq2',
        name: 'ONU Huawei HG8245H',
        serialNumber: 'SN-HW-005678',
        warrantyExpiry: '2026-06-30',
        status: 'available',
      },
    ];

    const sampleClients = [
      {
        id: 'c1',
        name: 'Nairobi Tech Hub',
        contactPerson: 'Sarah Mwangi',
        phone: '+254701234567',
        email: 'sarah@nairobihub.co.ke',
        address: 'Westlands, Nairobi',
      },
    ];

    const sampleTechnicians = [
      {
        id: 't1',
        name: 'John Kamau',
        phone: '+254712345678',
        email: 'john.kamau@company.ke',
        skills: ['Fiber installation', 'Router configuration', 'Network testing'],
        available: true,
      },
    ];

    // Store in KV
    await kv.mset([
      ['order:ord1', JSON.stringify(sampleOrders[0])],
      ['equipment:eq1', JSON.stringify(sampleEquipment[0])],
      ['equipment:eq2', JSON.stringify(sampleEquipment[1])],
      ['client:c1', JSON.stringify(sampleClients[0])],
      ['technician:t1', JSON.stringify(sampleTechnicians[0])],
      ['system:initialized', 'true'],
    ]);

    return c.json({ message: "Sample data initialized successfully" });
  } catch (error) {
    console.log('Error initializing data:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Orders endpoints
app.get("/make-server-1491f263/orders", async (c) => {
  try {
    const orderKeys = await kv.getByPrefix("order:");
    const orders = orderKeys.map(item => JSON.parse(item.value));
    return c.json({ orders });
  } catch (error) {
    console.log('Error fetching orders:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post("/make-server-1491f263/orders", async (c) => {
  try {
    const orderData = await c.req.json();
    const orderId = orderData.id || 'ord-' + Date.now();
    const order = { ...orderData, id: orderId };
    
    await kv.set(`order:${orderId}`, JSON.stringify(order));
    return c.json({ order });
  } catch (error) {
    console.log('Error creating order:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.put("/make-server-1491f263/orders/:id", async (c) => {
  try {
    const orderId = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(`order:${orderId}`);
    if (!existing) {
      return c.json({ error: 'Order not found' }, 404);
    }
    
    const order = JSON.parse(existing);
    const updatedOrder = { ...order, ...updates };
    
    await kv.set(`order:${orderId}`, JSON.stringify(updatedOrder));
    return c.json({ order: updatedOrder });
  } catch (error) {
    console.log('Error updating order:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Equipment endpoints
app.get("/make-server-1491f263/equipment", async (c) => {
  try {
    const equipmentKeys = await kv.getByPrefix("equipment:");
    const equipment = equipmentKeys.map(item => JSON.parse(item.value));
    return c.json({ equipment });
  } catch (error) {
    console.log('Error fetching equipment:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.put("/make-server-1491f263/equipment/:id", async (c) => {
  try {
    const equipmentId = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(`equipment:${equipmentId}`);
    if (!existing) {
      return c.json({ error: 'Equipment not found' }, 404);
    }
    
    const equipment = JSON.parse(existing);
    const updatedEquipment = { ...equipment, ...updates };
    
    await kv.set(`equipment:${equipmentId}`, JSON.stringify(updatedEquipment));
    return c.json({ equipment: updatedEquipment });
  } catch (error) {
    console.log('Error updating equipment:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Clients endpoints
app.get("/make-server-1491f263/clients", async (c) => {
  try {
    const clientKeys = await kv.getByPrefix("client:");
    const clients = clientKeys.map(item => JSON.parse(item.value));
    return c.json({ clients });
  } catch (error) {
    console.log('Error fetching clients:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Technicians endpoints
app.get("/make-server-1491f263/technicians", async (c) => {
  try {
    const techKeys = await kv.getByPrefix("technician:");
    const technicians = techKeys.map(item => JSON.parse(item.value));
    return c.json({ technicians });
  } catch (error) {
    console.log('Error fetching technicians:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Dashboard stats
app.get("/make-server-1491f263/stats", async (c) => {
  try {
    const orderKeys = await kv.getByPrefix("order:");
    const orders = orderKeys.map(item => JSON.parse(item.value));
    
    const stats = {
      ordersCompleted: orders.filter(o => o.status === 'completed').length,
      ordersPending: orders.filter(o => o.status === 'created').length,
      ordersInProgress: orders.filter(o => o.status === 'in_progress' || o.status === 'assigned').length,
      monthlyRevenue: orders.reduce((sum, o) => sum + (o.revenueLinked || 0), 0),
      avgDeploymentTime: 3.2,
      reworkPercentage: 4.3,
      mttr: 2.1,
    };
    
    return c.json({ stats });
  } catch (error) {
    console.log('Error fetching stats:', error);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);