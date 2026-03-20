// js/modules/crm.js

const CRM = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>CRM - Clientes</h2>
                    <p>Relaciones corporativas y directorio B2B.</p>
                </div>
                <button class="btn btn-primary" onclick="CRM.openForm()">
                    <i>+</i> Nuevo Cliente
                </button>
            </div>

            <div class="table-container">
                <div class="table-toolbar">
                    <div class="search-box" style="width:300px;">
                        <i>🔍</i>
                        <input type="text" id="crm-search" placeholder="Buscar por empresa o contacto...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Empresa</th>
                                <th>Contacto</th>
                                <th>Email</th>
                                <th>Teléfono</th>
                                <th>Tipo</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="crm-table-body"></tbody>
                    </table>
                </div>
            </div>
        `;
    },

    onRender() {
        this.renderTable();
        document.getElementById('crm-search').addEventListener('input', Utils.debounce(e => {
            this.renderTable(e.target.value);
        }, 300));
    },

    renderTable(search = '') {
        const tbody = document.getElementById('crm-table-body');
        let data = Store.getAll('crm');

        if(search) {
            const s = search.toLowerCase();
            data = data.filter(c => c.name.toLowerCase().includes(s) || (c.contact && c.contact.toLowerCase().includes(s)));
        }

        if(data.length === 0) {
            tbody.innerHTML = UI.emptyStateText(7, 'No hay clientes registrados en el CRM');
            return;
        }

        tbody.innerHTML = data.map(client => {
            const isActive = client.status === 'Activo';
            return `
                <tr>
                    <td class="font-semibold">${client.name}</td>
                    <td>${client.contact || '-'}</td>
                    <td><a href="mailto:${client.email}">${client.email}</a></td>
                    <td>${client.phone || '-'}</td>
                    <td><span class="status-badge status-info">${client.type || 'Pyme'}</span></td>
                    <td><span class="status-badge ${isActive ? 'status-success' : 'status-neutral'}">${client.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline" onclick="CRM.openForm(${client.id})">Editar</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    openForm(id = null) {
        const client = id ? Store.getById('crm', id) : null;
        
        const html = `
            <div class="form-grid">
                <div class="form-group full-width">
                    <label class="form-label">Nombre de la Empresa</label>
                    <input type="text" id="fc-name" class="form-control" value="${client?.name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Contacto Principal</label>
                    <input type="text" id="fc-contact" class="form-control" value="${client?.contact || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Email Corporativo</label>
                    <input type="email" id="fc-email" class="form-control" value="${client?.email || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Teléfono</label>
                    <input type="text" id="fc-phone" class="form-control" value="${client?.phone || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Tipo de Empresa</label>
                    <select id="fc-type" class="form-control">
                        <option value="Pyme" ${client?.type==='Pyme'?'selected':''}>Pyme</option>
                        <option value="Enterprise" ${client?.type==='Enterprise'?'selected':''}>Enterprise</option>
                        <option value="Gobierno" ${client?.type==='Gobierno'?'selected':''}>Gobierno</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Estado</label>
                    <select id="fc-status" class="form-control">
                        <option value="Activo" ${client?.status==='Activo'?'selected':''}>Activo</option>
                        <option value="Inactivo" ${client?.status==='Inactivo'?'selected':''}>Inactivo</option>
                    </select>
                </div>
                <div class="form-group full-width">
                    <label class="form-label">Notas Internas</label>
                    <textarea id="fc-notes" class="form-control" rows="3">${client?.notes || ''}</textarea>
                </div>
            </div>
        `;

        UI.openModal(id ? 'Editar Cliente B2B' : 'Nuevo Cliente B2B', html, () => {
            const name = document.getElementById('fc-name').value;
            const email = document.getElementById('fc-email').value;

            if(!name || !email) {
                UI.showToast('Error', 'Empresa y Email son requeridos', 'error');
                return false;
            }

            const dataObj = {
                name, email,
                contact: document.getElementById('fc-contact').value,
                phone: document.getElementById('fc-phone').value,
                type: document.getElementById('fc-type').value,
                status: document.getElementById('fc-status').value,
                notes: document.getElementById('fc-notes').value
            };

            if (id) {
                Store.update('crm', id, dataObj);
                UI.showToast('Actualizado', 'Datos del cliente guardados', 'success');
            } else {
                Store.add('crm', dataObj);
                UI.showToast('Creado', 'Cliente B2B agregado al CRM', 'success');
            }
            
            this.renderTable();
            return true;
        });
    }
};
