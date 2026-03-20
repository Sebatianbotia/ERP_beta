// js/seed.js - Realistic Initial Data for Enterprise

const Seed = {
    init() {
        if (!localStorage.getItem('axon_db_seeded')) {
            this.seedAll();
            localStorage.setItem('axon_db_seeded', 'true');
        }
    },

    seedAll() {
        const today = new Date().toISOString().split('T')[0];
        
        // --- SETTINGS ---
        Store.setAll('settings', {
            companyName: 'Axon Industrial Solutions',
            currency: 'USD',
            taxRate: 16
        });

        // --- INVENTORY ---
        const inventory = [
            { id: 101, sku: 'IND-SENS-01', name: 'Sensor de Temperatura Industrial', category: 'Sensores', price: 120.00, cost: 45.00, stock: 45, minStock: 20, supplier: 'Omron Corp' },
            { id: 102, sku: 'PWR-SUP-500W', name: 'Fuente de Poder 500W DIN', category: 'Energía', price: 85.50, cost: 35.00, stock: 12, minStock: 15, supplier: 'MeanWell' }, // Low stock
            { id: 103, sku: 'PLC-S7-1200', name: 'Autómata PLC Siemens S7', category: 'Control', price: 450.00, cost: 310.00, stock: 5, minStock: 5, supplier: 'Siemens' },
            { id: 104, sku: 'RBT-ARM-X1', name: 'Brazo Robótico Ensamblaje', category: 'Robótica', price: 3500.00, cost: 2100.00, stock: 2, minStock: 1, supplier: 'KUKA' },
            { id: 105, sku: 'CBL-ETH-CAT6', name: 'Cable Ethernet Blindado M (Bobina 100m)', category: 'Cableado', price: 150.00, cost: 60.00, stock: 8, minStock: 10, supplier: 'Belden' } // Low stock
        ];
        Store.setAll('inventory', inventory);

        // --- CRM (Clientes) ---
        const clients = [
            { id: 201, name: 'TechManufacture Global', contact: 'Roberto Gómez', email: 'rgomez@techmfg.com', phone: '+52 555 123 4567', status: 'Activo', type: 'Enterprise', notes: 'Cliente VIP, facturación a 30 días.' },
            { id: 202, name: 'Sistemas Automáticos del Norte', contact: 'Laura Peña', email: 'lpena@sisauto.mx', phone: '+52 81 1234 5678', status: 'Activo', type: 'Pyme', notes: 'Requieren soporte in sitú.' },
            { id: 203, name: 'Motores y Ensambles S.A.', contact: 'Carlos Ruiz', email: 'cruiz@motensa.com', phone: '+52 33 9876 5432', status: 'Inactivo', type: 'Enterprise', notes: 'Deuda pendiente desde Noviembre.' }
        ];
        Store.setAll('crm', clients);

        // --- SALES ---
        const sales = [
            { id: 301, invoiceNum: 'INV-0042', clientId: 201, clientName: 'TechManufacture Global', date: today, subtotal: 900.00, tax: 144.00, total: 1044.00, status: 'Pagado', items: [{ productId: 103, quantity: 2, price: 450 }] },
            { id: 302, invoiceNum: 'INV-0043', clientId: 202, clientName: 'Sistemas Automáticos del Norte', date: '2026-03-18', subtotal: 360.00, tax: 57.60, total: 417.60, status: 'Enviado', items: [{ productId: 101, quantity: 3, price: 120 }] },
            { id: 303, invoiceNum: 'INV-0044', clientId: 201, clientName: 'TechManufacture Global', date: '2026-03-19', subtotal: 3500.00, tax: 560.00, total: 4060.00, status: 'Pendiente', items: [{ productId: 104, quantity: 1, price: 3500 }] }
        ];
        Store.setAll('sales', sales);

        // --- HR (Empleados) ---
        const hr = [
            { id: 401, name: 'Ana Martínez', position: 'Gerente de Operaciones', salary: 4500, status: 'Activo', hireDate: '2023-01-15' },
            { id: 402, name: 'Luis Fernando Vega', position: 'Ingeniero de Ventas', salary: 2800, status: 'Activo', hireDate: '2024-06-10' },
            { id: 403, name: 'Sofía Castro', position: 'Soporte Técnico', salary: 1800, status: 'Incapacitado', hireDate: '2025-02-01' }
        ];
        Store.setAll('hr', hr);

        // --- PURCHASES (Compras) ---
        const purchases = [
            { id: 501, poNumber: 'PO-2026-10', supplierName: 'MeanWell', date: '2026-03-15', total: 700.00, status: 'Recibida', items: [{ productId: 102, quantity: 20, price: 35 }] },
            { id: 502, poNumber: 'PO-2026-11', supplierName: 'Belden', date: '2026-03-19', total: 1200.00, status: 'Enviada', items: [{ productId: 105, quantity: 20, price: 60 }] }
        ];
        Store.setAll('purchases', purchases);

        // --- FINANCE ---
        const finance = [
            { id: 601, type: 'Ingreso', category: 'Ventas', description: 'Pago Factura INV-0042', amount: 1044.00, date: today, status: 'Pagado' },
            { id: 602, type: 'Egreso', category: 'Nómina', description: 'Nómina Quincenal', amount: 4550.00, date: '2026-03-15', status: 'Pagado' },
            { id: 603, type: 'Cuenta por Cobrar', category: 'Ventas', description: 'Factura INV-0044 TechManufacture', amount: 4060.00, date: '2026-03-19', status: 'Pendiente' },
            { id: 604, type: 'Cuenta por Pagar', category: 'Proveedores', description: 'Orden PO-2026-11 Belden', amount: 1200.00, date: '2026-03-19', status: 'Pendiente' }
        ];
        Store.setAll('finance', finance);
    }
};

Seed.init();
