$(function () {
    // Variabile globale per memorizzare tutte le macchine
    let allMachines = [];
    
    // Verifica se il gestore è autenticato
    checkAuthentication();
    
    // Carica i dati del gestore
    loadManagerData();
    
    loadAllMachines();
    
    $("#logoutBtn").on("click", function() {
        $.ajax({
            url: '/api/manager/logout',
            method: 'POST',
            success: function() {
                window.location.href = "/manager/login.html";
            },
            error: function() {
                // Anche in caso di errore, reindirizza al login
                window.location.href = "/manager/login.html";
            }
        });
    });
    
    $("#searchForm").on("submit", function(e) {
        e.preventDefault();
        performSearch();
    });
    
    $("#resetBtn").on("click", function() {
        resetSearch();
    });
    
    function checkAuthentication() {
        $.ajax({
            url: '/api/manager/check-session',
            method: 'GET',
            success: function(response) {
                if (!response.authenticated) {
                    // Non autenticato - reindirizza al login
                    window.location.href = '/manager/login.html';
                }
            },
            error: function() {
                // Errore nella verifica - reindirizza al login per sicurezza
                window.location.href = '/manager/login.html';
            }
        });
    }
    
    function loadManagerData() {
        $.ajax({
            url: '/api/manager/check-session',
            method: 'GET',
            success: function(response) {
                if (response.authenticated) {
                    $('#username').text(response.name + ' ' + response.surname);
                }
            },
            error: function() {
                console.error('Errore nel caricamento dei dati del gestore');
            }
        });
    }
    
    function loadAllMachines() {
        $.ajax({
            url: "/api/distributor/machines-status",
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
                
                allMachines = [];
                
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
                    
                    $(this).find("supply").each(function() {
                        machine.supplies.push({
                            name: $(this).find("name").text(),
                            icon: $(this).find("icon").text(),
                            level: parseInt($(this).find("level").text())
                        });
                    });
                    
                    $(this).find("fault").each(function() {
                        machine.faults.push({
                            type: $(this).find("type").text(),
                            description: $(this).find("description").text(),
                            timestamp: $(this).find("timestamp").text()
                        });
                    });
                    
                    allMachines.push(machine);
                });
                
                updateStatistics();
                
                displayMachines(allMachines);
                
                showMessage(`${allMachines.length} macchine caricate con successo`, "success");
            },
            error: function(xhr, status, error) {
                showMessage("Errore nel caricamento dei dati: " + error, "error");
                $("#machinesList").html(`
                    <div style="text-align: center; padding: 3rem; color: #d32f2f;">
                        <p style="font-size: 1.2rem;">Errore nel caricamento dei dati</p>
                    </div>
                `);
            }
        });
    }
    
    function updateStatistics() {
        const totalMachines = allMachines.length;
        const activeMachines = allMachines.filter(m => m.status === "Attivo").length;
        const inactiveMachines = totalMachines - activeMachines;
        
        $("#totalMachines").text(totalMachines);
        $("#activeMachines").text(activeMachines);
        $("#inactiveMachines").text(inactiveMachines);
    }
    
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
            
            // Filtro per locazione
            if (searchLocation && !machine.location.toLowerCase().includes(searchLocation)) {
                return false;
            }
            
            // Filtro per stato
            if (searchStatus && machine.status !== searchStatus) {
                return false;
            }
            
            return true;
        });
        
        displayMachines(filteredMachines);
        
        const resultsText = `Trovati ${filteredMachines.length} distributori su ${allMachines.length}`;
        $("#searchResults").text(resultsText);
        
        if (filteredMachines.length === 0) {
            showMessage("Nessun distributore trovato con i criteri specificati", "info");
        } else {
            showMessage(`${filteredMachines.length} distributori trovati`, "success");
        }
    }
    
    function resetSearch() {
        $("#searchForm")[0].reset();
        $("#searchResults").text("");
        
        displayMachines(allMachines);
        
        showMessage("Visualizzazione di tutti i distributori", "info");
    }
    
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
        
        machines.forEach(function(machine) {
            const machineCard = createMachineCard(machine);
            $machinesList.append(machineCard);
        });
    }
    
    function createMachineCard(machine) {
        let statusClass = "active";
        if (machine.status === "Inattivo") {
            statusClass = "inactive";
        } else if (machine.status === "In Manutenzione" || machine.status === "Manutenzione") {
            statusClass = "maintenance";
        }
        // else if (machine.status === "Errore" || machine.status === "Guasto") {
        //     statusClass = "error";
        // }

        // barre delle forniture
        let suppliesHtml = "";
        machine.supplies.forEach(function(supply) {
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
        
        let statusHtml = "";
        if (machine.faults.length === 0) {
            statusHtml = `
                <div class="machine-status-info">
                    <span class="status-text">Nessun guasto rilevato</span>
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
