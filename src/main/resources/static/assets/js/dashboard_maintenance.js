        // Dati fittizi per i distributori
        const distributorsData = {
            'D001': {
                location: 'Edificio A - Piano 2',
                status: 'Attivo',
                lastConnection: '28/10/2025 14:30',
                dispensedToday: 47,
                supplies: [
                    { name: 'Caffè', icon: '☕', level: 85 },
                    { name: 'Latte', icon: '🥛', level: 42 },
                    { name: 'Zucchero', icon: '🍬', level: 68 },
                    { name: 'Acqua', icon: '💧', level: 92 },
                    { name: 'Cioccolato', icon: '🍫', level: 55 },
                    { name: 'Bicchieri', icon: '🥤', level: 23 }
                ],
                faults: []
            },
            'D042': {
                location: 'Mensa Principale',
                status: 'Attivo',
                lastConnection: '28/10/2025 14:45',
                dispensedToday: 128,
                supplies: [
                    { name: 'Caffè', icon: '☕', level: 15 },
                    { name: 'Latte', icon: '🥛', level: 8 },
                    { name: 'Zucchero', icon: '🍬', level: 34 },
                    { name: 'Acqua', icon: '💧', level: 67 },
                    { name: 'Cioccolato', icon: '🍫', level: 12 },
                    { name: 'Bicchieri', icon: '🥤', level: 45 }
                ],
                faults: [
                    {
                        type: 'Livello Critico',
                        description: 'Livello caffè sotto la soglia minima (15%)',
                        timestamp: '28/10/2025 13:20'
                    },
                    {
                        type: 'Livello Critico',
                        description: 'Livello latte sotto la soglia minima (8%)',
                        timestamp: '28/10/2025 14:10'
                    }
                ]
            },
            'D123': {
                location: 'Biblioteca - Ingresso',
                status: 'In Manutenzione',
                lastConnection: '28/10/2025 09:15',
                dispensedToday: 12,
                supplies: [
                    { name: 'Caffè', icon: '☕', level: 72 },
                    { name: 'Latte', icon: '🥛', level: 88 },
                    { name: 'Zucchero', icon: '🍬', level: 91 },
                    { name: 'Acqua', icon: '💧', level: 45 },
                    { name: 'Cioccolato', icon: '🍫', level: 78 },
                    { name: 'Bicchieri', icon: '🥤', level: 63 }
                ],
                faults: [
                    {
                        type: 'Errore Sistema',
                        description: 'Errore nella pompa dell\'acqua - Richiesta sostituzione',
                        timestamp: '28/10/2025 08:45'
                    }
                ]
            }
        };

        // Elementi DOM
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        const statusSection = document.getElementById('statusSection');
        const currentDistributorId = document.getElementById('currentDistributorId');
        const messageDiv = document.getElementById('message');
        const logoutBtn = document.getElementById('logoutBtn');
        const exportBtn = document.getElementById('exportBtn');
        const maintenanceBtn = document.getElementById('maintenanceBtn');
        const emergencyBtn = document.getElementById('emergencyBtn');

        // Gestione ricerca distributore
        searchBtn.addEventListener('click', loadDistributorStatus);
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                loadDistributorStatus();
            }
        });

        function loadDistributorStatus() {
            const distributorId = searchInput.value.trim().toUpperCase();
            
            if (!distributorId) {
                showMessage('Inserisci un ID distributore valido', 'error');
                return;
            }

            const data = distributorsData[distributorId];
            
            if (!data) {
                showMessage(`Distributore ${distributorId} non trovato nel sistema`, 'error');
                statusSection.classList.remove('show');
                return;
            }

            // Mostra sezione stato
            statusSection.classList.add('show');
            currentDistributorId.textContent = distributorId;
            
            // Popola info generali
            document.getElementById('location').textContent = data.location;
            document.getElementById('machineStatus').textContent = data.status;
            document.getElementById('machineStatus').className = 
                data.status === 'Attivo' ? 'info-card-value status-active' : 'info-card-value status-inactive';
            document.getElementById('lastConnection').textContent = data.lastConnection;
            document.getElementById('dispensedToday').textContent = data.dispensedToday;
            
            // Popola forniture
            populateSupplies(data.supplies);
            
            // Popola guasti
            populateFaults(data.faults);
            
            // Mostra messaggio successo
            showMessage(`Stato del distributore ${distributorId} caricato con successo`, 'success');
            
            // Scroll verso la sezione stato
            statusSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        function populateSupplies(supplies) {
            const container = document.getElementById('suppliesContainer');
            container.innerHTML = '';
            
            supplies.forEach(supply => {
                const level = supply.level;
                let levelClass = 'high';
                if (level < 20) levelClass = 'low';
                else if (level < 50) levelClass = 'medium';
                
                const supplyHtml = `
                    <div class="supply-item">
                        <div class="supply-header">
                            <div class="supply-name">
                                <span>${supply.icon}</span>
                                <span>${supply.name}</span>
                            </div>
                            <div class="supply-percentage ${levelClass}">${level}%</div>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${levelClass}" style="width: ${level}%"></div>
                        </div>
                    </div>
                `;
                container.innerHTML += supplyHtml;
            });
        }

        function populateFaults(faults) {
            const container = document.getElementById('faultsContainer');
            container.innerHTML = '';
            
            if (faults.length === 0) {
                container.innerHTML = '<div class="no-faults">✅ Nessun guasto rilevato</div>';
            } else {
                faults.forEach(fault => {
                    const faultHtml = `
                        <div class="fault-item">
                            <div class="fault-icon">⚠️</div>
                            <div class="fault-content">
                                <div class="fault-type">${fault.type}</div>
                                <div class="fault-description">${fault.description}</div>
                                <div class="fault-timestamp">Rilevato: ${fault.timestamp}</div>
                            </div>
                        </div>
                    `;
                    container.innerHTML += faultHtml;
                });
            }
        }

        // Pulsanti azione
        exportBtn.addEventListener('click', function() {
            const distributorId = currentDistributorId.textContent;
            showMessage(`Esportazione report per distributore ${distributorId} in corso...`, 'info');
            // In futuro, qui ci sarà l'export del PDF
        });

        maintenanceBtn.addEventListener('click', function() {
            const distributorId = currentDistributorId.textContent;
            if (confirm(`Vuoi avviare la manutenzione per il distributore ${distributorId}?`)) {
                showMessage(`Modalità manutenzione attivata per ${distributorId}`, 'success');
                // In futuro, qui ci sarà la chiamata API
            }
        });

        emergencyBtn.addEventListener('click', function() {
            const distributorId = currentDistributorId.textContent;
            if (confirm(`ATTENZIONE: Vuoi attivare la procedura di emergenza per ${distributorId}?`)) {
                showMessage(`🚨 Procedura emergenza attivata per ${distributorId}`, 'error');
                // In futuro, qui ci sarà la chiamata API di emergenza
            }
        });

        // Logout
        logoutBtn.addEventListener('click', function() {
            if (confirm('Sei sicuro di voler uscire?')) {
                showMessage('Logout effettuato. Redirect alla pagina di login...', 'info');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            }
        });

        // Funzione per mostrare messaggi
        function showMessage(text, type = 'info') {
            messageDiv.textContent = text;
            messageDiv.className = `message ${type} show`;
            
            setTimeout(() => {
                messageDiv.classList.remove('show');
            }, 5000);
        }

        // Validazione input (solo maiuscole e numeri)
        searchInput.addEventListener('input', function(e) {
            this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        });