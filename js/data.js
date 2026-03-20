// js/data.js - Seed data and localStorage wrapper

const Storage = {
    init() {
        if (!localStorage.getItem('axon_erp_initialized')) {
            this.seedData();
            localStorage.setItem('axon_erp_initialized', 'true');
        }
    },
    
    seedData() {
        const inventory = [
            { id: 1, sku: 'LAP-001', name: 'Laptop ThinkPad T14', category: 'Laptops', price: 1250, stock: 15, minStock: 5 },
            { id: 2, sku: 'MON-021', name: 'Monitor Dell 27" 4K', category: 'Periféricos', price: 350, stock: 4, minStock: 10 }, // Bajo stock
            { id: 3, sku: 'MOU-55', name: 'Mouse Inalámbrico Logitech', category: 'Periféricos', price: 25, stock: 45, minStock: 15 },
            { id: 4, sku: 'SRV-09', name: 'Servidor HP ProLiant', category: 'Servidores', price: 3200, stock: 2, minStock: 2 }
        ];

        const clients = [
            { id: 1, name: 'Tech Solutions SA', email: 'contacto@techsolutions.com', phone: '+123456789', status: 'Activo' },
            { id: 2, name: 'Global Corp', email: 'compras@globalcorp.net', phone: '+987654321', status: 'Inactivo' },
            { id: 3, name: 'Innovate LLC', email: 'hello@innovatellc.io', phone: '+112233445', status: 'Activo' }
        ];

        const sales = [
            { id: 1001, clientId: 1, clientName: 'Tech Solutions SA', date: '2026-03-20', total: 2850, status: 'Entregado' },
            { id: 1002, clientId: 3, clientName: 'Innovate LLC', date: '2026-03-22', total: 1250, status: 'Procesando' },
            { id: 1003, clientId: 1, clientName: 'Tech Solutions SA', date: '2026-03-25', total: 350, status: 'Pendiente' }
        ];

        localStorage.setItem('axon_inventory', JSON.stringify(inventory));
        localStorage.setItem('axon_clients', JSON.stringify(clients));
        localStorage.setItem('axon_sales', JSON.stringify(sales));
    },

    get(key) {
        return JSON.parse(localStorage.getItem(`axon_${key}`) || '[]');
    },

    set(key, data) {
        localStorage.setItem(`axon_${key}`, JSON.stringify(data));
    },

    add(key, item) {
        const data = this.get(key);
        item.id = data.length > 0 ? Math.max(...data.map(d => d.id)) + 1 : 1;
        data.push(item);
        this.set(key, data);
        return item;
    },

    update(key, id, updatedItem) {
        const data = this.get(key);
        const index = data.findIndex(item => item.id == id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updatedItem };
            this.set(key, data);
        }
    },

    delete(key, id) {
        let data = this.get(key);
        data = data.filter(item => item.id != id);
        this.set(key, data);
    }
};

Storage.init();
