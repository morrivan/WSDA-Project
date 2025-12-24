$(function () {
    // Verifica se il gestore è autenticato
    checkAuthentication();
    
    loadTechnicians();
    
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
    
    $("#addTechnicianForm").on("submit", function(e) {
        e.preventDefault();
        addTechnician();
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
    
    function loadTechnicians() {
        $.ajax({
            url: "/api/manager/technicians-status",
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
                
                const $tbody = $("#techniciansTableBody");
                $tbody.empty();
                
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
                
                $technicians.each(function() {
                    const id = $(this).attr("id");
                    const nome = $(this).find("nome").text();
                    const cognome = $(this).find("cognome").text();
                    const email = $(this).find("email").first().text(); // Prende il primo elemento email
                    const telefono = $(this).find("n_telefono").text();
                    const dataRegistrazione = $(this).find("data_registrazione").text();
                    
                    const dataFormattata = formatDate(dataRegistrazione);
                    
                    const rowHtml = `
                        <tr data-tech-id="${id}">
                            <td><strong>${id}</strong></td>
                            <td>${nome} ${cognome}</td>
                            <td>${email}</td>
                            <td>${telefono}</td>
                            <td>${dataFormattata}</td>
                            <td>
                                <div class="table-actions">
                                    <!-- <button class="btn-icon btn-view" data-tech-id="${id}" title="Visualizza Stato">
                                        <img src="/assets/icons/view.svg" alt="View" />
                                    </button>
                                    <button class="btn-icon btn-edit" data-tech-id="${id}" title="Modifica">
                                        <img src="/assets/icons/edit.svg" alt="Edit" />
                                    </button> -->
                                    <button class="btn-danger btn-icon btn-delete" data-tech-id="${id}" title="Elimina">
                                        <img src="/assets/icons/delete.svg" alt="Delete" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                    
                    $tbody.append(rowHtml);
                });
                
                attachButtonHandlers();
                
                showMessage(`${$technicians.length} tecnici caricati con successo`, "success");
            },
            error: function(xhr, status, error) {
                showMessage("Errore nel caricamento del file XML: " + error, "error");
                $("#techniciansTableBody").html(`
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 2rem; color: #d32f2f;">
                            Errore nel caricamento dei dati
                        </td>
                    </tr>
                `);
            }
        });
    }
    
    function formatDate(isoString) {
        if (!isoString) return "-";
        
        const date = new Date(isoString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        
        return `${day}/${month}/${year}`;
    }
    
    function attachButtonHandlers() {
        $(".btn-view").off("click").on("click", function() {
            const techId = $(this).data("tech-id");
            viewTechnician(techId);
        });
        
        $(".btn-edit").off("click").on("click", function() {
            const techId = $(this).data("tech-id");
            editTechnician(techId);
        });
        
        $(".btn-delete").off("click").on("click", function() {
            const techId = $(this).data("tech-id");
            deleteTechnician(techId);
        });
    }
    
    // Funzione per visualizzare lo stato di un tecnico
    // TODO: fare con spring
    function viewTechnician(techId) {
        showMessage(`Visualizzazione stato del tecnico ${techId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per modificare un tecnico
    // TODO: fare con spring
    function editTechnician(techId) {
        showMessage(`Modifica del tecnico ${techId} (funzionalità da implementare)`, "info");
    }
    
    // Funzione per eliminare un tecnico
    function deleteTechnician(techId) {
        if (confirm(`Sei sicuro di voler eliminare definitivamente il tecnico ${techId}?`)) {
            $.ajax({
                url: `/api/manager/technicians/${techId}`,
                type: 'DELETE',
                success: function(response) {
                    if (response.success) {
                        showMessage(`Tecnico ${techId} eliminato con successo`, "success");
                        
                        // Rimuovi la riga dalla tabella con animazione
                        const $row = $(`tr[data-tech-id="${techId}"]`);
                        $row.fadeOut(400, function() {
                            $(this).remove();
                            
                            if ($("#techniciansTableBody tr").length === 0) {
                                $("#techniciansTableBody").html(`
                                    <tr>
                                        <td colspan="6" style="text-align: center; padding: 2rem; color: #666;">
                                            Nessun tecnico presente nel sistema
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
                    let errorMessage = "Errore durante l'eliminazione del tecnico";
                    if (xhr.responseJSON && xhr.responseJSON.message) {
                        errorMessage = xhr.responseJSON.message;
                    }
                    showMessage(errorMessage, "error");
                }
            });
        }
    }
    
    // Funzione per aggiungere un nuovo tecnico
    function addTechnician() {
        const techName = $("#techName").val().trim();
        const techSurname = $("#techSurname").val().trim();
        const techEmail = $("#techEmail").val().trim();
        const techPhone = $("#techPhone").val().trim();
        const techPassword = $("#techPassword").val();
        
        // Validazione base
        if (!techName || !techSurname || !techEmail || !techPassword) {
            showMessage("Compila tutti i campi obbligatori", "error");
            return;
        }
        
        // Validazione email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(techEmail)) {
            showMessage("Inserisci un indirizzo email valido", "error");
            return;
        }
        
        // Disabilita il pulsante durante la creazione
        const $submitBtn = $("#addTechnicianForm button[type='submit']");
        const originalText = $submitBtn.text();
        $submitBtn.prop("disabled", true).text("Creazione in corso...");
        
        // Chiamata AJAX al backend
        $.ajax({
            url: "/api/manager/technicians/create",
            type: "POST",
            data: {
                name: techName,
                surname: techSurname,
                email: techEmail,
                password: techPassword,
                phoneNumber: techPhone
            },
            success: function(response) {
                if (response.success) {
                    showMessage(`Tecnico ${response.technicianId} creato con successo!`, "success");
                    
                    // Reset del form
                    $("#addTechnicianForm")[0].reset();
                    
                    // Ricarica la lista dei tecnici
                    loadTechnicians();
                } else {
                    showMessage(response.message || "Errore durante la creazione del tecnico", "error");
                }
                $submitBtn.prop("disabled", false).text(originalText);
            },
            error: function(xhr, status, error) {
                console.error("Errore durante la creazione del tecnico:", error);
                
                let errorMessage = "Errore durante la creazione del tecnico";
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
