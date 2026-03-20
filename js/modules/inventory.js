// js/modules/inventory.js

const Inventory = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Inventario</h2>
                    <p>Gestión de productos, existencias y reabastecimiento.</p>
                </div>
                <button class="btn btn-primary" onclick="Inventory.openForm()">
                    <i>+</i> Nuevo Producto
                </button>
            </div>

            <div class="table-container">
                <div class="table-toolbar">
                    <div class="search-box" style="width:300px;">
                        <i>🔍</i>
                        <input type="text" id="inv-search" placeholder="Buscar por SKU o Nombre...">
                    </div>
                    <div class="table-filters">
                        <select class="form-control" id="inv-filter-status" style="width:150px;">
                            <option value="">Todo el Stock</option>
                            <option value="low">Stock Crítico</option>
                            <option value="ok">Stock Normal</option>
                        </select>
                    </div>
                </div>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>SKU</th>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>Costo</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="inv-table-body"></tbody>
                    </table>
                </div>
            </div>
        `;
    },

    onRender() {
        this.renderTable();
        
        // Search bindings
        document.getElementById('inv-search').addEventListener('input', Utils.debounce((e) => {
            this.renderTable(e.target.value, document.getElementById('inv-filter-status').value);
        }, 300));

        document.getElementById('inv-filter-status').addEventListener('change', (e) => {
            this.renderTable(document.getElementById('inv-search').value, e.target.value);
        });
    },

    renderTable(search = '', filter = '') {
        const tbody = document.getElementById('inv-table-body');
        let data = Store.getAll('inventory');

        if (search) {
            const s = search.toLowerCase();
            data = data.filter(i => i.name.toLowerCase().includes(s) || i.sku.toLowerCase().includes(s));
        }

        if (filter === 'low') {
            data = data.filter(i => i.stock <= i.minStock);
        } else if (filter === 'ok') {
            data = data.filter(i => i.stock > i.minStock);
        }

        if (data.length === 0) {
            tbody.innerHTML = UI.emptyStateText(8, 'No se encontraron productos en el inventario');
            return;
        }

        tbody.innerHTML = data.map(item => {
            const isLow = item.stock <= item.minStock;
            return `
                <tr>
                    <td class="font-semibold">${item.sku}</td>
                    <td>${item.name}</td>
                    <td>${item.category}</td>
                    <td>${Utils.formatCurrency(item.cost)}</td>
                    <td>${Utils.formatCurrency(item.price)}</td>
                    <td>
                        <span style="font-weight:bold; color:${isLow?'var(--color-danger)':'var(--text-primary)'}">${item.stock}</span>
                    </td>
                    <td>
                        <span class="status-badge ${isLow ? 'status-danger' : 'status-success'}">
                            ${isLow ? 'Crítico' : 'Normal'}
                        </span>
                    </td>
                    <td>
                        <div style="display:flex;gap:0.5rem;">
                            <button class="btn btn-sm btn-outline" onclick="Inventory.openForm(${item.id})">Editar</button>
                            <button class="btn btn-sm btn-danger" onclick="Inventory.delete(${item.id})">🗑</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    openForm(id = null) {
        const item = id ? Store.getById('inventory', id) : null;
        
        const html = `
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">SKU</label>
                    <input type="text" id="f-sku" class="form-control" value="${item?.sku || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Nombre del Producto</label>
                    <input type="text" id="f-name" class="form-control" value="${item?.name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Categoría</label>
                    <input type="text" id="f-cat" class="form-control" value="${item?.category || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Proveedor Principal</label>
                    <input type="text" id="f-sup" class="form-control" value="${item?.supplier || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Costo (USD)</label>
                    <input type="number" id="f-cost" step="0.01" class="form-control" value="${item?.cost || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Precio de Venta (USD)</label>
                    <input type="number" id="f-price" step="0.01" class="form-control" value="${item?.price || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Stock Actual</label>
                    <input type="number" id="f-stock" class="form-control" value="${item?.stock || 0}" ${id ? 'readonly title="Modifica mediante compras o ventas"' : ''} required>
                </div>
                <div class="form-group">
                    <label class="form-label">Stock Mínimo (Alerta)</label>
                    <input type="number" id="f-min" class="form-control" value="${item?.minStock || 5}" required>
                </div>
            </div>
        `;

        UI.openModal(id ? 'Editar Producto' : 'Crear Producto', html, () => {
            const sku = document.getElementById('f-sku').value;
            const name = document.getElementById('f-name').value;
            if(!sku || !name) {
                UI.showToast('Error', 'SKU y Nombre son obligatorios', 'error');
                return false;
            }

            const dataObj = {
                sku, name, 
                category: document.getElementById('f-cat').value,
                supplier: document.getElementById('f-sup').value,
                cost: parseFloat(document.getElementById('f-cost').value) || 0,
                price: parseFloat(document.getElementById('f-price').value) || 0,
                stock: parseInt(document.getElementById('f-stock').value) || 0,
                minStock: parseInt(document.getElementById('f-min').value) || 0
            };

            if (id) {
                Store.update('inventory', id, dataObj);
                UI.showToast('Actualizado', 'Producto guardado correctamente', 'success');
            } else {
                Store.add('inventory', dataObj);
                UI.showToast('Creado', 'Nuevo producto agregado al inventario', 'success');
            }
            
            this.renderTable();
            return true;
        });
    },

    delete(id) {
        UI.confirm('¿Estás seguro de eliminar este producto del inventario? Esta acción no se puede deshacer.', () => {
            Store.remove('inventory', id);
            this.renderTable();
            UI.showToast('Eliminado', 'Producto borrado', 'success');
        });
    }
};
