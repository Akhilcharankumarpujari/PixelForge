/* ═══════════════════════════════════════════
   ADMIN DASHBOARD LOGIC
═══════════════════════════════════════════ */

/* ─── EmailJS Configuration ───────────────
   Sign up at https://www.emailjs.com/
   Replace the placeholders below with your actual IDs.
────────────────────────────────────────── */
const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';   // From EmailJS → Account → API Keys
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';   // From EmailJS → Email Services
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';  // From EmailJS → Email Templates

// Initialize EmailJS
(function() {
  if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  /* ────────────────────────────────────────
     DOM Elements
  ──────────────────────────────────────── */
  const loginOverlay = document.getElementById('loginOverlay');
  const dashboardApp = document.getElementById('dashboardApp');
  const loginForm = document.getElementById('adminLoginForm');
  const loginError = document.getElementById('loginError');
  const logoutBtn = document.getElementById('logoutBtn');

  const navItems = document.querySelectorAll('.nav-item[data-view]');
  const viewSections = document.querySelectorAll('.view-section');

  const tableBody = document.getElementById('leadsTableBody');
  const noLeadsMsg = document.getElementById('noLeadsMsg');

  // Modal elements
  const leadModal    = document.getElementById('leadModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalBody    = document.getElementById('leadModalBody');
  const saveLeadBtn  = document.getElementById('saveLeadBtn');
  const deleteLeadBtn = document.getElementById('deleteLeadBtn');
  const sendEmailBtn = document.getElementById('sendEmailBtn');

  let currentEditingId = null;
  let currentEditingLead = null;

  /* ────────────────────────────────────────
     Authentication (Mock)
  ──────────────────────────────────────── */
  // Check if already logged in
  if (localStorage.getItem('pf_admin_auth') === 'true') {
    showDashboard();
  }

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value.trim();
    const pass = document.getElementById('adminPass').value;

    if (email === 'admin@pixelforge.com' && pass === 'pixeladmin@2005') {
      localStorage.setItem('pf_admin_auth', 'true');
      showDashboard();
    } else {
      loginError.classList.remove('hidden');
      setTimeout(() => loginError.classList.add('hidden'), 3000);
    }
  });

  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('pf_admin_auth');
    dashboardApp.classList.add('hidden');
    loginOverlay.classList.remove('hidden');
    document.getElementById('adminPass').value = '';
  });

  function showDashboard() {
    loginOverlay.classList.add('hidden');
    dashboardApp.classList.remove('hidden');
    renderDashboard();
  }

  /* ────────────────────────────────────────
     Navigation
  ──────────────────────────────────────── */
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      // Update active state
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      
      // Update view
      const targetView = item.getAttribute('data-view');
      viewSections.forEach(section => {
        section.classList.add('hidden');
        if (section.id === `view-${targetView}`) {
          section.classList.remove('hidden');
        }
      });
      
      // Refresh data if needed
      if (targetView === 'overview' || targetView === 'leads') {
        renderDashboard();
      }
    });
  });

  /* ────────────────────────────────────────
     Core Data Rendering
  ──────────────────────────────────────── */
  function getLeads() {
    return JSON.parse(localStorage.getItem('pf_leads') || '[]');
  }

  function saveLeads(data) {
    localStorage.setItem('pf_leads', JSON.stringify(data));
    renderDashboard();
  }

  function renderDashboard() {
    const leads = getLeads();

    // 1. Update Metrics
    const total = leads.length;
    const isNew = leads.filter(l => l.status === 'under-review').length;
    const inProg = leads.filter(l => l.status === 'in-progress').length;
    const completed = leads.filter(l => l.status === 'completed').length;

    animateValue('count-total', 0, total, 1000);
    animateValue('count-new', 0, isNew, 1000);
    animateValue('count-progress', 0, inProg, 1000);
    animateValue('count-completed', 0, completed, 1000);

    // 2. Render Table
    tableBody.innerHTML = '';
    if (leads.length === 0) {
      noLeadsMsg.classList.remove('hidden');
    } else {
      noLeadsMsg.classList.add('hidden');
      
      // Sort newest first roughly based on array pos (since we don't have true timestamps for all yet)
      const sortedLeads = [...leads].reverse(); 

      sortedLeads.forEach(lead => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${lead.date}</td>
          <td class="client-info">
            <strong>${lead.name}</strong>
            <span>${lead.email}</span>
          </td>
          <td><strong>${lead.title}</strong></td>
          <td>${lead.budget || 'N/A'}</td>
          <td>${getStatusBadge(lead.status)}</td>
          <td>
            <button class="action-btn view-btn" data-id="${lead.id}" title="View Details">
              <i class="fas fa-eye"></i>
            </button>
          </td>
        `;
        tableBody.appendChild(tr);
      });

      // Bind View Buttons
      document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          openLeadModal(id);
        });
      });
    }
  }

  function getStatusBadge(status) {
    switch(status) {
      case 'under-review': return '<span class="status-badge status-under-review">Under Review</span>';
      case 'contacted': return '<span class="status-badge status-contacted">Contacted</span>';
      case 'in-progress': return '<span class="status-badge status-progress">In Progress</span>';
      case 'completed': return '<span class="status-badge status-completed">Completed</span>';
      default: return '<span class="status-badge">Unknown</span>';
    }
  }

  /* ────────────────────────────────────────
     Modal Actions (View / Edit / Delete)
  ──────────────────────────────────────── */
  function openLeadModal(id) {
    const leads = getLeads();
    const lead = leads.find(l => l.id === id);
    if(!lead) return;

    currentEditingId   = id;
    currentEditingLead = lead;  // store for email button
    
    // Create WhatsApp Link safely
    const cleanPhone = (lead.phone || '').replace(/\D/g,'');
    const waLink = cleanPhone ? `https://wa.me/${cleanPhone}` : '#';

    modalBody.innerHTML = `
      <div class="flex-row">
        <div class="detail-group">
          <label>Client Name</label>
          <p><strong>${lead.name}</strong></p>
        </div>
        <div class="detail-group">
          <label>Date Submitted</label>
          <p>${lead.date}</p>
        </div>
      </div>
      
      <div class="flex-row">
        <div class="detail-group">
          <label>Email Address</label>
          <p><a href="mailto:${lead.email}" style="color:var(--cyan);text-decoration:none;">${lead.email}</a></p>
        </div>
        <div class="detail-group">
          <label>Phone Number</label>
          <p>${lead.phone || 'Not provided'} 
            ${cleanPhone ? `<a href="${waLink}" target="_blank" class="whatsapp-btn"><i class="fab fa-whatsapp"></i> Chat</a>` : ''}
          </p>
        </div>
      </div>

      <div class="detail-group">
        <label>Project Title</label>
        <p><strong>${lead.title}</strong></p>
      </div>

      <div class="detail-group">
        <label>Project Description</label>
        <div class="desc-box">${lead.desc}</div>
      </div>

      <div class="flex-row">
        <div class="detail-group">
          <label>Budget Range</label>
          <p>${lead.budget || 'Not specified'}</p>
        </div>
      </div>

      <hr style="border-color: var(--border); margin: 1.5rem 0;">

      <div class="detail-group status-updater">
        <label>Project Status</label>
        <select id="editStatus">
          <option value="under-review" ${lead.status==='under-review'?'selected':''}>Under Review</option>
          <option value="contacted" ${lead.status==='contacted'?'selected':''}>Contacted</option>
          <option value="in-progress" ${lead.status==='in-progress'?'selected':''}>In Progress</option>
          <option value="completed" ${lead.status==='completed'?'selected':''}>Completed</option>
        </select>
      </div>

      <div class="detail-group admin-notes">
        <label>Admin Notes</label>
        <textarea id="editNotes" placeholder="Add private notes about this lead...">${lead.notes || ''}</textarea>
      </div>
    `;

    leadModal.classList.remove('hidden');
  }

  closeModalBtn.addEventListener('click', () => {
    leadModal.classList.add('hidden');
    currentEditingId = null;
  });

  // Close modal on click outside
  window.addEventListener('click', (e) => {
    if (e.target === leadModal) {
      leadModal.classList.add('hidden');
      currentEditingId = null;
    }
  });

  saveLeadBtn.addEventListener('click', () => {
    if (!currentEditingId) return;
    
    const leads = getLeads();
    const index = leads.findIndex(l => l.id === currentEditingId);
    if (index !== -1) {
      leads[index].status = document.getElementById('editStatus').value;
      leads[index].notes = document.getElementById('editNotes').value;
      saveLeads(leads);
      leadModal.classList.add('hidden');
    }
  });

  deleteLeadBtn.addEventListener('click', () => {
    if (!currentEditingId) return;
    if (confirm("Are you sure you want to delete this lead permanently?")) {
      let leads = getLeads();
      leads = leads.filter(l => l.id !== currentEditingId);
      saveLeads(leads);
      leadModal.classList.add('hidden');
    }
  });

  /* ────────────────────────────────────────
     Send Review Email
  ──────────────────────────────────────── */
  sendEmailBtn.addEventListener('click', () => {
    if (!currentEditingLead) return;

    const lead = currentEditingLead;

    // Check EmailJS is configured
    if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
      // Demo mode: simulate send
      console.log('--- EMAILJS DEMO MODE (not yet configured) ---');
      console.log('Would send to:', lead.email);
      console.log('Subject: Your Project is Under Review 🚀');
      console.log(`Message:\nHi ${lead.name},\nThank you for submitting your project idea.\nOur team is currently reviewing your requirements carefully.\nWe will get back to you soon with:\n✔ Project plan\n✔ Pricing details\nWe appreciate your patience.\n– PixelForge Studio Team`);
      showToast(`✅ Demo: Email "sent" to ${lead.email}`, false);
    } else {
      // Real EmailJS send
      const templateParams = {
        to_name:  lead.name,
        to_email: lead.email,
        project_title: lead.title,
        from_name: 'PixelForge Studio Team'
      };

      const btn = sendEmailBtn;
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

      emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(() => {
          showToast('Email sent successfully! ✅', false);
        })
        .catch((err) => {
          console.error('EmailJS error:', err);
          showToast('Failed to send email. Check console.', true);
        })
        .finally(() => {
          btn.disabled = false;
          btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Review Email';
        });
    }

    // Auto-update status to 'contacted' after sending
    const leads = getLeads();
    const idx = leads.findIndex(l => l.id === lead.id);
    if (idx !== -1 && leads[idx].status === 'under-review') {
      leads[idx].status = 'contacted';
      saveLeads(leads);
      // Update the select dropdown inside the open modal
      const sel = document.getElementById('editStatus');
      if (sel) sel.value = 'contacted';
    }
  });

  /* ────────────────────────────────────────
     Helpers
  ──────────────────────────────────────── */
  function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      obj.innerHTML = Math.floor(progress * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }

  function showToast(message, isError = false) {
    const toast = document.getElementById('emailToast');
    const msg   = document.getElementById('emailToastMsg');
    msg.textContent = message;
    toast.classList.toggle('error-toast', isError);
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 4000);
  }

});
