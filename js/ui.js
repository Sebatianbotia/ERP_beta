// js/ui.js - View management and UI interactions

const UI = {
    init() {
        this.cacheDOM();
        this.bindEvents();
    },

    cacheDOM() {
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.sidebar = document.getElementById('sidebar');
        this.modalOverlay = document.getElementById('modal-container');
        this.modalTitle = document.getElementById('modal-title');
        this.modalBody = document.getElementById('modal-body');
        this.modalSave = document.getElementById('modal-save');
        this.toastContainer = document.getElementById('toast-container');
    },

    bindEvents() {
        this.sidebarToggle.addEventListener('click', () => {
            this.sidebar.classList.toggle('collapsed');
        });

        document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
        document.getElementById('modal-cancel').addEventListener('click', () => this.closeModal());
        
        // Setup table search filtering globally
        document.addEventListener('input', (e) => {
            if(e.target.matches('.search-box input')) {
                // Global search mock
            }
        });
    },

    // Modal Operations
    openModal(title, contentHTML, onSaveCallback) {
        this.modalTitle.textContent = title;
        this.modalBody.innerHTML = contentHTML;
        
        // Remove old listeners by cloning
        const newSaveBtn = this.modalSave.cloneNode(true);
        this.modalSave.parentNode.replaceChild(newSaveBtn, this.modalSave);
        this.modalSave = newSaveBtn;

        if (onSaveCallback) {
            this.modalSave.style.display = 'block';
            this.modalSave.addEventListener('click', () => {
                if(onSaveCallback()) {
                    this.closeModal();
                }
            });
        } else {
            this.modalSave.style.display = 'none';
        }

        this.modalOverlay.classList.remove('hidden');
    },

    closeModal() {
        this.modalOverlay.classList.add('hidden');
    },

    // Toast Notifications
    showToast(title, message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = 'ℹ️';
        if(type==='success') icon = '✅';
        if(type==='error') icon = '❌';
        if(type==='warning') icon = '⚠️';

        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-content">
                ${title ? `<h4>${title}</h4>` : ''}
                <p>${message}</p>
            </div>
        `;

        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('closing');
            toast.addEventListener('animationend', () => toast.remove());
        }, 4000);
    },

    confirm(message, onConfirm) {
        this.openModal('Confirmación Requerida', `<div style="text-align:center; padding: 2rem 0;"><i style="font-size:3rem;color:var(--color-warning);">⚠️</i><p style="margin-top:1rem;font-size:1.1rem;">${message}</p></div>`, () => {
            onConfirm();
            return true;
        });
    },

    emptyStateText(colSpan, message = "No hay datos disponibles") {
        return `<tr><td colspan="${colSpan}"><div class="empty-state"><i>📂</i><p>${message}</p></div></td></tr>`;
    }
};

UI.init();
