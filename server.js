const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

const LEADS_FILE = path.join(__dirname, 'leads.json');

// Helper to read leads
function readLeads() {
  try {
    if (!fs.existsSync(LEADS_FILE)) {
      return [];
    }
    const data = fs.readFileSync(LEADS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading leads file:', err);
    return [];
  }
}

// Helper to write leads
function writeLeads(leads) {
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing leads file:', err);
    return false;
  }
}

// POST endpoint to capture leads
app.post('/api/leads', (req, res) => {
  const { name, email, trafficSource, referrer } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Nome e E-mail são obrigatórios.' });
  }

  const leads = readLeads();
  
  const newLead = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    name,
    email,
    date: new Date().toISOString(),
    localTime: new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
    trafficSource: trafficSource || {},
    referrer: referrer || 'Direto'
  };

  leads.push(newLead);
  const success = writeLeads(leads);

  if (success) {
    return res.status(201).json({ message: 'Lead salvo com sucesso!', lead: newLead });
  } else {
    return res.status(500).json({ error: 'Erro ao salvar o lead no servidor.' });
  }
});

// GET endpoint to fetch all leads (for export/admin)
app.get('/api/leads', (req, res) => {
  const leads = readLeads();
  res.json(leads);
});

// GET endpoint to export leads as CSV
app.get('/api/leads/export', (req, res) => {
  const leads = readLeads();
  if (leads.length === 0) {
    return res.send('Nome,Email,Data,Hora Local,UTM Source,UTM Medium,UTM Campaign,Referrer\n');
  }

  let csvContent = '\uFEFF'; // UTF-8 BOM for Excel compatibility
  csvContent += 'Nome,Email,Data,Hora Local,UTM Source,UTM Medium,UTM Campaign,Referrer\n';

  leads.forEach(lead => {
    const u = lead.trafficSource || {};
    const row = [
      `"${(lead.name || '').replace(/"/g, '""')}"`,
      `"${(lead.email || '').replace(/"/g, '""')}"`,
      `"${lead.date}"`,
      `"${lead.localTime}"`,
      `"${(u.utm_source || '').replace(/"/g, '""')}"`,
      `"${(u.utm_medium || '').replace(/"/g, '""')}"`,
      `"${(u.utm_campaign || '').replace(/"/g, '""')}"`,
      `"${(lead.referrer || '').replace(/"/g, '""')}"`
    ].join(',');
    csvContent += row + '\n';
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=leads_comercial.csv');
  res.status(200).send(csvContent);
});

// Serve the index.html on root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
  console.log(`Visualizar leads: http://localhost:${PORT}/api/leads`);
  console.log(`Exportar leads CSV: http://localhost:${PORT}/api/leads/export`);
  console.log(`==================================================`);
});
