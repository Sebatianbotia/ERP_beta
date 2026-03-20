// js/store.js - Centralized LocalStorage State Management

const Store = {
    getAll(entity) {
        return JSON.parse(localStorage.getItem(`axon_${entity}`)) || [];
    },

    getById(entity, id) {
        const data = this.getAll(entity);
        return data.find(item => item.id == id);
    },

    setAll(entity, data) {
        localStorage.setItem(`axon_${entity}`, JSON.stringify(data));
        // Publish event for reactivity
        document.dispatchEvent(new CustomEvent('storeUpdated', { detail: { entity } }));
    },

    add(entity, item) {
        const data = this.getAll(entity);
        item.id = item.id || Utils.generateId();
        item.createdAt = new Date().toISOString();
        data.push(item);
        this.setAll(entity, data);
        return item;
    },

    update(entity, id, updates) {
        const data = this.getAll(entity);
        const index = data.findIndex(item => item.id == id);
        if (index > -1) {
            data[index] = { ...data[index], ...updates, updatedAt: new Date().toISOString() };
            this.setAll(entity, data);
            return data[index];
        }
        return null;
    },

    remove(entity, id) {
        let data = this.getAll(entity);
        data = data.filter(item => item.id != id);
        this.setAll(entity, data);
    },

    // --- Business Logic Wrappers ---

    // Sales creation logic
    createSale(saleData) {
        // 1. Create Sale
        const sale = this.add('sales', saleData);
        
        // 2. Deduct inventory
        sale.items.forEach(cartItem => {
            const product = this.getById('inventory', cartItem.productId);
            if (product) {
                this.update('inventory', product.id, {
                    stock: product.stock - cartItem.quantity
                });
            }
        });

        // 3. Create financial receivable if pending, or income if paid
        if (sale.status === 'Pendiente' || sale.status === 'Enviado') {
            this.add('finance', {
                type: 'Cuenta por Cobrar',
                description: `Factura ${sale.invoiceNum} - Cliente: ${sale.clientName}`,
                amount: sale.total,
                date: sale.date,
                status: 'Pendiente',
                referenceId: sale.id,
                referenceType: 'sale'
            });
        } else if (sale.status === 'Pagado' || sale.status === 'Entregado') {
            this.add('finance', {
                type: 'Ingreso',
                description: `Pago Factura ${sale.invoiceNum} - Cliente: ${sale.clientName}`,
                amount: sale.total,
                date: sale.date,
                status: 'Pagado',
                category: 'Ventas'
            });
        }
        return sale;
    },

    // Purchase creation logic
    createPurchase(purchaseData) {
        const purchase = this.add('purchases', purchaseData);
        
        if (purchase.status === 'Recibida') {
            this.receivePurchase(purchase.id);
        } else {
            // Add account payable
            this.add('finance', {
                type: 'Cuenta por Pagar',
                description: `Orden de Compra ${purchase.poNumber} - Prov: ${purchase.supplierName}`,
                amount: purchase.total,
                date: purchase.date,
                status: 'Pendiente',
                referenceId: purchase.id,
                referenceType: 'purchase'
            });
        }
        return purchase;
    },

    receivePurchase(purchaseId) {
        const purchase = this.getById('purchases', purchaseId);
        if (!purchase || purchase.status === 'Recibida') return;

        // Increase Stock
        purchase.items.forEach(item => {
            const product = this.getById('inventory', item.productId);
            if (product) {
                this.update('inventory', product.id, {
                    stock: product.stock + item.quantity
                });
            }
        });

        this.update('purchases', purchaseId, { status: 'Recibida' });
    }
};
