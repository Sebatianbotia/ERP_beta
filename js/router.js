// js/router.js - SPA Router Engine

const Router = {
    routes: {},
    currentRoute: null,

    init() {
        this.viewContainer = document.getElementById('router-view');
        
        // Bind sidebar navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const routeName = item.getAttribute('data-route');
                this.navigate(routeName);
            });
        });

        // Handle initial URL hash if exists
        window.addEventListener('hashchange', () => this.handleHashSync());
    },

    register(name, moduleObj) {
        this.routes[name] = moduleObj;
    },

    navigate(routeName) {
        if (!this.routes[routeName]) {
            console.error(`Route ${routeName} not found`);
            return;
        }

        // Update UI
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-item[data-route="${routeName}"]`);
        if(activeNav) activeNav.classList.add('active');

        // Render View
        this.viewContainer.innerHTML = this.routes[routeName].template();
        
        // Execute module bindings
        if (typeof this.routes[routeName].onRender === 'function') {
            this.routes[routeName].onRender();
        }

        this.currentRoute = routeName;
        window.location.hash = routeName;
    },

    handleHashSync() {
        const hash = window.location.hash.replace('#', '');
        if (hash && this.routes[hash] && this.currentRoute !== hash) {
            this.navigate(hash);
        }
    },

    reloadCurrent() {
        if(this.currentRoute) {
            this.navigate(this.currentRoute);
        }
    }
};
