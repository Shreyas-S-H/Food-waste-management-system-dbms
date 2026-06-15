import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Raw seed data representing the database states inside mysql_db
let donors = [
  { donor_id: 1, donor_name: 'Green Olive Bistro', donor_type: 'Restaurant', phone: '9876543210', email: 'info@greenolive.com', street: '12 Gourmet Boulevard', city: 'Metro City', state: 'State X', pincode: '110001' },
  { donor_id: 2, donor_name: 'Evergreen Supermarket', donor_type: 'Supermarket', phone: '9876543211', email: 'donations@evergreen.com', street: '45 Commercial Road', city: 'Metro City', state: 'State X', pincode: '110002' },
  { donor_id: 3, donor_name: 'Grand Plaza Hotel', donor_type: 'Hotel', phone: '8765432100', email: 'pantry@grandplaza.com', street: '101 Luxury Avenue', city: 'Central Valley', state: 'State Y', pincode: '220055' },
  { donor_id: 4, donor_name: 'John Doe', donor_type: 'Individual', phone: '9988776655', email: 'johndoe@email.com', street: '42 Maple Street', city: 'Metro City', state: 'State X', pincode: '110003' }
];

let ngos = [
  { ngo_id: 1, ngo_name: 'Feed The Needy', phone: '9123456780', email: 'contact@feedneedy.org', street: '88 Community Lane', city: 'Metro City', state: 'State X', pincode: '110005' },
  { ngo_id: 2, ngo_name: 'Care And Share Foundation', phone: '9123456781', email: 'info@careshare.org', street: '120 Hope Gardens', city: 'Central Valley', state: 'State Y', pincode: '220088' },
  { ngo_id: 3, ngo_name: 'Zero Hunger Alliance', phone: '9123456782', email: 'action@zerohunger.org', street: '7 Sunshine Plaza', city: 'Metro City', state: 'State X', pincode: '110006' }
];

let food_donations = [
  { donation_id: 1, donor_id: 1, ngo_id: 1, food_name: 'Vegetable Biryani', quantity: 25.50, unit: 'kg', prepared_on: '2026-06-01 11:30:00', expiry_datetime: '2026-06-01 18:30:00', status: 'Delivered', notes: 'Packed in food-safe steel containers. Keeps fresh for 7 hours.' },
  { donation_id: 2, donor_id: 1, ngo_id: null, food_name: 'Wheat Parotta & Curry', quantity: 15.00, unit: 'Servings', prepared_on: '2026-06-01 13:00:00', expiry_datetime: '2026-06-01 21:00:00', status: 'Available', notes: 'Freshly prepared extra catering surplus.' },
  { donation_id: 3, donor_id: 2, ngo_id: 2, food_name: 'Organic Milk Packets', quantity: 50.00, unit: 'Packets', prepared_on: '2026-06-01 08:30:00', expiry_datetime: '2026-06-02 23:59:00', status: 'Delivered', notes: 'Store refrigerated. Overstock salvage.' },
  { donation_id: 4, donor_id: 3, ngo_id: 1, food_name: 'Assorted Bread Basket', quantity: 30.00, unit: 'kg', prepared_on: '2026-06-01 06:00:00', expiry_datetime: '2026-06-02 18:00:00', status: 'Accepted', notes: 'High-quality croissants, buns, and baguettes.' },
  { donation_id: 5, donor_id: 4, ngo_id: null, food_name: 'Rice & Lentils (Dal)', quantity: 10.00, unit: 'kg', prepared_on: '2026-06-01 12:00:00', expiry_datetime: '2026-06-01 19:00:00', status: 'Available', notes: 'Home-cooked healthy meal.' },
  { donation_id: 6, donor_id: 1, ngo_id: 1, food_name: 'Paneer Tikka Masala', quantity: 8.50, unit: 'kg', prepared_on: '2026-06-01 11:30:00', expiry_datetime: '2026-06-01 17:30:00', status: 'Delivered', notes: 'Spicy curry.' }
];

let agents = [
  { agent_id: 1, agent_name: 'Robert Swift', phone: '9000000001', vehicle_no: 'MC-12-AB-3456', license_no: 'DL-9988776655' },
  { agent_id: 2, agent_name: 'Linda Express', phone: '9000000002', vehicle_no: 'CV-34-XY-7890', license_no: 'DL-1122334455' },
  { agent_id: 3, agent_name: 'Michael Cargo', phone: '9000000003', vehicle_no: 'MC-12-CD-9876', license_no: 'DL-5544332211' }
];

let deliveries = [
  { delivery_id: 1, donation_id: 1, agent_id: 1, pickup_datetime: '2026-06-01 12:15:00', delivered_datetime: '2026-06-01 13:00:00', status: 'Delivered' },
  { delivery_id: 2, donation_id: 3, agent_id: 2, pickup_datetime: '2026-06-01 10:00:00', delivered_datetime: '2026-06-01 11:30:00', status: 'Delivered' },
  { delivery_id: 3, donation_id: 4, agent_id: 1, pickup_datetime: null, delivered_datetime: null, status: 'Pending' },
  { delivery_id: 4, donation_id: 6, agent_id: 3, pickup_datetime: '2026-06-01 12:30:00', delivered_datetime: '2026-06-01 13:20:00', status: 'Delivered' }
];

let recipients = [
  { recipient_id: 1, delivery_id: 1, recipient_name: 'Hope Shelter Homes', phone: '9898989801', street: '5 Welfare Crescent', city: 'Metro City', state: 'State X', pincode: '110010' },
  { recipient_id: 2, delivery_id: 2, recipient_name: 'Saint Jude Daycare', phone: '9898989802', street: '12 Red Cross Square', city: 'Central Valley', state: 'State Y', pincode: '220090' },
  { recipient_id: 3, delivery_id: 3, recipient_name: 'Grace Orphanage', phone: '9898989803', street: '77 Harmony Street', city: 'Metro City', state: 'State X', pincode: '110011' }
];

let dependents = [
  { recipient_id: 1, dep_name: 'Sarah Brown', age: 12, sex: 'Female', birth_date: '2014-04-12' },
  { recipient_id: 1, dep_name: 'Daniel Brown', age: 8, sex: 'Male', birth_date: '2018-09-21' },
  { recipient_id: 1, dep_name: 'Amy Wilson', age: 15, sex: 'Female', birth_date: '2011-01-30' },
  { recipient_id: 2, dep_name: 'Billy Smith', age: 6, sex: 'Male', birth_date: '2020-02-05' },
  { recipient_id: 2, dep_name: 'Emma Watson', age: 7, sex: 'Female', birth_date: '2019-11-12' },
  { recipient_id: 3, dep_name: 'Toby Miller', age: 10, sex: 'Male', birth_date: '2016-08-14' }
];

// Seed Counters
let donorCounter = 5;
let ngoCounter = 4;
let donationCounter = 7;
let agentCounter = 4;
let deliveryCounter = 5;
let recipientCounter = 4;

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // ==============================================
  // REST API CONTROLLERS
  // ==============================================

  // Auth simulators
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { role, identifier, phone } = req.body;
    
    // Identifier serves as email/phone depending on role
    if (role === 'admin') {
      if (identifier === 'admin@foodwaste.com' && phone === 'admin123') {
        return res.json({ success: true, user: { name: 'System Administrator', role: 'admin' } });
      }
      return res.status(401).json({ success: false, message: 'Invalid Admin Credentials (Use admin@foodwaste.com and admin123)' });
    }
    
    if (role === 'donor') {
      const donor = donors.find(d => d.email.toLowerCase() === identifier.toLowerCase() && d.phone === phone);
      if (donor) {
        return res.json({ success: true, user: { ...donor, name: donor.donor_name, role: 'donor' } });
      }
      return res.status(401).json({ success: false, message: 'Donor not found with matched email & phone' });
    }

    if (role === 'ngo') {
      const ngo = ngos.find(n => n.email.toLowerCase() === identifier.toLowerCase() && n.phone === phone);
      if (ngo) {
        return res.json({ success: true, user: { ...ngo, name: ngo.ngo_name, role: 'ngo' } });
      }
      return res.status(401).json({ success: false, message: 'NGO not found with matched email & phone' });
    }

    if (role === 'agent') {
      const agent = agents.find(a => a.phone === phone && a.license_no === identifier);
      if (agent) {
        return res.json({ success: true, user: { ...agent, name: agent.agent_name, role: 'agent' } });
      }
      return res.status(401).json({ success: false, message: 'Delivery Agent not found with matched phone & license' });
    }

    return res.status(400).json({ success: false, message: 'Invalid Role selected' });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { role, name, phone, email, street, city, state, pincode, donorType } = req.body;
    
    if (role === 'donor') {
      const existing = donors.find(d => d.email === email);
      if (existing) return res.status(400).json({ success: false, message: 'Donor with this email already exists' });
      
      const newDonor = {
        donor_id: donorCounter++,
        donor_name: name,
        donor_type: donorType || 'Restaurant',
        phone, email, street, city, state, pincode
      };
      donors.push(newDonor);
      return res.json({ success: true, user: { ...newDonor, name: newDonor.donor_name, role: 'donor' } });
    }

    if (role === 'ngo') {
      const existing = ngos.find(n => n.email === email);
      if (existing) return res.status(400).json({ success: false, message: 'NGO with this email already exists' });

      const newNgo = {
        ngo_id: ngoCounter++,
        ngo_name: name,
        phone, email, street, city, state, pincode
      };
      ngos.push(newNgo);
      return res.json({ success: true, user: { ...newNgo, name: newNgo.ngo_name, role: 'ngo' } });
    }

    return res.status(400).json({ success: false, message: 'Invalid registration role' });
  });

  // --- DONORS API ---
  app.get('/api/donors', (req: Request, res: Response) => {
    res.json(donors);
  });
  app.post('/api/donors', (req: Request, res: Response) => {
    const newDonor = { donor_id: donorCounter++, ...req.body };
    donors.push(newDonor);
    res.status(201).json(newDonor);
  });
  app.put('/api/donors/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const idx = donors.findIndex(d => d.donor_id === id);
    if (idx !== -1) {
      donors[idx] = { ...donors[idx], ...req.body };
      res.json(donors[idx]);
    } else {
      res.status(404).json({ error: 'Donor not found' });
    }
  });
  app.delete('/api/donors/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    donors = donors.filter(d => d.donor_id !== id);
    res.json({ success: true });
  });

  // --- NGOs API ---
  app.get('/api/ngos', (req: Request, res: Response) => {
    res.json(ngos);
  });
  app.post('/api/ngos', (req: Request, res: Response) => {
    const newNgo = { ngo_id: ngoCounter++, ...req.body };
    ngos.push(newNgo);
    res.status(201).json(newNgo);
  });
  app.put('/api/ngos/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const idx = ngos.findIndex(n => n.ngo_id === id);
    if (idx !== -1) {
      ngos[idx] = { ...ngos[idx], ...req.body };
      res.json(ngos[idx]);
    } else {
      res.status(404).json({ error: 'NGO not found' });
    }
  });
  app.delete('/api/ngos/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    ngos = ngos.filter(n => n.ngo_id !== id);
    res.json({ success: true });
  });

  // --- FOOD DONATIONS API ---
  app.get('/api/donations', (req: Request, res: Response) => {
    const mapped = food_donations.map(fd => {
      const donorObj = donors.find(d => d.donor_id === fd.donor_id);
      const ngoObj = ngos.find(n => n.ngo_id === fd.ngo_id);
      return {
        ...fd,
        donor_name: donorObj ? donorObj.donor_name : 'Unknown Donor',
        ngo_name: ngoObj ? ngoObj.ngo_name : undefined
      };
    });
    res.json(mapped);
  });

  app.post('/api/donations', (req: Request, res: Response) => {
    const { donor_id, food_name, quantity, unit, prepared_on, expiry_datetime, notes, status } = req.body;
    const newDonation = {
      donation_id: donationCounter++,
      donor_id: parseInt(donor_id),
      ngo_id: null,
      food_name,
      quantity: parseFloat(quantity),
      unit,
      prepared_on,
      expiry_datetime,
      status: status || 'Available',
      notes
    };
    food_donations.push(newDonation);
    res.status(201).json(newDonation);
  });

  app.put('/api/donations/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const idx = food_donations.findIndex(fd => fd.donation_id === id);
    if (idx !== -1) {
      food_donations[idx] = { ...food_donations[idx], ...req.body };
      res.json(food_donations[idx]);
    } else {
      res.status(404).json({ error: 'Donation not found' });
    }
  });

  app.delete('/api/donations/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    food_donations = food_donations.filter(fd => fd.donation_id !== id);
    res.json({ success: true });
  });

  // NGO Claim Donation
  app.post('/api/donations/:id/accept', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const { ngo_id } = req.body;
    const idx = food_donations.findIndex(fd => fd.donation_id === id && fd.status === 'Available');
    if (idx !== -1) {
      food_donations[idx].ngo_id = parseInt(ngo_id);
      food_donations[idx].status = 'Accepted';

      // Auto-create a pending Delivery job for the NGO's donation!
      // Assign to a random active delivery agent
      const agentId = agents.length > 0 ? agents[Math.floor(Math.random() * agents.length)].agent_id : 1;
      const newDel = {
        delivery_id: deliveryCounter++,
        donation_id: id,
        agent_id: agentId,
        pickup_datetime: null,
        delivered_datetime: null,
        status: 'Pending' as const
      };
      deliveries.push(newDel);

      res.json({ success: true, donation: food_donations[idx], delivery: newDel });
    } else {
      res.status(400).json({ success: false, message: 'Donation already claimed or not found' });
    }
  });

  // --- AGENTS API ---
  app.get('/api/agents', (req: Request, res: Response) => {
    res.json(agents);
  });
  app.post('/api/agents', (req: Request, res: Response) => {
    const newAgent = { agent_id: agentCounter++, ...req.body };
    agents.push(newAgent);
    res.status(201).json(newAgent);
  });
  app.put('/api/agents/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const idx = agents.findIndex(a => a.agent_id === id);
    if (idx !== -1) {
      agents[idx] = { ...agents[idx], ...req.body };
      res.json(agents[idx]);
    } else {
      res.status(404).json({ error: 'Agent not found' });
    }
  });
  app.delete('/api/agents/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    agents = agents.filter(a => a.agent_id !== id);
    res.json({ success: true });
  });

  // --- DELIVERIES API ---
  app.get('/api/deliveries', (req: Request, res: Response) => {
    const mapped = deliveries.map(del => {
      const matchingDonation = food_donations.find(fd => fd.donation_id === del.donation_id);
      const agentObj = agents.find(a => a.agent_id === del.agent_id);
      const ngoObj = matchingDonation ? ngos.find(n => n.ngo_id === matchingDonation.ngo_id) : null;
      return {
        ...del,
        agent_name: agentObj ? agentObj.agent_name : 'Unknown Agent',
        food_name: matchingDonation ? matchingDonation.food_name : 'Unknown Item',
        quantity: matchingDonation ? matchingDonation.quantity : 0,
        unit: matchingDonation ? matchingDonation.unit : 'units',
        ngo_name: ngoObj ? ngoObj.ngo_name : 'None Listed'
      };
    });
    res.json(mapped);
  });

  app.post('/api/deliveries', (req: Request, res: Response) => {
    const { donation_id, agent_id } = req.body;
    const newDel = {
      delivery_id: deliveryCounter++,
      donation_id: parseInt(donation_id),
      agent_id: parseInt(agent_id),
      pickup_datetime: null,
      delivered_datetime: null,
      status: 'Pending' as const
    };
    deliveries.push(newDel);
    res.status(201).json(newDel);
  });

  app.put('/api/deliveries/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const idx = deliveries.findIndex(d => d.delivery_id === id);
    if (idx !== -1) {
      deliveries[idx] = { ...deliveries[idx], ...req.body };
      res.json(deliveries[idx]);
    } else {
      res.status(404).json({ error: 'Delivery not found' });
    }
  });

  app.delete('/api/deliveries/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    deliveries = deliveries.filter(d => d.delivery_id !== id);
    res.json({ success: true });
  });

  // Agent updates status: Pending -> Picked Up -> Delivered
  app.post('/api/deliveries/:id/status', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const { status } = req.body; // Picked Up, Delivered
    const idx = deliveries.findIndex(d => d.delivery_id === id);
    if (idx !== -1) {
      deliveries[idx].status = status;
      const rightNow = new Date().toISOString().replace('T', ' ').substring(0, 19);
      if (status === 'Picked Up') {
        deliveries[idx].pickup_datetime = rightNow;
      } else if (status === 'Delivered') {
        deliveries[idx].delivered_datetime = rightNow;
      }

      // Sync food donation status
      const donationId = deliveries[idx].donation_id;
      const donIdx = food_donations.findIndex(fd => fd.donation_id === donationId);
      if (donIdx !== -1) {
        food_donations[donIdx].status = status;
      }

      // Auto-assign Recipient if none exists and status is "Delivered"
      if (status === 'Delivered') {
        const existingRecipient = recipients.find(r => r.delivery_id === id);
        if (!existingRecipient) {
          const names = ['Hope Shelter Homes', 'Grace Orphanage', 'Saint Jude Daycare', 'Sunrise Soup Kitchen'];
          const randomRecipient = {
            recipient_id: recipientCounter++,
            delivery_id: id,
            recipient_name: names[Math.floor(Math.random() * names.length)],
            phone: '989898' + String(Math.floor(1000 + Math.random() * 9000)),
            street: '108 Distribution Lane',
            city: 'Metro City',
            state: 'State X',
            pincode: '110022'
          };
          recipients.push(randomRecipient);
        }
      }

      res.json({ success: true, delivery: deliveries[idx] });
    } else {
      res.status(404).json({ success: false, message: 'Delivery job record not found' });
    }
  });

  // --- RECIPIENTS API ---
  app.get('/api/recipients', (req: Request, res: Response) => {
    const mapped = recipients.map(rec => {
      const depCount = dependents.filter(d => d.recipient_id === rec.recipient_id).length;
      return {
        ...rec,
        dependent_count: depCount
      };
    });
    res.json(mapped);
  });

  app.post('/api/recipients', (req: Request, res: Response) => {
    const newRec = { recipient_id: recipientCounter++, ...req.body };
    recipients.push(newRec);
    res.status(201).json(newRec);
  });

  app.put('/api/recipients/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const idx = recipients.findIndex(r => r.recipient_id === id);
    if (idx !== -1) {
      recipients[idx] = { ...recipients[idx], ...req.body };
      res.json(recipients[idx]);
    } else {
      res.status(404).json({ error: 'Recipient not found' });
    }
  });

  app.delete('/api/recipients/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    recipients = recipients.filter(r => r.recipient_id !== id);
    res.json({ success: true });
  });

  // --- DEPENDENTS API ---
  app.get('/api/dependents', (req: Request, res: Response) => {
    res.json(dependents);
  });

  app.post('/api/dependents', (req: Request, res: Response) => {
    const { recipient_id, dep_name, age, sex, birth_date } = req.body;
    const newDep = { recipient_id: parseInt(recipient_id), dep_name, age: parseInt(age), sex, birth_date };
    dependents.push(newDep);
    res.status(201).json(newDep);
  });

  app.delete('/api/dependents/:recipientId/:name', (req: Request, res: Response) => {
    const rId = parseInt(req.params.recipientId);
    const name = req.params.name;
    dependents = dependents.filter(d => !(d.recipient_id === rId && d.dep_name.toLowerCase() === name.toLowerCase()));
    res.json({ success: true });
  });

  // ==============================================
  // INTERACTIVE SQL SANDBOX COMPILER / API
  // ==============================================
  app.post('/api/sql-run', (req: Request, res: Response) => {
    const { sql } = req.body;
    if (!sql || typeof sql !== 'string') {
      return res.status(400).json({ error: 'SQL string query missing' });
    }

    const query = sql.trim().replace(/\s+/g, ' ').toLowerCase();

    // 1. Available Food Report
    if (query.includes('status=\'available\'') && query.includes('food_donation')) {
      const avail = food_donations.filter(fd => fd.status === 'Available');
      const rows = avail.map(fd => [fd.donation_id, fd.food_name, fd.quantity, fd.unit, fd.expiry_datetime]);
      return res.json({
        headers: ['donation_id', 'food_name', 'quantity', 'unit', 'expiry_datetime'],
        rows
      });
    }

    // 2. Total Quantity By Donor
    if (query.includes('sum(fd.quantity)') && query.includes('donor') && query.includes('group by donor_name')) {
      const donorQuantities: { [key: string]: number } = {};
      donors.forEach(d => { donorQuantities[d.donor_name] = 0; });
      food_donations.forEach(fd => {
        const dObj = donors.find(d => d.donor_id === fd.donor_id);
        if (dObj) {
          donorQuantities[dObj.donor_name] += fd.quantity;
        }
      });
      const rows = Object.entries(donorQuantities).map(([name, sum]) => [name, parseFloat(sum.toFixed(2))]);
      return res.json({
        headers: ['donor_name', 'total_quantity'],
        rows
      });
    }

    // 3. Delivery Report
    if (query.includes('del.delivery_id') && query.includes('agent_name') && query.includes('ngo_name')) {
      const rows = deliveries.map(del => {
        const da = agents.find(a => a.agent_id === del.agent_id);
        const fd = food_donations.find(f => f.donation_id === del.donation_id);
        const nObj = fd ? ngos.find(n => n.ngo_id === fd.ngo_id) : null;
        return [
          del.delivery_id,
          da ? da.agent_name : 'N/A',
          nObj ? nObj.ngo_name : 'Unassigned',
          fd ? fd.food_name : 'N/A',
          del.status
        ];
      });
      return res.json({
        headers: ['delivery_id', 'agent_name', 'ngo_name', 'food_name', 'status'],
        rows
      });
    }

    // 4. NGO Receiving Highest Quantity
    if (query.includes('sum(fd.quantity)') && query.includes('order by total_quantity desc limit 1')) {
      const ngoQuantities: { [key: string]: number } = {};
      ngos.forEach(n => { ngoQuantities[n.ngo_name] = 0; });
      food_donations.forEach(fd => {
        if (fd.ngo_id) {
          const nObj = ngos.find(n => n.ngo_id === fd.ngo_id);
          if (nObj) {
            ngoQuantities[nObj.ngo_name] += fd.quantity;
          }
        }
      });
      const sorted = Object.entries(ngoQuantities).sort((a,b) => b[1] - a[1]);
      const top = sorted[0];
      const rows = top ? [[top[0], parseFloat(top[1].toFixed(2))]] : [];
      return res.json({
        headers: ['ngo_name', 'total_quantity'],
        rows
      });
    }

    // 5. Recipients With Number Of Dependents
    if (query.includes('count(d.dep_name)') && query.includes('recipient')) {
      const rows = recipients.map(r => {
        const count = dependents.filter(d => d.recipient_id === r.recipient_id).length;
        return [r.recipient_name, count];
      });
      return res.json({
        headers: ['recipient_name', 'no_of_dependents'],
        rows
      });
    }

    // Fallback: simple table dumps
    if (query.startsWith('select') && query.includes('from donor')) {
      return res.json({
        headers: ['donor_id', 'donor_name', 'donor_type', 'phone', 'email', 'street', 'city', 'state'],
        rows: donors.map(d => [d.donor_id, d.donor_name, d.donor_type, d.phone, d.email, d.street, d.city, d.state])
      });
    }
    if (query.startsWith('select') && (query.includes('from ngo') || query.includes('from ngos'))) {
      return res.json({
        headers: ['ngo_id', 'ngo_name', 'phone', 'email', 'street', 'city', 'state'],
        rows: ngos.map(n => [n.ngo_id, n.ngo_name, n.phone, n.email, n.street, n.city, n.state])
      });
    }
    if (query.startsWith('select') && query.includes('from food_donation')) {
      return res.json({
        headers: ['donation_id', 'donor_id', 'ngo_id', 'food_name', 'quantity', 'unit', 'status'],
        rows: food_donations.map(f => [f.donation_id, f.donor_id, f.ngo_id, f.food_name, f.quantity, f.unit, f.status])
      });
    }
    if (query.startsWith('select') && query.includes('from delivery_agent')) {
      return res.json({
        headers: ['agent_id', 'agent_name', 'phone', 'vehicle_no'],
        rows: agents.map(a => [a.agent_id, a.agent_name, a.phone, a.vehicle_no])
      });
    }

    return res.status(400).json({
      error: `SQL Syntax Error or Unsupported mock query. Feel free to use one of the 5 pre-configured reports, or 'SELECT * FROM DONOR' or 'SELECT * FROM NGO'.`
    });
  });

  // Serve static assets in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Food Waste express server running on http://localhost:${PORT}`);
  });
}

startServer();
