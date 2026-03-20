// js/modules/finance.js

const Finance = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Finanzas y Contabilidad</h2>
                    <p>Cuentas por cobrar, cuentas por pagar y transacciones.</p>
                </div>
                <button class="btn btn-primary" onclick="Finance.openForm()">
                    <i>+</i> Nuevo Registro
                </button>
            </div>
            
            <div class="kpi-grid" style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 2rem;">
                <div class="card" style="border-left: 4px solid var(--color-success)">
                    <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;margin-bottom:0.5rem;">Total Ingresos</div>
                    <div id="fin-income" style="font-size:1.75rem;font-weight:700;">$0.00</div>
                </div>
                <div class="card" style="border-left: 4px solid var(--color-danger)">
                    <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;margin-bottom:0.5rem;">Cuentas por Pagar</div>
                    <div id="fin-payable" style="font-size:1.75rem;font-weight:700;">$0.00</div>
                </div>
                <div class="card" style="border-left: 4px solid var(--color-info)">
                    <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;margin-bottom:0.5rem;">Cuentas por Cobrar</div>
                    <div id="fin-receivable" style="font-size:1.75rem;font-weight:700;">$0.00</div>
                </div>
            </div>

            <div class="table-container">
                <div class="table-toolbar">
                    <select class="form-control" id="fin-filter-type" style="width:200px;">
                        <option value="">Balance General</option>
                        <option value="Ingreso">Solo Ingresos</option>
                        <option value="Egreso">Solo Egresos</option>
                        <option value="Cuenta por Cobrar">Cuentas por Cobrar</option>
                        <option value="Cuenta por Pagar">Cuentas por Pagar</option>
                    </select>
                </div>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Descripción</th>
                                <th>Categoría</th>
                                <th>Tipo</th>
                                <th>Monto</th>
                                <th>Estado</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="finance-table-body"></tbody>
                    </table>
                </div>
            </div>
        `;
    },

    onRender() {
        this.renderData();
        
        document.getElementById('fin-filter-type').addEventListener('change', (e) => {
            this.renderTable(e.target.value);
        });
    },

    renderData() {
        const data = Store.getAll('finance');
        
        const income = data.filter(d => d.type === 'Ingreso').reduce((a,b) => a + b.amount, 0);
        const payable = data.filter(d => d.type === 'Cuenta por Pagar' && d.status==='Pendiente').reduce((a,b) => a + b.amount, 0);
        const receivable = data.filter(d => d.type === 'Cuenta por Cobrar' && d.status==='Pendiente').reduce((a,b) => a + b.amount, 0);

        document.getElementById('fin-income').textContent = Utils.formatCurrency(income);
        document.getElementById('fin-payable').textContent = Utils.formatCurrency(payable);
        document.getElementById('fin-receivable').textContent = Utils.formatCurrency(receivable);

        this.renderTable(document.getElementById('fin-filter-type').value);
    },

    renderTable(typeFilter = '') {
        const tbody = document.getElementById('finance-table-body');
        let data = Store.getAll('finance');

        if (typeFilter) {
            data = data.filter(d => d.type === typeFilter);
        }

        data.sort((a,b) => new Date(b.date) - new Date(a.date));

        if(data.length === 0) {
            tbody.innerHTML = UI.emptyStateText(7, 'No hay registros financieros');
            return;
        }

        tbody.innerHTML = data.map(record => {
            let typeStyle = '';
            if(record.type === 'Ingreso') typeStyle = 'color:var(--color-success);font-weight:bold;';
            else if(record.type === 'Egreso') typeStyle = 'color:var(--color-danger);font-weight:bold;';
            else if(record.type === 'Cuenta por Cobrar') typeStyle = 'color:var(--color-info);';
            else if(record.type === 'Cuenta por Pagar') typeStyle = 'color:var(--color-warning);';

            let statusBadge = 'status-neutral';
            if(record.status === 'Pagado') statusBadge = 'status-success';
            if(record.status === 'Pendiente') statusBadge = 'status-warning';

            return `
                <tr>
                    <td>${Utils.formatDate(record.date)}</td>
                    <td>${record.description}</td>
                    <td>${record.category || 'General'}</td>
                    <td style="${typeStyle}">${record.type}</td>
                    <td style="${typeStyle}">${Utils.formatCurrency(record.amount)}</td>
                    <td><span class="status-badge ${statusBadge}">${record.status}</span></td>
                    <td>
                        ${record.status === 'Pendiente' ? 
                          `<button class="btn btn-sm btn-outline" onclick="Finance.markPaid(${record.id})">Marcar Pagado</button>` : 
                          `<span class="text-muted" style="font-size:0.8rem">Completado</span>`
                        }
                    </td>
                </tr>
            `;
        }).join('');
    },

    markPaid(id) {
        const record = Store.getById('finance', id);
        if(!record) return;

        UI.confirm('¿Confirmas que esta transacción ha sido pagada/cobrada?', () => {
            // Update transaction to paid
            Store.update('finance', id, { status: 'Pagado' });
            
            // If it was a receivable, we might want to create an Income record to represent cash bank flow
            if(record.type === 'Cuenta por Cobrar') {
                Store.add('finance', {
                    type: 'Ingreso',
                    category: record.category,
                    description: `Cobro: ${record.description}`,
                    amount: record.amount,
                    date: new Date().toISOString().split('T')[0],
                    status: 'Pagado'
                });
            } else if(record.type === 'Cuenta por Pagar') {
                 Store.add('finance', {
                    type: 'Egreso',
                    category: record.category,
                    description: `Pago: ${record.description}`,
                    amount: record.amount,
                    date: new Date().toISOString().split('T')[0],
                    status: 'Pagado'
                });
            }

            this.renderData();
            UI.showToast('Transacción Pagada', 'Los registros se han actualizado', 'success');
        });
    },

    openForm() {
        const html = `
            <div class="form-grid">
                <div class="form-group full-width">
                    <label class="form-label">Descripción</label>
                    <input type="text" id="ff-desc" class="form-control" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tipo de Movimiento</label>
                    <select id="ff-type" class="form-control">
                        <option value="Ingreso">Ingreso (Caja)</option>
                        <option value="Egreso">Egreso (Caja)</option>
                        <option value="Cuenta por Cobrar">Cuenta por Cobrar (Deuda a favor)</option>
                        <option value="Cuenta por Pagar">Cuenta por Pagar (Deuda en contra)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Monto (USD)</label>
                    <input type="number" id="ff-amount" class="form-control" step="0.01" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Categoría</label>
                    <input type="text" id="ff-cat" class="form-control" placeholder="Ej: Servicios, Impuestos, etc.">
                </div>
            </div>
        `;

        UI.openModal('Nuevo Registro Financiero', html, () => {
            const desc = document.getElementById('ff-desc').value;
            const amount = parseFloat(document.getElementById('ff-amount').value);
            if(!desc || !amount) {
                UI.showToast('Error', 'Descripción y monto requeridos', 'error');
                return false;
            }

            const type = document.getElementById('ff-type').value;
            const s = (type === 'Ingreso' || type === 'Egreso') ? 'Pagado' : 'Pendiente';

            Store.add('finance', {
                type,
                description: desc,
                amount,
                category: document.getElementById('ff-cat').value || 'General',
                date: new Date().toISOString().split('T')[0],
                status: s
            });

            this.renderData();
            UI.showToast('Agregado', 'Transacción guardada', 'success');
            return true;
        });
    }
};
