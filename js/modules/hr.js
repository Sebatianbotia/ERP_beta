// js/modules/hr.js

const HR = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Recursos Humanos</h2>
                    <p>Gestión de personal y nómina corporativa.</p>
                </div>
                <button class="btn btn-primary" onclick="HR.openForm()">
                    <i>+</i> Alta Empleado
                </button>
            </div>

            <div class="kpi-grid" style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 2rem;">
                <div class="card">
                    <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;margin-bottom:0.5rem;">Plantilla Activa</div>
                    <div id="hr-active" style="font-size:1.75rem;font-weight:700;">0</div>
                </div>
                <div class="card">
                    <div style="font-size:0.85rem;color:var(--text-muted);font-weight:600;margin-bottom:0.5rem;">Costo Nómina (Mensual)</div>
                    <div id="hr-cost" style="font-size:1.75rem;font-weight:700;">$0.00</div>
                </div>
                <div class="card" style="display:flex;align-items:center;justify-content:center;">
                    <button class="btn btn-outline" onclick="HR.runPayroll()">💵 Ejecutar Nómina Ahora</button>
                </div>
            </div>

            <div class="table-container">
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Empleado</th>
                                <th>Cargo</th>
                                <th>Salario Base</th>
                                <th>Fecha Ingreso</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="hr-table-body"></tbody>
                    </table>
                </div>
            </div>
        `;
    },

    onRender() {
        this.renderTable();
    },

    renderTable() {
        const tbody = document.getElementById('hr-table-body');
        const data = Store.getAll('hr');

        const activeEmployees = data.filter(e => e.status === 'Activo');
        document.getElementById('hr-active').textContent = activeEmployees.length;
        
        const totalPayroll = activeEmployees.reduce((a,b) => a + (b.salary||0), 0);
        document.getElementById('hr-cost').textContent = Utils.formatCurrency(totalPayroll);

        if(data.length === 0) {
            tbody.innerHTML = UI.emptyStateText(6, 'Sin plantilla operativa');
            return;
        }

        tbody.innerHTML = data.map(emp => {
            const isActive = emp.status === 'Activo';
            return `
                <tr>
                    <td class="font-semibold">${emp.name}</td>
                    <td>${emp.position}</td>
                    <td>${Utils.formatCurrency(emp.salary)}</td>
                    <td>${Utils.formatDate(emp.hireDate)}</td>
                    <td><span class="status-badge ${isActive ? 'status-success' : 'status-danger'}">${emp.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="HR.openForm(${emp.id})">Editar</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    runPayroll() {
        const activeEmployees = Store.getAll('hr').filter(e => e.status === 'Activo');
        if(activeEmployees.length === 0) {
            UI.showToast('Aviso', 'No hay empleados activos para pagar nómina.', 'warning');
            return;
        }

        const totalPayroll = activeEmployees.reduce((a,b) => a + (b.salary||0), 0);

        UI.confirm(`Se generará un egreso de ${Utils.formatCurrency(totalPayroll)} en Finanzas por concepto de nómina. ¿Continuar?`, () => {
            Store.add('finance', {
                type: 'Egreso',
                category: 'Nómina',
                description: `Nómina Periodo ${Utils.formatDate(new Date())} - ${activeEmployees.length} Empleados`,
                amount: totalPayroll,
                date: new Date().toISOString().split('T')[0],
                status: 'Pagado'
            });

            UI.showToast('Nómina Ejecutada', 'El egreso se ha reflejado en el módulo financiero.', 'success');
        });
    },

    openForm(id = null) {
        const emp = id ? Store.getById('hr', id) : null;
        
        const html = `
            <div class="form-grid">
                <div class="form-group full-width">
                    <label class="form-label">Nombre Completo</label>
                    <input type="text" id="fh-name" class="form-control" value="${emp?.name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Cargo / Puesto</label>
                    <input type="text" id="fh-pos" class="form-control" value="${emp?.position || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Salario Bruto Mensual (USD)</label>
                    <input type="number" id="fh-sal" class="form-control" value="${emp?.salary || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Fecha de Ingreso</label>
                    <input type="date" id="fh-date" class="form-control" value="${emp?.hireDate || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Estado</label>
                    <select id="fh-status" class="form-control">
                        <option value="Activo" ${emp?.status==='Activo'?'selected':''}>Activo</option>
                        <option value="Inactivo" ${emp?.status==='Inactivo'?'selected':''}>Inactivo (Baja)</option>
                        <option value="Incapacitado" ${emp?.status==='Incapacitado'?'selected':''}>Incapacitado</option>
                    </select>
                </div>
            </div>
        `;

        UI.openModal(id ? 'Editar Ficha Empleado' : 'Alta de Personal', html, () => {
            const name = document.getElementById('fh-name').value;
            if(!name) {
                UI.showToast('Error', 'El nombre es requerido', 'error');
                return false;
            }

            const dataObj = {
                name,
                position: document.getElementById('fh-pos').value,
                salary: parseFloat(document.getElementById('fh-sal').value) || 0,
                hireDate: document.getElementById('fh-date').value || new Date().toISOString().split('T')[0],
                status: document.getElementById('fh-status').value
            };

            if (id) {
                Store.update('hr', id, dataObj);
                UI.showToast('Actualizado', 'Ficha de empleado actualizada', 'success');
            } else {
                Store.add('hr', dataObj);
                UI.showToast('Alta Exitosa', 'Empleado registrado en nómina', 'success');
            }
            
            this.renderTable();
            return true;
        });
    }
};
