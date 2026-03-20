// js/modules/settings.js

const Settings = {
    template() {
        return `
            <div class="view-header">
                <div class="view-title">
                    <h2>Configuración del Sistema</h2>
                    <p>Maneja la información de la empresa y parámetros base.</p>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                <div class="card">
                    <div class="card-header">
                        <span class="card-title">Datos Empresariales</span>
                    </div>
                    <div class="form-grid">
                        <div class="form-group full-width">
                            <label class="form-label">Razón Social / Nombre Comercial</label>
                            <input type="text" id="set-name" class="form-control">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Moneda Base</label>
                            <input type="text" id="set-cur" class="form-control" value="USD" disabled title="Solo USD en esta versión">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Tasa de Impuestos Compartida (%)</label>
                            <input type="number" id="set-tax" class="form-control" step="0.1">
                        </div>
                        <div class="form-group full-width">
                            <button class="btn btn-primary" onclick="Settings.save()">Guardar Preferencias</button>
                        </div>
                    </div>
                </div>

                <div class="card" style="border-color: var(--color-danger-bg);">
                    <div class="card-header" style="border-bottom-color: var(--color-danger-bg);">
                        <span class="card-title" style="color: var(--color-danger);">Zona de Peligro</span>
                    </div>
                    <p style="font-size:0.9rem; margin-bottom:1.5rem; color:var(--text-muted);">
                        Al reiniciar la demo, se borrarán todos los datos que hayas introducido y se cargarán los datos de semilla de una empresa ficticia de tecnología industrial.
                    </p>
                    <button class="btn btn-danger full-width" style="width:100%" onclick="Settings.factoryReset()">
                        ⚠️ Reiniciar Demo (Factory Reset)
                    </button>
                </div>
            </div>
        `;
    },

    onRender() {
        const set = Store.getAll('settings') || {};
        const companyInput = document.getElementById('set-name');
        const taxInput = document.getElementById('set-tax');

        if(companyInput) companyInput.value = set.companyName || 'Empresa Local';
        if(taxInput) taxInput.value = set.taxRate || 16;
    },

    save() {
        const name = document.getElementById('set-name').value;
        const tax = parseFloat(document.getElementById('set-tax').value);

        Store.setAll('settings', {
            companyName: name,
            currency: 'USD',
            taxRate: tax
        });

        document.getElementById('topCompany').textContent = name;
        UI.showToast('Configuración Guardada', 'Las preferencias han sido actualizadas.', 'success');
    },

    factoryReset() {
        UI.confirm('⚠️ Estás a punto de BORRAR TODA LA BASE DE DATOS LOCAL. Se restablecerán los valores por defecto. ¿Deseas purgar todo ahora?', () => {
            localStorage.clear();
            // Force reload which will trigger seed.js again
            window.location.reload();
        });
    }
};
