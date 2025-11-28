$(function () {
    // Carica le macchine al caricamento della pagina
    loadMachines();
    
    // Event handler per il pulsante di logout
    $("#logoutBtn").on("click", function() {
        window.location.href = "../../manager/login.html";
    });
    
    // Event handler per il form di aggiunta macchina
    $("#addMachineForm").on("submit", function(e) {
        e.preventDefault();
        addMachine();
    });
    
    // Funzione per caricare le macchine dal file XML
    function loadMachines() {
        $.ajax({
            url: "/xml/machines_status.xml",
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
                
                // Popola la tabella con i dati
                $machines.each(function() {
                    const id = $(this).attr("id");
                    const location = $(this).find("location").text();
                    const status = $(this).find("status").text();
                    const lastConnection = $(this).find("lastConnection").text();
                    const dispensedToday = $(this).find("dispensedToday").text();
                    
                    // Formatta la data/ora
                    const lastConnectionFormatted = formatDateTime(lastConnection);
                    
                    // Determina la classe dello stato
                    let statusClass = "active";
                    let statusText = status;
                    if (status === "Inattivo") {
                        statusClass = "inactive";
                    }
                    // else if (status === "Errore" || status === "Guasto") {
                    //     statusClass = "error";
                    // }
                    
                    // Determina se lo switch è attivo
                    const isActive = status === "Attivo";
                    const checkedAttr = isActive ? "checked" : "";
                    
                    // Crea la riga della tabella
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
                                    <button class="btn-icon btn-view" data-machine-id="${id}" title="Visualizza Stato">
                                        <img src="/assets/icons/view.svg" alt="View" />
                                    </button>
                                    <button class="btn-icon btn-edit" data-machine-id="${id}" title="Modifica">
                                        <img src="/assets/icons/edit.svg" alt="Edit" />
                                    </button>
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
                            ⚠️ Errore nel caricamento dei dati
                        </td>
                    </tr>
                `);
            }
        });
    }
    
    // Funzione per formattare la data/ora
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
    function viewMachine(machineId) {
        showMessage(`Visualizzazione stato della macchina ${machineId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per modificare una macchina
    function editMachine(machineId) {
        showMessage(`Modifica della macchina ${machineId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per eliminare una macchina
    function deleteMachine(machineId) {
        if (confirm(`Sei sicuro di voler eliminare la macchina ${machineId}?\n\nNOTA: L'eliminazione è temporanea e i dati torneranno al refresh della pagina.`)) {
            const $row = $(`tr[data-machine-id="${machineId}"]`);
            
            // Animazione di fade out prima di rimuovere
            $row.fadeOut(400, function() {
                $(this).remove();
                
                // Se non ci sono più righe, mostra il messaggio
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
            
            showMessage(`Macchina ${machineId} eliminata (temporaneamente)`, "success");
        }
    }
    
    // Funzione per cambiare lo stato di attivazione
    // ! successivamente da fare con chiamata al server
    function toggleMachineStatus(machineId, isActive) {
        const $row = $(`tr[data-machine-id="${machineId}"]`);
        const $statusBadge = $row.find(".status-badge");
        
        if (isActive) {
            $statusBadge.removeClass("inactive error").addClass("active");
            $statusBadge.text("Attivo");
            showMessage(`Macchina ${machineId} attivata`, "success");
        } else {
            $statusBadge.removeClass("active error").addClass("inactive");
            $statusBadge.text("Inattivo");
            showMessage(`Macchina ${machineId} disattivata`, "info");
        }
    }
    
    // Funzione per aggiungere una nuova macchina
    function addMachine() {
        const machineId = $("#machineId").val().trim().toUpperCase();
        const location = $("#location").val().trim();
        
        // Validazione base
        if (!machineId || !location) {
            showMessage("Compila tutti i campi obbligatori", "error");
            return;
        }
        
        // Controlla se l'ID esiste già
        if ($(`tr[data-machine-id="${machineId}"]`).length > 0) {
            showMessage(`La macchina con ID ${machineId} esiste già`, "error");
            return;
        }
        
        // Crea la data/ora attuale
        const now = new Date();
        const lastConnectionFormatted = formatDateTime(now.toISOString());
        
        // Crea la nuova riga (macchina inizialmente attiva con 0 erogazioni)
        const rowHtml = `
            <tr data-machine-id="${machineId}" class="new-row">
                <td><strong>${machineId}</strong></td>
                <td>${location}</td>
                <td>${lastConnectionFormatted}</td>
                <td>0</td>
                <td>
                    <span class="status-badge active">Attivo</span>
                </td>
                <td>
                    <label class="switch">
                        <input type="checkbox" checked data-machine-id="${machineId}" class="machine-toggle" />
                        <span class="slider"></span>
                    </label>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon btn-view" data-machine-id="${machineId}" title="Visualizza Stato">
                            <img src="/assets/icons/view.svg" alt="View" />
                        </button>
                        <button class="btn-icon btn-edit" data-machine-id="${machineId}" title="Modifica">
                            <img src="/assets/icons/edit.svg" alt="Edit" />
                        </button>
                        <button class="btn-danger btn-icon btn-delete" data-machine-id="${machineId}" title="Elimina">
                            <img src="/assets/icons/delete.svg" alt="Delete" />
                        </button>
                    </div>
                </td>
            </tr>
        `;
        
        // Rimuove il messaggio "Nessuna macchina presente" se esiste
        $("#machinesTableBody").find('td[colspan="7"]').closest('tr').remove();
        
        // Aggiunge la nuova riga alla tabella con animazione
        const $newRow = $(rowHtml);
        $newRow.hide();
        $("#machinesTableBody").append($newRow);
        $newRow.fadeIn(600);
        
        // Aggiungi event handlers per i pulsanti e toggle della nuova riga
        attachButtonHandlers();
        attachToggleHandlers();
        
        // Mostra messaggio di successo
        showMessage(`Macchina ${machineId} aggiunta con successo! (I dati saranno persi al refresh della pagina)`, "success");
        
        // Reset del form
        $("#addMachineForm")[0].reset();
        
        // Scroll alla tabella per vedere la nuova macchina
        $('html, body').animate({
            scrollTop: $("#machinesTableBody").offset().top - 100
        }, 500);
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
