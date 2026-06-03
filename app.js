/**
 * Lógica do Cliente - Código Agente de Vendas
 * Validação, captura de tráfego, persistência e redirecionamento.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // Custom GPT Destination Link
  const DESTINATION_URL = "https://chatgpt.com/g/g-697541ae0a788191be4feb5ad7a3346d-codigo-conversao-de-vendas";
  
  // DOM Elements
  const form = document.getElementById('access-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const submitBtn = document.getElementById('submit-btn');
  
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  
  // Admin Dashboard Elements
  const adminTrigger = document.getElementById('admin-trigger');
  const adminModal = document.getElementById('admin-modal');
  const modalClose = document.getElementById('modal-close');
  const modalOverlay = document.getElementById('modal-overlay');
  const leadsTbody = document.getElementById('leads-tbody');
  const noLeadsMsg = document.getElementById('no-leads-msg');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const btnClearLocal = document.getElementById('btn-clear-local');

  // Parse UTM parameters from URL
  function getUTMParams() {
    const params = new URLSearchParams(window.location.search);
    const utms = {};
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    
    utmKeys.forEach(key => {
      if (params.has(key)) {
        utms[key] = params.get(key);
      }
    });
    
    return Object.keys(utms).length > 0 ? utms : null;
  }

  // Get Traffic Source Information
  function getTrafficSource() {
    const utms = getUTMParams() || {};
    const referrer = document.referrer ? new URL(document.referrer).hostname : 'Direto';
    
    return {
      utm_source: utms.utm_source || '',
      utm_medium: utms.utm_medium || '',
      utm_campaign: utms.utm_campaign || '',
      referrer: referrer
    };
  }

  // Inline Validation Helpers
  function validateName() {
    const value = nameInput.value.trim();
    const group = nameInput.closest('.input-group');
    
    if (value.length < 2) {
      group.classList.add('invalid');
      return false;
    } else {
      group.classList.remove('invalid');
      return true;
    }
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    const group = emailInput.closest('.input-group');
    // Simple but highly effective RFC 5322 email regex
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (!emailRegex.test(value)) {
      group.classList.add('invalid');
      return false;
    } else {
      group.classList.remove('invalid');
      return true;
    }
  }

  // Live input validation listeners
  nameInput.addEventListener('input', validateName);
  nameInput.addEventListener('blur', validateName);
  emailInput.addEventListener('input', validateEmail);
  emailInput.addEventListener('blur', validateEmail);

  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    
    if (!isNameValid || !isEmailValid) {
      // Focus on first invalid input
      if (!isNameValid) {
        nameInput.focus();
      } else {
        emailInput.focus();
      }
      return;
    }
    
    // Set loading state
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const traffic = getTrafficSource();
    
    const leadData = {
      name: name,
      email: email,
      timestamp: new Date().toISOString(),
      localTime: new Date().toLocaleString('pt-BR'),
      trafficSource: traffic,
      referrer: traffic.referrer
    };
    
    // 1. Save locally in localStorage (Robust fallback)
    saveLeadToLocalStorage(leadData);
    
    // 2. Dispatch to Local Server API asynchronously with a max 1.5s timeout
    try {
      await Promise.race([
        saveLeadToServer(leadData),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1500))
      ]);
    } catch (err) {
      console.warn("Server API capture failed or timed out. Redirecting using client storage fallback.", err);
    }
    
    // 3. Instant Redirect
    window.location.href = DESTINATION_URL;
  });

  // LocalStorage helper functions
  function saveLeadToLocalStorage(lead) {
    try {
      const existingLeads = JSON.parse(localStorage.getItem('comercial_leads') || '[]');
      existingLeads.push(lead);
      localStorage.setItem('comercial_leads', JSON.stringify(existingLeads));
    } catch (e) {
      console.error("Erro ao gravar leads no localStorage", e);
    }
  }

  // Server HTTP capture helper
  async function saveLeadToServer(lead) {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(lead)
    });
    
    if (!response.ok) {
      throw new Error(`Erro na API do Servidor: ${response.status}`);
    }
    return await response.json();
  }

  // ----------------------------------------------------
  // ADMIN DASHBOARD & LEADS VIEWER MODAL
  // ----------------------------------------------------
  
  // Open Modal
  function openAdminDashboard() {
    adminModal.classList.add('open');
    renderLeadsTable();
  }
  
  // Close Modal
  function closeAdminDashboard() {
    adminModal.classList.remove('open');
  }

  adminTrigger.addEventListener('click', openAdminDashboard);
  modalClose.addEventListener('click', closeAdminDashboard);
  modalOverlay.addEventListener('click', closeAdminDashboard);
  
  // Key shortcut to open admin (Ctrl + Shift + L)
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) {
      e.preventDefault();
      openAdminDashboard();
    }
  });

  // Retrieve leads from LocalStorage and attempt to fetch from backend (merging lists)
  async function fetchAllLeads() {
    let localLeads = [];
    try {
      localLeads = JSON.parse(localStorage.getItem('comercial_leads') || '[]');
    } catch(e) {
      console.error(e);
    }

    try {
      const response = await fetch('/api/leads');
      if (response.ok) {
        const serverLeads = await response.json();
        // Simple merge using Email as unique key, prioritizing newer or server entries
        const mergedMap = new Map();
        localLeads.forEach(l => mergedMap.set(l.email, l));
        serverLeads.forEach(l => mergedMap.set(l.email, l));
        return Array.from(mergedMap.values()).sort((a, b) => new Date(b.timestamp || b.date) - new Date(a.timestamp || a.date));
      }
    } catch (err) {
      // Server down, just sort and return local storage
      return localLeads.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
    
    return localLeads.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Render leads inside table
  async function renderLeadsTable() {
    leadsTbody.innerHTML = '';
    const leads = await fetchAllLeads();
    
    if (leads.length === 0) {
      noLeadsMsg.style.display = 'block';
      return;
    }
    
    noLeadsMsg.style.display = 'none';
    
    leads.forEach(lead => {
      const tr = document.createElement('tr');
      
      const name = lead.name || '';
      const email = lead.email || '';
      const date = lead.localTime || new Date(lead.timestamp || lead.date).toLocaleString('pt-BR');
      
      const utmObj = lead.trafficSource || {};
      const utmStr = utmObj.utm_source 
        ? `${utmObj.utm_source} (${utmObj.utm_medium || 'N/A'})` 
        : 'Orgânico/Direto';
        
      const referrer = lead.referrer || 'Direto';
      
      tr.innerHTML = `
        <td title="${name}"><strong>${escapeHTML(name)}</strong></td>
        <td title="${email}">${escapeHTML(email)}</td>
        <td>${escapeHTML(date)}</td>
        <td>${escapeHTML(utmStr)}</td>
        <td title="${referrer}">${escapeHTML(referrer)}</td>
      `;
      leadsTbody.appendChild(tr);
    });
  }

  // Client Side CSV Exporter
  btnExportCsv.addEventListener('click', async () => {
    // If backend is active, download directly from backend file to avoid client loss
    try {
      const response = await fetch('/api/leads');
      if (response.ok) {
        window.location.href = '/api/leads/export';
        return;
      }
    } catch(e) {
      console.warn("Servidor inativo. Exportando dados locais via Client-side.");
    }
    
    // Client-side CSV Fallback
    const leads = await fetchAllLeads();
    if (leads.length === 0) {
      alert('Nenhum lead disponível para exportar.');
      return;
    }
    
    let csvContent = '\uFEFF'; // Excel BOM
    csvContent += 'Nome,Email,Data,Hora Local,UTM Source,UTM Medium,UTM Campaign,Referrer\n';
    
    leads.forEach(lead => {
      const u = lead.trafficSource || {};
      const date = lead.timestamp || lead.date || '';
      const localTime = lead.localTime || new Date(date).toLocaleString('pt-BR');
      
      const row = [
        `"${(lead.name || '').replace(/"/g, '""')}"`,
        `"${(lead.email || '').replace(/"/g, '""')}"`,
        `"${date}"`,
        `"${localTime}"`,
        `"${(u.utm_source || '').replace(/"/g, '""')}"`,
        `"${(u.utm_medium || '').replace(/"/g, '""')}"`,
        `"${(u.utm_campaign || '').replace(/"/g, '""')}"`,
        `"${(lead.referrer || lead.referrer || 'Direto').replace(/"/g, '""')}"`
      ].join(',');
      csvContent += row + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "leads_comercial_local.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // Clear LocalStorage Database
  btnClearLocal.addEventListener('click', () => {
    if (confirm('Tem certeza que deseja apagar todos os leads do seu navegador? Os dados salvos no servidor (leads.json) NÃO serão apagados.')) {
      localStorage.removeItem('comercial_leads');
      renderLeadsTable();
    }
  });

  // Escape HTML helper
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
  }

});
