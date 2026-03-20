// js/modules/sales.js

const Sales = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Ventas y Pedidos</h2>
                    <p>Gestión de órdenes, facturación y estados de pedidos.</p>
                </div>
                <button class="btn btn-primary" onclick="Sales.openForm()">
                    <i>+</i> Nueva Venta
                </button>
            </div>

            <div class="table-container">
                <div class="table-toolbar">
                    <div class="search-box" style="width:300px;">
                        <i>🔍</i>
                        <input type="text" id="sales-search" placeholder="Buscar por cliente o factura...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Factura</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Subtotal</th>
                                <th>Impuestos</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="sales-table-body"></tbody>
                    </table>
                </div>
            </div>
        `;
    },

    onRender() {
        this.renderTable();
        document.getElementById('sales-search').addEventListener('input', Utils.debounce(e => {
            this.renderTable(e.target.value);
        }, 300));
    },

    renderTable(search = '') {
        const tbody = document.getElementById('sales-table-body');
        let data = Store.getAll('sales');

        if(search) {
            const s = search.toLowerCase();
            data = data.filter(x => x.clientName.toLowerCase().includes(s) || x.invoiceNum.toLowerCase().includes(s));
        }

        data.sort((a,b) => new Date(b.date) - new Date(a.date));

        if(data.length === 0) {
            tbody.innerHTML = UI.emptyStateText(8, 'No hay ventas registradas');
            return;
        }

        tbody.innerHTML = data.map(sale => {
            let badgeClass = 'status-neutral';
            if(sale.status === 'Pagado' || sale.status === 'Entregado') badgeClass = 'status-success';
            if(sale.status === 'Enviado') badgeClass = 'status-info';
            if(sale.status === 'Pendiente') badgeClass = 'status-warning';
            if(sale.status === 'Cancelado') badgeClass = 'status-danger';

            return `
                <tr>
                    <td class="font-semibold">${sale.invoiceNum}</td>
                    <td>${Utils.formatDate(sale.date)}</td>
                    <td>${sale.clientName}</td>
                    <td>${Utils.formatCurrency(sale.subtotal)}</td>
                    <td>${Utils.formatCurrency(sale.tax)}</td>
                    <td class="font-semibold text-primary">${Utils.formatCurrency(sale.total)}</td>
                    <td><span class="status-badge ${badgeClass}">${sale.status}</span></td>
                    <td>
                        <select class="form-control" style="width:120px; padding:0.3rem;" onchange="Sales.changeStatus(${sale.id}, this.value)">
                            <option value="" disabled selected>Cambiar...</option>
                            <option value="Pendiente">Pendiente</option>
                            <option value="Enviado">Enviado</option>
                            <option value="Pagado">Pagado</option>
                            <option value="Cancelado">Cancelado</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join('');
    },

    changeStatus(id, newStatus) {
        Store.update('sales', id, { status: newStatus });
        
        // If paid, we should also update finance ideally, but simplified here for demo.
        UI.showToast('Estado Actualizado', `La orden ahora está en estado: ${newStatus}`, 'success');
        this.renderTable();
    },

    openForm() {
        const clients = Store.getAll('crm').filter(c => c.status === 'Activo');
        const inventory = Store.getAll('inventory').filter(i => i.stock > 0);
        
        const html = `
            <div class="form-grid">
                <div class="form-group full-width">
                    <label class="form-label">Cliente</label>
                    <select id="fs-client" class="form-control" required>
                        <option value="">Seleccione un cliente...</option>
                        ${clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group full-width">
                    <label class="form-label">Producto a Vender</label>
                    <select id="fs-product" class="form-control" required>
                        <option value="">Seleccione un producto...</option>
                        ${inventory.map(i => `<option value="${i.id}" data-price="${i.price}" data-stock="${i.stock}">[${i.sku}] ${i.name} - $${i.price} (Stock: ${i.stock})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Cantidad</label>
                    <input type="number" id="fs-qty" class="form-control" value="1" min="1" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Estado Inicial</label>
                    <select id="fs-status" class="form-control">
                        <option value="Pendiente">Pendiente (Crédito)</option>
                        <option value="Pagado">Pagado (Contado)</option>
                    </select>
                </div>
            </div>
            <div style="background:var(--bg-body); padding:1rem; border-radius:var(--radius-md); margin-top:1rem;">
                <p class="text-muted text-center" style="font-size:0.85rem;">Nota: Al guardar, se deducirá el stock del inventario y se creará un registro en Finanzas automáticamente según el estado seleccionado.</p>
            </div>
        `;

        UI.openModal('Registrar Nueva Venta', html, () => {
            const clientId = document.getElementById('fs-client').value;
            const productId = document.getElementById('fs-product').value;
            const qty = parseInt(document.getElementById('fs-qty').value);
            const status = document.getElementById('fs-status').value;

            if(!clientId || !productId || !qty || qty <= 0) {
                UI.showToast('Error', 'Debe seleccionar cliente, producto y un número válido.', 'error');
                return false;
            }

            const sel = document.getElementById('fs-product');
            const opt = sel.options[sel.selectedIndex];
            const price = parseFloat(opt.getAttribute('data-price'));
            const maxStock = parseInt(opt.getAttribute('data-stock'));

            if(qty > maxStock) {
                UI.showToast('Error', `Stock insuficiente. Máximo disponible: ${maxStock}`, 'error');
                return false;
            }

            const clientName = document.getElementById('fs-client').options[document.getElementById('fs-client').selectedIndex].text;

            const subtotal = price * qty;
            const taxRate = Store.getAll('settings').taxRate || 16;
            const tax = subtotal * (taxRate / 100);
            const total = subtotal + tax;

            const saleData = {
                invoiceNum: Utils.generateInvoiceNumber(),
                clientId: parseInt(clientId),
                clientName: clientName,
                date: new Date().toISOString().split('T')[0],
                subtotal, tax, total, status,
                items: [{ productId: parseInt(productId), quantity: qty, price }]
            };

            // Use the centralized Store logic to deduplicate stock & create finance record
            Store.createSale(saleData);

            UI.showToast('Venta Registrada', 'La venta ha sido procesada correctamente.', 'success');
            this.renderTable();
            return true;
        });
    }
};
