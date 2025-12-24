$(function () {
    // Verifica se il gestore è autenticato
    checkAuthentication();
    
    loadMachines();
    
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
    
    $("#addMachineForm").on("submit", function(e) {
        e.preventDefault();
        addMachine();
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
    
    function loadMachines() {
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
                
                // Svuota la tabella
                const $tbody = $("#machinesTableBody");
                $tbody.empty();
                
                // Conta le macchine
                const $machines = $response.find("machine");
                
                if ($machines.length === 0) {
                    $tbody.html(`
                        <tr>
                            <td colspan="7" style="text-align: center; padding: 2rem; color: #666;">
                                Nessuna macchina presente nel sistema
                            </td>
                        </tr>
                    `);
                    return;
                }
                
                $machines.each(function() {
                    const id = $(this).attr("id");
                    const location = $(this).find("location").text();
                    const status = $(this).find("status").text();
                    const lastConnection = $(this).find("lastConnection").text();
                    const dispensedToday = $(this).find("dispensedToday").text();
                    
                    const lastConnectionFormatted = formatDateTime(lastConnection);
                    
                    // Determina la classe dello stato
                    let statusClass = "active";
                    let statusText = status;
                    if (status === "Inattivo") {
                        statusClass = "inactive";
                    } else if (status === "In Manutenzione" || status === "Manutenzione") {
                        statusClass = "maintenance";
                    }
                    // else if (status === "Errore" || status === "Guasto") {
                    //     statusClass = "error";
                    // }
                    
                    const isActive = status === "Attivo";
                    const checkedAttr = isActive ? "checked" : "";
                    
                    const rowHtml = `
                        <tr data-machine-id="${id}">
                            <td><strong>${id}</strong></td>
                            <td>${location}</td>
                            <td>${lastConnectionFormatted}</td>
                            <td>${dispensedToday}</td>
                            <td>
                                <span class="status-badge ${statusClass}">${statusText}</span>
                            </td>
                            <td>
                                <label class="switch">
                                    <input type="checkbox" ${checkedAttr} data-machine-id="${id}" class="machine-toggle" />
                                    <span class="slider"></span>
                                </label>
                            </td>
                            <td>
                                <div class="table-actions">
                                    <!-- <button class="btn-icon btn-view" data-machine-id="${id}" title="Visualizza Stato">
                                        <img src="/assets/icons/view.svg" alt="View" />
                                    </button>
                                    <button class="btn-icon btn-edit" data-machine-id="${id}" title="Modifica">
                                        <img src="/assets/icons/edit.svg" alt="Edit" />
                                    </button> -->
                                    <button class="btn-danger btn-icon btn-delete" data-machine-id="${id}" title="Elimina">
                                        <img src="/assets/icons/delete.svg" alt="Delete" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                    
                    $tbody.append(rowHtml);
                });
                
                // Aggiungi event handlers per i pulsanti e toggle
                attachButtonHandlers();
                attachToggleHandlers();
                
                showMessage(`${$machines.length} macchine caricate con successo`, "success");
            },
            error: function(xhr, status, error) {
                showMessage("Errore nel caricamento del file XML: " + error, "error");
                $("#machinesTableBody").html(`
                    <tr>
                        <td colspan="7" style="text-align: center; padding: 2rem; color: #d32f2f;">
                            Errore nel caricamento dei dati
                        </td>
                    </tr>
                `);
            }
        });
    }
    
    function formatDateTime(isoString) {
        if (!isoString) return "-";
        
        const date = new Date(isoString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    }
    
    // Funzione per aggiungere event handlers ai pulsanti
    function attachButtonHandlers() {
        // Visualizza stato
        $(".btn-view").off("click").on("click", function() {
            const machineId = $(this).data("machine-id");
            viewMachine(machineId);
        });
        
        // Modifica
        $(".btn-edit").off("click").on("click", function() {
            const machineId = $(this).data("machine-id");
            editMachine(machineId);
        });
        
        // Elimina
        $(".btn-delete").off("click").on("click", function() {
            const machineId = $(this).data("machine-id");
            deleteMachine(machineId);
        });
    }
    
    // Funzione per aggiungere event handlers agli switch di attivazione
    function attachToggleHandlers() {
        $(".machine-toggle").off("change").on("change", function() {
            const machineId = $(this).data("machine-id");
            const isActive = $(this).is(":checked");
            toggleMachineStatus(machineId, isActive);
        });
    }
    
    // Funzione per visualizzare lo stato di una macchina
    // TODO: con server spring
    function viewMachine(machineId) {
        showMessage(`Visualizzazione stato della macchina ${machineId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per modificare una macchina
    // TODO: con server spring
    function editMachine(machineId) {
        showMessage(`Modifica della macchina ${machineId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per eliminare una macchina
    function deleteMachine(machineId) {
        if (confirm(`Sei sicuro di voler eliminare definitivamente la macchina ${machineId}?`)) {
            $.ajax({
                url: `/api/distributor/${machineId}`,
                type: 'DELETE',
                success: function(response) {
                    if (response.success) {
                        showMessage(`Macchina ${machineId} eliminata con successo`, "success");
                        
                        // Rimuovi la riga dalla tabella con animazione
                        const $row = $(`tr[data-machine-id="${machineId}"]`);
                        $row.fadeOut(400, function() {
                            $(this).remove();
                            
                            if ($("#machinesTableBody tr").length === 0) {
                                $("#machinesTableBody").html(`
                                    <tr>
                                        <td colspan="7" style="text-align: center; padding: 2rem; color: #666;">
                                            Nessuna macchina presente nel sistema
                                        </td>
                                    </tr>
                                `);
                            }
                        });
                    } else {
                        showMessage(response.message || "Errore durante l'eliminazione", "error");
                    }
                },
                error: function(xhr, status, error) {
                    console.error("Errore durante l'eliminazione:", error);
                    let errorMessage = "Errore durante l'eliminazione della macchina";
                    if (xhr.responseJSON && xhr.responseJSON.message) {
                        errorMessage = xhr.responseJSON.message;
                    }
                    showMessage(errorMessage, "error");
                }
            });
        }
    }
    
    // Funzione per cambiare lo stato di attivazione
    function toggleMachineStatus(machineId, isActive) {
        $.ajax({
            url: `/api/distributor/${machineId}/toggle-status`,
            type: 'POST',
            success: function(response) {
                if (response.success) {
                    const $row = $(`tr[data-machine-id="${machineId}"]`);
                    const $statusBadge = $row.find(".status-badge");
                    const $toggle = $row.find(".machine-toggle");
                    
                    // Aggiorna il badge di stato
                    const isNowActive = response.status === "ACTIVE";
                    
                    if (isNowActive) {
                        $statusBadge.removeClass("inactive error").addClass("active");
                        $statusBadge.text("Attivo");
                        $toggle.prop("checked", true);
                        showMessage(`Macchina ${machineId} attivata`, "success");
                    } else {
                        $statusBadge.removeClass("active error").addClass("inactive");
                        $statusBadge.text("Inattivo");
                        $toggle.prop("checked", false);
                        showMessage(`Macchina ${machineId} disattivata`, "info");
                    }
                } else {
                    showMessage(response.message || "Errore durante il cambio di stato", "error");
                    // Ripristina lo stato del toggle in caso di errore
                    const $row = $(`tr[data-machine-id="${machineId}"]`);
                    const $toggle = $row.find(".machine-toggle");
                    $toggle.prop("checked", !isActive);
                }
            },
            error: function(xhr, status, error) {
                console.error("Errore durante il cambio di stato:", error);
                let errorMessage = "Errore durante il cambio di stato";
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                }
                showMessage(errorMessage, "error");
                // Ripristina lo stato del toggle in caso di errore
                const $row = $(`tr[data-machine-id="${machineId}"]`);
                const $toggle = $row.find(".machine-toggle");
                $toggle.prop("checked", !isActive);
            }
        });
    }
    
    function addMachine() {
        const location = $("#location").val().trim();
        const latitude = $("#latitude").val().trim();
        const longitude = $("#longitude").val().trim();
        
        // Validazione base
        if (!location) {
            showMessage("La posizione è obbligatoria", "error");
            return;
        }
        
        // Disabilita il pulsante durante la creazione
        const $submitBtn = $("#addMachineForm button[type='submit']");
        const originalText = $submitBtn.text();
        $submitBtn.prop("disabled", true).text("Creazione in corso...");
        
        // Prepara i dati da inviare
        const data = {
            location: location
        };
        
        // Aggiungi latitudine e longitudine solo se forniti
        if (latitude) {
            data.latitude = parseFloat(latitude);
        }
        if (longitude) {
            data.longitude = parseFloat(longitude);
        }
        
        // Chiamata AJAX al backend
        $.ajax({
            url: "/api/distributor/create",
            type: "POST",
            data: data,
            success: function(response) {
                if (response.success) {
                    showMessage(`Distributore ${response.distributorId} creato con successo!`, "success");
                    
                    // Reset del form
                    $("#addMachineForm")[0].reset();
                    
                    // Ricarica la lista delle macchine
                    loadMachines();
                } else {
                    showMessage(response.message || "Errore durante la creazione del distributore", "error");
                }
                $submitBtn.prop("disabled", false).text(originalText);
            },
            error: function(xhr, status, error) {
                console.error("Errore durante la creazione del distributore:", error);
                
                let errorMessage = "Errore durante la creazione del distributore";
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                }
                
                showMessage(errorMessage, "error");
                $submitBtn.prop("disabled", false).text(originalText);
            }
        });
    }
    
    function showMessage(text, type) {
        const $message = $("#message");
        $message.removeClass("success error info");
        $message.addClass(type);
        $message.text(text);
        $message.fadeIn();

        // Solo per i messaggi di errore, esegui l'animazione di scroll
        if (type === "error") {
            $("html, body").animate({
                scrollTop: $message.offset().top - 20,
            }, 300);
        }
        
        setTimeout(function() {
            $message.fadeOut();
        }, 5000);
    }
});
