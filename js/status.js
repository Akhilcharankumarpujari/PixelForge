/* ═══════════════════════════════════════════
   STATUS TRACKING LOGIC
═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    const statusContainer = document.getElementById('statusContainer');
    const urlParams = new URLSearchParams(window.location.search);
    const leadId = urlParams.get('id');

    // Helper to get badge details based on status string
    function getBadgeConfig(status) {
        switch(status) {
            case 'under-review': 
                return { class: 'blue', icon: 'fa-search', text: 'Under Review' };
            case 'contacted': 
                return { class: 'yellow', icon: 'fa-envelope-open-text', text: 'Contacted' };
            case 'in-progress': 
                return { class: 'purple', icon: 'fa-hammer', text: 'In Progress' };
            case 'completed': 
                return { class: 'green', icon: 'fa-check-double', text: 'Completed' };
            default: 
                return { class: 'error', icon: 'fa-question-circle', text: 'Unknown' };
        }
    }

    // Attempt to load from LocalStorage
    const savedLeads = JSON.parse(localStorage.getItem('pf_leads') || '[]');
    const lead = savedLeads.find(l => l.id === leadId);

    if (lead) {
        const badge = getBadgeConfig(lead.status);
        
        statusContainer.innerHTML = `
            <div class="status-icon-wrap">
                <i class="fas fa-rocket"></i>
            </div>
            <h2>Thanks, ${lead.name.split(' ')[0]}!</h2>
            <p>Your project idea <strong>"${lead.title}"</strong> has been successfully submitted.<br>
            Our team will contact you soon with pricing and execution plan.</p>
            
            <div class="current-status">
                <div class="status-label">Current Request Status</div>
                <div class="badge ${badge.class}">
                    <i class="fas ${badge.icon}"></i> ${badge.text}
                </div>
            </div>
            
            <a href="index.html" class="btn btn-outline btn-home"><i class="fas fa-arrow-left"></i> Back to Home</a>
        `;
    } else {
        // ID not found or missing
        statusContainer.innerHTML = `
            <div class="status-icon-wrap" style="color: var(--red); background: rgba(239, 68, 68, 0.1); animation: none;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h2>Request Not Found</h2>
            <p>We couldn't track that request ID. Make sure you used the correct link.</p>
            <a href="index.html" class="btn btn-outline btn-home"><i class="fas fa-arrow-left"></i> Back to Home</a>
        `;
    }
});
