$(function() {
    // Validazione in tempo reale per conferma password
    $('#confirmPassword').on('input', function() {
        const password = $('#password').val();
        const confirmPassword = $(this).val();
        
        if (confirmPassword && password !== confirmPassword) {
            $(this).css('border-color', '#e74c3c');
        } else {
            $(this).css('border-color', '');
        }
    });
    
    // Validazione lunghezza password
    $('#password').on('input', function() {
        const password = $(this).val();
        
        if (password && password.length < 6) {
            $(this).css('border-color', '#e74c3c');
        } else {
            $(this).css('border-color', '');
        }
    });
    
    $('#registerForm').on('submit', function(e) {
        e.preventDefault(); // Previene il submit standard del form
        e.stopPropagation(); // Previene la propagazione dell'evento
        
        // Ottieni i valori del form
        const firstName = $('#firstName').val().trim();
        const lastName = $('#lastName').val().trim();
        const email = $('#email').val().trim();
        const password = $('#password').val();
        const confirmPassword = $('#confirmPassword').val();
        
        // Nascondi eventuali alert precedenti
        $('#alertMessage').hide();
        
        // Validazione campi vuoti
        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            showAlert('Tutti i campi sono obbligatori.', 'error');
            return false;
        }
        
        // Validazione email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showAlert('Inserisci un indirizzo email valido.', 'error');
            return false;
        }
        
        // Validazione password
        if (password.length < 6) {
            showAlert('La password deve contenere almeno 6 caratteri.', 'error');
            $('#password').focus();
            return false;
        }
        
        // Validazione corrispondenza password
        if (password !== confirmPassword) {
            showAlert('Le password non coincidono.', 'error');
            $('#confirmPassword').focus();
            return false;
        }
        
        // Disabilita il pulsante durante il caricamento
        const $submitBtn = $('.btn-login');
        const originalText = $submitBtn.text();
        $submitBtn.prop('disabled', true).text('Registrazione in corso...');
        
        // Chiamata API di registrazione
        $.ajax({
            url: '/api/customer/register',
            type: 'POST',
            data: {
                name: firstName,
                surname: lastName,
                email: email,
                password: password
            },
            success: function(response) {
                if (response.success) {
                    // Registrazione riuscita - mostra messaggio di successo
                    showAlert('Registrazione completata! Reindirizzamento...', 'success');
                    
                    // Reindirizza alla dashboard dopo 1 secondo
                    setTimeout(function() {
                        window.location.href = '/customer/dashboard.html';
                    }, 1000);
                } else {
                    // Registrazione fallita
                    showAlert(response.message || 'Errore durante la registrazione. Riprova.', 'error');
                    $submitBtn.prop('disabled', false).text(originalText);
                }
            },
            error: function(xhr, status, error) {
                console.error('Errore durante la registrazione:', error);
                
                let errorMessage = 'Errore durante la registrazione. Riprova.';
                
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                } else if (xhr.status === 400) {
                    errorMessage = 'Dati non validi. Verifica i campi inseriti.';
                } else if (xhr.status === 0) {
                    errorMessage = 'Impossibile connettersi al server.';
                }
                
                showAlert(errorMessage, 'error');
                $submitBtn.prop('disabled', false).text(originalText);
            }
        });
        
        return false; // Previene ulteriormente il submit del form
    });
    
    /**
     * Mostra un messaggio di alert
     * @param {string} message - Il messaggio da mostrare
     * @param {string} type - Tipo di alert: 'error' o 'success'
     */
    function showAlert(message, type) {
        const $alert = $('#alertMessage');
        $alert.removeClass('error success')
              .addClass(type)
              .text(message)
              .fadeIn(300);
        
        // Se è un messaggio di successo, nascondilo dopo 3 secondi
        if (type === 'success') {
            setTimeout(function() {
                $alert.fadeOut(300);
            }, 3000);
        }
    }
});
