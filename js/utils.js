// js/utils.js - Helper functions

const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    },

    generateId() {
        return Math.floor(Math.random() * 1000000);
    },
    
    generateInvoiceNumber() {
        return 'INV-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }
};
