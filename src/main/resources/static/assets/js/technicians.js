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
    // TODO: fare con spring
    function deleteTechnician(techId) {
        if (confirm(`Sei sicuro di voler eliminare il tecnico ${techId}?\n\nNOTA: L'eliminazione è temporanea e i dati torneranno al refresh della pagina.`)) {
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
            
            showMessage(`Tecnico ${techId} eliminato (temporaneamente)`, "success");
        }
    }
    
    // TODO Sarà poi fatta tramite richieste al controller/db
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
        
        // Validazione email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(techEmail)) {
            showMessage("Inserisci un indirizzo email valido", "error");
            return;
        }
        
        // Controlla se l'ID esiste già
        if ($(`tr[data-tech-id="${techId}"]`).length > 0) {
            showMessage(`Il tecnico con ID ${techId} esiste già`, "error");
            return;
        }
        
        // Controlla se l'email esiste già
        let emailExists = false;
        $("#techniciansTableBody tr").each(function() {
            const rowEmail = $(this).find("td:eq(2)").text();
            if (rowEmail === techEmail) {
                emailExists = true;
                return false; // break
            }
        });
        
        if (emailExists) {
            showMessage("Un tecnico con questa email esiste già", "error");
            return;
        }
        
        const today = new Date();
        const dataFormattata = formatDate(today.toISOString());
        
        const rowHtml = `
            <tr data-tech-id="${techId}" class="new-row">
                <td><strong>${techId}</strong></td>
                <td>${techName} ${techSurname}</td>
                <td>${techEmail}</td>
                <td>${techPhone || "-"}</td>
                <td>${dataFormattata}</td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon btn-view" data-tech-id="${techId}" title="Visualizza Stato">
                            <img src="/assets/icons/view.svg" alt="View" />
                        </button>
                        <button class="btn-icon btn-edit" data-tech-id="${techId}" title="Modifica">
                            <img src="/assets/icons/edit.svg" alt="Edit" />
                        </button>
                        <button class="btn-danger btn-icon btn-delete" data-tech-id="${techId}" title="Elimina">
                            <img src="/assets/icons/delete.svg" alt="Delete" />
                        </button>
                    </div>
                </td>
            </tr>
        `;
        
        // Rimuove il messaggio "Nessun tecnico presente" se esiste
        $("#techniciansTableBody").find('td[colspan="6"]').closest('tr').remove();
        
        const $newRow = $(rowHtml);
        $newRow.hide();
        $("#techniciansTableBody").append($newRow);
        $newRow.fadeIn(600);
        
        attachButtonHandlers();
        
        showMessage(`Tecnico ${techId} aggiunto con successo! (I dati saranno persi al refresh della pagina)`, "success");
        
        $("#addTechnicianForm")[0].reset();
        
        $('html, body').animate({
            scrollTop: $("#techniciansTableBody").offset().top - 100
        }, 500);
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
