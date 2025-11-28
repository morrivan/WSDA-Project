$(function () {
    // Variabile globale per memorizzare tutte le macchine
    let allMachines = [];
    
    // Carica tutte le macchine al caricamento della pagina
    loadAllMachines();
    
    // Event handler per il pulsante di logout
    $("#logoutBtn").on("click", function() {
        window.location.href = "../../manager/login.html";
    });
    
    // Event handler per il form di ricerca
    $("#searchForm").on("submit", function(e) {
        e.preventDefault();
        console.log("bumma")
        performSearch();
    });
    
    // Event handler per il pulsante reset
    $("#resetBtn").on("click", function() {
        resetSearch();
    });
    
    // Funzione per caricare tutte le macchine dal file XML
    function loadAllMachines() {
        $.ajax({
            url: "/xml/machinesStatus.xml",
            type: "GET",
            dataType: "xml",
            success: function(xml) {
                const $response = $(xml).find("machinesResponse");
                const success = $response.attr("success");
                
                if (success === "false") {
                    const message = $response.find("message").text();
                    showMessage(message || "Errore nel caricamento delle macchine", "error");
                    return;
                }
                
                // Svuota l'array
                allMachines = [];
                
                // Conta le macchine
                const $machines = $response.find("machine");
                
                if ($machines.length === 0) {
                    showMessage("Nessuna macchina presente nel sistema", "info");
                    $("#machinesList").html(`
                        <div style="text-align: center; padding: 3rem; color: #666;">
                            <p style="font-size: 1.2rem;">Nessuna macchina presente nel sistema</p>
                        </div>
                    `);
                    return;
                }
                
                // Estrai i dati delle macchine
                $machines.each(function() {
                    const machine = {
                        id: $(this).attr("id"),
                        location: $(this).find("location").text(),
                        status: $(this).find("status").text(),
                        lastConnection: $(this).find("lastConnection").text(),
                        dispensedToday: parseInt($(this).find("dispensedToday").text()),
                        supplies: [],
                        faults: []
                    };
                    
                    // Estrai le forniture
                    $(this).find("supply").each(function() {
                        machine.supplies.push({
                            name: $(this).find("name").text(),
                            icon: $(this).find("icon").text(),
                            level: parseInt($(this).find("level").text())
                        });
                    });
                    
                    // Estrai i guasti
                    $(this).find("fault").each(function() {
                        machine.faults.push({
                            type: $(this).find("type").text(),
                            description: $(this).find("description").text(),
                            timestamp: $(this).find("timestamp").text()
                        });
                    });
                    
                    allMachines.push(machine);
                });
                
                // Aggiorna le statistiche
                updateStatistics();
                
                // Visualizza tutte le macchine
                displayMachines(allMachines);
                
                showMessage(`${allMachines.length} macchine caricate con successo`, "success");
            },
            error: function(xhr, status, error) {
                showMessage("Errore nel caricamento del file XML: " + error, "error");
                $("#machinesList").html(`
                    <div style="text-align: center; padding: 3rem; color: #d32f2f;">
                        <p style="font-size: 1.2rem;">⚠️ Errore nel caricamento dei dati</p>
                    </div>
                `);
            }
        });
    }
    
    // Funzione per aggiornare le statistiche
    function updateStatistics() {
        const totalMachines = allMachines.length;
        const activeMachines = allMachines.filter(m => m.status === "Attivo").length;
        const inactiveMachines = totalMachines - activeMachines;
        
        $("#totalMachines").text(totalMachines);
        $("#activeMachines").text(activeMachines);
        $("#inactiveMachines").text(inactiveMachines);
    }
    
    // Funzione per eseguire la ricerca
    function performSearch() {
        const searchId = $("#searchId").val().trim().toUpperCase();
        const searchLocation = $("#searchLocation").val().trim().toLowerCase();
        const searchStatus = $("#searchStatus").val();
        
        // Filtra le macchine in base ai criteri
        let filteredMachines = allMachines.filter(function(machine) {
            // Filtro per ID
            if (searchId && machine.id !== searchId) {
                return false;
            }
            
            // Filtro per ubicazione (ricerca parziale, case-insensitive)
            if (searchLocation && !machine.location.toLowerCase().includes(searchLocation)) {
                return false;
            }
            
            // Filtro per stato
            if (searchStatus && machine.status !== searchStatus) {
                return false;
            }
            
            return true;
        });
        
        // Visualizza i risultati
        displayMachines(filteredMachines);
        
        // Mostra messaggio con i risultati
        const resultsText = `Trovati ${filteredMachines.length} distributori su ${allMachines.length}`;
        $("#searchResults").text(resultsText);
        
        if (filteredMachines.length === 0) {
            showMessage("Nessun distributore trovato con i criteri specificati", "info");
        } else {
            showMessage(`${filteredMachines.length} distributori trovati`, "success");
        }
    }
    
    // Funzione per resettare la ricerca
    function resetSearch() {
        // Resetta il form
        $("#searchForm")[0].reset();
        $("#searchResults").text("");
        
        // Visualizza tutte le macchine
        displayMachines(allMachines);
        
        showMessage("Visualizzazione di tutti i distributori", "info");
    }
    
    // Funzione per visualizzare le macchine
    function displayMachines(machines) {
        const $machinesList = $("#machinesList");
        $machinesList.empty();
        
        if (machines.length === 0) {
            $machinesList.html(`
                <div style="text-align: center; padding: 3rem; color: #666;">
                    <p style="font-size: 1.2rem;">Nessuna macchina trovata</p>
                </div>
            `);
            return;
        }
        
        // Crea una card per ogni macchina
        machines.forEach(function(machine) {
            const machineCard = createMachineCard(machine);
            $machinesList.append(machineCard);
        });
    }
    
    // Funzione per creare la card di una macchina
    function createMachineCard(machine) {
        // Determina la classe dello stato
        let statusClass = "active";
        if (machine.status === "Inattivo") {
            statusClass = "inactive";
        } 
        // else if (machine.status === "Errore" || machine.status === "Guasto") {
        //     statusClass = "error";
        // }
        
        // Crea le barre delle forniture
        let suppliesHtml = "";
        machine.supplies.forEach(function(supply) {
            // Determina la classe in base al livello
            let levelClass = "";
            let percentageClass = "";
            if (supply.level < 15) {
                levelClass = "low";
                percentageClass = "error";
            } else if (supply.level < 50) {
                levelClass = "medium";
                percentageClass = "warning";
            } else {
                levelClass = "high";
            }
            
            suppliesHtml += `
                <div class="supply-item">
                    <label>${supply.name}</label>
                    <div class="progress-bar">
                        <div class="progress-fill ${levelClass}" style="width: ${supply.level}%"></div>
                    </div>
                    <span class="percentage ${percentageClass}">${supply.level}%</span>
                </div>
            `;
        });
        
        // Crea i messaggi di stato/guasto
        let statusHtml = "";
        if (machine.faults.length === 0) {
            statusHtml = `
                <div class="machine-status-info">
                    <span class="status-text">✓ Nessun guasto rilevato</span>
                </div>
            `;
        } else {
            machine.faults.forEach(function(fault) {
                let faultClass = "warning";
                let faultIcon = "⚠";
                
                if (fault.type.toLowerCase().includes("errore") || 
                    fault.type.toLowerCase().includes("critico")) {
                    faultClass = "error";
                    faultIcon = "❌";
                }
                
                statusHtml += `
                    <div class="machine-status-info">
                        <span class="status-text ${faultClass}">
                            ${faultIcon} ${fault.type}: ${fault.description}
                        </span>
                    </div>
                `;
            });
        }
        
        // Crea la card completa
        const cardHtml = `
            <div class="machine-card" data-machine-id="${machine.id}">
                <div class="machine-header">
                    <div class="machine-id">
                        <span class="machine-icon">☕</span>
                        <strong>${machine.id}</strong>
                        <span class="machine-location">${machine.location}</span>
                    </div>
                    <div class="machine-status">
                        <span class="status-badge ${statusClass}">${machine.status}</span>
                    </div>
                </div>
                <div class="machine-body">
                    <div class="supply-levels">
                        ${suppliesHtml}
                    </div>
                    <div class="status-container">
                        ${statusHtml}
                    </div>
                </div>
            </div>
        `;
        
        return cardHtml;
    }
    
    // Funzione per mostrare messaggi
    function showMessage(text, type) {
        const $message = $("#message");
        $message.removeClass("success error info");
        $message.addClass(type);
        $message.text(text);
        $message.fadeIn();
        
        setTimeout(function() {
            $message.fadeOut();
        }, 5000);
    }
});
