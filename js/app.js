// js/app.js - System Bootstrap & Entry Point

const App = {
    init() {
        // Init config elements
        const settings = Store.getAll('settings');
        if(settings && settings.companyName) {
            document.getElementById('topCompany').textContent = settings.companyName;
        }

        // Register Modules in Router
        Router.init();
        
        if(typeof Dashboard !== 'undefined') Router.register('dashboard', Dashboard);
        if(typeof Finance !== 'undefined') Router.register('finance', Finance);
        if(typeof Inventory !== 'undefined') Router.register('inventory', Inventory);
        if(typeof Purchases !== 'undefined') Router.register('purchases', Purchases);
        if(typeof Sales !== 'undefined') Router.register('sales', Sales);
        if(typeof CRM !== 'undefined') Router.register('crm', CRM);
        if(typeof HR !== 'undefined') Router.register('hr', HR);
        if(typeof Settings !== 'undefined') Router.register('settings', Settings);

        // Reactivity binding
        document.addEventListener('storeUpdated', (e) => {
            this.updateGlobalReactivity();
        });

        // Start App
        this.updateGlobalReactivity();
        
        const initialHash = window.location.hash.replace('#', '');
        if (initialHash && Router.routes[initialHash]) {
            Router.navigate(initialHash);
        } else {
            Router.navigate('dashboard');
        }
    },

    updateGlobalReactivity() {
        // Notification Badge (Low stock items)
        const inventory = Store.getAll('inventory');
        const lowStock = inventory.filter(i => i.stock <= i.minStock).length;
        const badge = document.getElementById('notifBadge');
        if (badge) {
            badge.textContent = lowStock;
            if (lowStock > 0) badge.classList.remove('hidden');
            else badge.classList.add('hidden');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
