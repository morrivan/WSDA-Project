$(function () {
    // Carica i tecnici al caricamento della pagina
    loadTechnicians();
    
    // Event handler per il pulsante di logout
    $("#logoutBtn").on("click", function() {
        window.location.href = "/manager/login.html";
    });
    
    // Event handler per il form di aggiunta tecnico
    $("#addTechnicianForm").on("submit", function(e) {
        e.preventDefault();
        addTechnician();
    });
    
    // Funzione per caricare i tecnici dal file XML
    function loadTechnicians() {
        $.ajax({
            url: "/xml/technicians_status.xml",
            type: "GET",
            dataType: "xml",
            success: function(xml) {
                const $response = $(xml).find("tech_response");
                const success = $response.attr("success");
                
                if (success === "false") {
                    const message = $response.find("message").text();
                    showMessage(message || "Errore nel caricamento dei tecnici", "error");
                    return;
                }
                
                // Svuota la tabella
                const $tbody = $("#techniciansTableBody");
                $tbody.empty();
                
                // Conta i tecnici
                const $technicians = $response.find("tech");
                
                if ($technicians.length === 0) {
                    $tbody.html(`
                        <tr>
                            <td colspan="6" style="text-align: center; padding: 2rem; color: #666;">
                                Nessun tecnico presente nel sistema
                            </td>
                        </tr>
                    `);
                    return;
                }
                
                // Popola la tabella con i dati
                $technicians.each(function() {
                    const id = $(this).attr("id");
                    const nome = $(this).find("nome").text();
                    const cognome = $(this).find("cognome").text();
                    const email = $(this).find("email").first().text(); // Prende il primo elemento email
                    const telefono = $(this).find("n_telefono").text() || $(this).find("email").last().text(); // Fallback per errori nel XML
                    const dataRegistrazione = $(this).find("data_registrazione").text();
                    
                    // Formatta la data
                    const dataFormattata = formatDate(dataRegistrazione);
                    
                    // Crea la riga della tabella
                    const rowHtml = `
                        <tr data-tech-id="${id}">
                            <td><strong>${id}</strong></td>
                            <td>${nome} ${cognome}</td>
                            <td>${email}</td>
                            <td>${telefono}</td>
                            <td>${dataFormattata}</td>
                            <td>
                                <div class="table-actions">
                                    <button class="btn-icon btn-view" data-tech-id="${id}" title="Visualizza Stato">
                                        <img src="/assets/icons/view.svg" alt="View" />
                                    </button>
                                    <button class="btn-icon btn-edit" data-tech-id="${id}" title="Modifica">
                                        <img src="/assets/icons/edit.svg" alt="Edit" />
                                    </button>
                                    <button class="btn-danger btn-icon btn-delete" data-tech-id="${id}" title="Elimina">
                                        <img src="/assets/icons/delete.svg" alt="Delete" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                    
                    $tbody.append(rowHtml);
                });
                
                // Aggiungi event handlers per i pulsanti
                attachButtonHandlers();
                
                showMessage(`${$technicians.length} tecnici caricati con successo`, "success");
            },
            error: function(xhr, status, error) {
                showMessage("Errore nel caricamento del file XML: " + error, "error");
                $("#techniciansTableBody").html(`
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 2rem; color: #d32f2f;">
                            ⚠️ Errore nel caricamento dei dati
                        </td>
                    </tr>
                `);
            }
        });
    }
    
    // Funzione per formattare la data
    function formatDate(isoString) {
        if (!isoString) return "-";
        
        const date = new Date(isoString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        
        return `${day}/${month}/${year}`;
    }
    
    // Funzione per aggiungere event handlers ai pulsanti
    function attachButtonHandlers() {
        // Visualizza stato
        $(".btn-view").off("click").on("click", function() {
            const techId = $(this).data("tech-id");
            viewTechnician(techId);
        });
        
        // Modifica
        $(".btn-edit").off("click").on("click", function() {
            const techId = $(this).data("tech-id");
            editTechnician(techId);
        });
        
        // Elimina
        $(".btn-delete").off("click").on("click", function() {
            const techId = $(this).data("tech-id");
            deleteTechnician(techId);
        });
    }
    
    // Funzione per visualizzare lo stato di un tecnico
    function viewTechnician(techId) {
        showMessage(`Visualizzazione stato del tecnico ${techId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per modificare un tecnico
    function editTechnician(techId) {
        showMessage(`Modifica del tecnico ${techId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per eliminare un tecnico
    function deleteTechnician(techId) {
        if (confirm(`Sei sicuro di voler eliminare il tecnico ${techId}?`)) {
            showMessage(`Eliminazione del tecnico ${techId} (funzionalità da implementare)`, "info");
        }
    }
    
    // Funzione per aggiungere un nuovo tecnico
    function addTechnician() {
        const techId = $("#techId").val().trim().toUpperCase();
        const techName = $("#techName").val().trim();
        const techSurname = $("#techSurname").val().trim();
        const techEmail = $("#techEmail").val().trim();
        const techPhone = $("#techPhone").val().trim();
        const techPassword = $("#techPassword").val();
        
        // Validazione base
        if (!techId || !techName || !techSurname || !techEmail || !techPassword) {
            showMessage("Compila tutti i campi obbligatori", "error");
            return;
        }
        
        // Qui andrà la logica per salvare il nuovo tecnico
        showMessage(`Aggiunta del tecnico ${techId} (funzionalità da implementare)`, "info");
        
        // Reset del form
        $("#addTechnicianForm")[0].reset();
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
