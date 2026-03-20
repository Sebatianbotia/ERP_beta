// js/modules/purchases.js

const Purchases = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Compras y Abastecimiento</h2>
                    <p>Gestión de proveedores y órdenes de compra para reabastecimiento.</p>
                </div>
                <button class="btn btn-primary" onclick="Purchases.openForm()">
                    <i>+</i> Nueva Orden de Compra
                </button>
            </div>

            <div class="table-container">
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Orden PO</th>
                                <th>Fecha</th>
                                <th>Proveedor</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="purchases-table-body"></tbody>
                    </table>
                </div>
            </div>
        `;
    },

    onRender() {
        this.renderTable();
    },

    renderTable() {
        const tbody = document.getElementById('purchases-table-body');
        const data = Store.getAll('purchases').sort((a,b) => new Date(b.date) - new Date(a.date));

        if(data.length === 0) {
            tbody.innerHTML = UI.emptyStateText(6, 'No hay órdenes de compra registradas');
            return;
        }

        tbody.innerHTML = data.map(po => {
            let badgeClass = 'status-neutral';
            if(po.status === 'Recibida') badgeClass = 'status-success';
            if(po.status === 'Enviada') badgeClass = 'status-info';
            if(po.status === 'Borrador') badgeClass = 'status-neutral';
            if(po.status === 'Cancelada') badgeClass = 'status-danger';

            return `
                <tr>
                    <td class="font-semibold">${po.poNumber}</td>
                    <td>${Utils.formatDate(po.date)}</td>
                    <td>${po.supplierName}</td>
                    <td class="font-semibold text-primary">${Utils.formatCurrency(po.total)}</td>
                    <td><span class="status-badge ${badgeClass}">${po.status}</span></td>
                    <td>
                        ${po.status === 'Enviada' ? 
                            `<button class="btn btn-sm btn-primary" onclick="Purchases.receivePO(${po.id})">Marcar Recibida</button>` 
                            : '<span class="text-muted" style="font-size:0.8rem">Sin acciones</span>'
                        }
                    </td>
                </tr>
            `;
        }).join('');
    },

    receivePO(id) {
        UI.confirm('Al marcar como recibida, se añadirá el stock al inventario automáticamente. ¿Continuar?', () => {
            Store.receivePurchase(id);
            this.renderTable();
            UI.showToast('Inventario Actualizado', 'La mercancía ha sido ingresada al almacén.', 'success');
        });
    },

    openForm() {
        const inventory = Store.getAll('inventory');
        const suppliers = [...new Set(inventory.map(i => i.supplier).filter(Boolean))];
        
        const html = `
            <div class="form-grid">
                <div class="form-group full-width">
                    <label class="form-label">Proveedor</label>
                    <select id="fp-supplier" class="form-control" required>
                        <option value="">Seleccione o escriba...</option>
                        ${suppliers.map(s => `<option value="${s}">${s}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group full-width">
                    <label class="form-label">Producto a Comprar</label>
                    <select id="fp-product" class="form-control" required>
                        <option value="">Seleccione un producto...</option>
                        ${inventory.map(i => `<option value="${i.id}" data-cost="${i.cost}">[${i.sku}] ${i.name} - Costo: $${i.cost}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Cantidad a Comprar</label>
                    <input type="number" id="fp-qty" class="form-control" value="10" min="1" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Estado Inicial</label>
                    <select id="fp-status" class="form-control">
                        <option value="Enviada">Enviada al Proveedor</option>
                        <option value="Borrador">Borrador</option>
                        <option value="Recibida">Recibida (Ingresa stock inmediato)</option>
                    </select>
                </div>
            </div>
        `;

        UI.openModal('Crear Orden de Compra', html, () => {
            const supplier = document.getElementById('fp-supplier').value;
            const productId = document.getElementById('fp-product').value;
            const qty = parseInt(document.getElementById('fp-qty').value);
            const status = document.getElementById('fp-status').value;

            if(!supplier || !productId || !qty) {
                UI.showToast('Error', 'Debe seleccionar proveedor, producto y cantidad.', 'error');
                return false;
            }

            const sel = document.getElementById('fp-product');
            const cost = parseFloat(sel.options[sel.selectedIndex].getAttribute('data-cost'));
            const total = cost * qty;

            const purchaseData = {
                poNumber: 'PO-' + new Date().getFullYear() + '-' + Math.floor(Math.random()*1000),
                supplierName: supplier,
                date: new Date().toISOString().split('T')[0],
                total: total,
                status: status,
                items: [{ productId: parseInt(productId), quantity: qty, price: cost }]
            };

            Store.createPurchase(purchaseData);
            
            this.renderTable();
            UI.showToast('Éxito', 'Orden de compra generada.', 'success');
            return true;
        });
    }
};
