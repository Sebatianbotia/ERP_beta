// js/modules/dashboard.js

const Dashboard = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Dashboard General</h2>
                    <p>Resumen de actividad y métricas clave.</p>
                </div>
            </div>
            
            <div class="kpi-grid" style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-bottom: 2rem;">
                <div class="card" style="display:flex; align-items:center; gap: 1rem;">
                    <div style="width:48px;height:48px;border-radius:12px;background:var(--color-info-bg);color:var(--color-info);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">📈</div>
                    <div>
                        <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Ventas (Mes)</div>
                        <div id="kpi-sales" style="font-size:1.5rem;font-weight:700;">$0.00</div>
                    </div>
                </div>
                
                <div class="card" style="display:flex; align-items:center; gap: 1rem;">
                    <div style="width:48px;height:48px;border-radius:12px;background:var(--color-warning-bg);color:var(--color-warning);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">🛒</div>
                    <div>
                        <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Pedidos Pendientes</div>
                        <div id="kpi-orders" style="font-size:1.5rem;font-weight:700;">0</div>
                    </div>
                </div>

                <div class="card" style="display:flex; align-items:center; gap: 1rem;">
                    <div style="width:48px;height:48px;border-radius:12px;background:var(--color-danger-bg);color:var(--color-danger);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">⚠️</div>
                    <div>
                        <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Stock Crítico</div>
                        <div id="kpi-stock" style="font-size:1.5rem;font-weight:700;">0</div>
                    </div>
                </div>

                <div class="card" style="display:flex; align-items:center; gap: 1rem;">
                    <div style="width:48px;height:48px;border-radius:12px;background:var(--color-success-bg);color:var(--color-success);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">👥</div>
                    <div>
                        <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Clientes Activos</div>
                        <div id="kpi-clients" style="font-size:1.5rem;font-weight:700;">0</div>
                    </div>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;">
                <div class="card">
                    <div class="card-header">
                        <span class="card-title">Ventas Recientes</span>
                        <button class="btn btn-outline btn-sm" onclick="Router.navigate('sales')">Ver Todas</button>
                    </div>
                    <div class="table-wrapper">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Factura</th>
                                    <th>Cliente</th>
                                    <th>Monto</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody id="dash-sales-table"></tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <span class="card-title">Actividad Reciente</span>
                    </div>
                    <ul id="activity-list" style="display:flex;flex-direction:column;gap:1rem;">
                        <!-- Actividad inyectada -->
                    </ul>
                </div>
            </div>
        `;
    },

    onRender() {
        const sales = Store.getAll('sales');
        const inventory = Store.getAll('inventory');
        const clients = Store.getAll('crm');

        // KPIs
        const totalSales = sales.reduce((acc, sale) => acc + sale.total, 0);
        document.getElementById('kpi-sales').textContent = Utils.formatCurrency(totalSales);
        
        const pendingOrders = sales.filter(s => s.status === 'Pendiente' || s.status === 'Procesando').length;
        document.getElementById('kpi-orders').textContent = pendingOrders;

        const criticalStock = inventory.filter(i => i.stock <= i.minStock).length;
        document.getElementById('kpi-stock').textContent = criticalStock;

        document.getElementById('kpi-clients').textContent = clients.filter(c => c.status === 'Activo').length;

        // Sales Table
        const recentSales = sales.slice(-4).reverse();
        const salesTbody = document.getElementById('dash-sales-table');
        if (recentSales.length > 0) {
            salesTbody.innerHTML = recentSales.map(sale => {
                let statusClass = 'status-neutral';
                if(sale.status === 'Pagado') statusClass = 'status-success';
                else if(sale.status === 'Pendiente') statusClass = 'status-warning';
                
                return `
                <tr>
                    <td><strong>${sale.invoiceNum}</strong></td>
                    <td>${sale.clientName}</td>
                    <td>${Utils.formatCurrency(sale.total)}</td>
                    <td><span class="status-badge ${statusClass}">${sale.status}</span></td>
                </tr>
            `;}).join('');
        } else {
            salesTbody.innerHTML = UI.emptyStateText(4, 'No hay ventas recientes');
        }

        // Activity Feed
        const activityList = document.getElementById('activity-list');
        const activities = [];
        
        sales.slice(-3).forEach(s => activities.push({
            icon: '💰', text: `Nueva venta <b>${s.invoiceNum}</b>`, time: s.date
        }));
        Store.getAll('purchases').slice(-2).forEach(p => activities.push({
            icon: '📦', text: `Orden compra <b>${p.poNumber}</b>`, time: p.date
        }));

        activities.sort((a,b) => new Date(b.time) - new Date(a.time));

        if (activities.length > 0) {
            activityList.innerHTML = activities.slice(0, 5).map(act => `
                <li style="display:flex;gap:1rem;align-items:flex-start;padding-bottom:1rem;border-bottom:1px solid var(--border-light);">
                    <div style="font-size:1.5rem;background:var(--bg-body);padding:0.5rem;border-radius:8px;">${act.icon}</div>
                    <div>
                        <p style="color:var(--text-primary);margin-bottom:0.25rem;">${act.text}</p>
                        <span style="font-size:0.75rem;color:var(--text-muted);">${Utils.formatDate(act.time)}</span>
                    </div>
                </li>
            `).join('');
        } else {
            activityList.innerHTML = `<li class="text-muted text-center py-4">Sin actividad</li>`;
        }
    }
};
