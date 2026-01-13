$(function() {
    // Nascondi l'alert inizialmente
    $('#alertMessage').hide();

    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        
        const email = $('#email').val().trim();
        const password = $('#password').val();
        
        // Validazione client-side
        if (!email || !password) {
            showAlert('Inserisci email e password');
            return;
        }
        
        // Chiamata AJAX al backend
        $.ajax({
            url: '/api/maintenance/login',
            method: 'POST',
            data: {
                email: email,
                password: password
            },
            success: function(response) {
                if (response.success) {
                    // Login riuscito - reindirizza alla dashboard
                    window.location.href = '/maintenance/dashboard.html';
                } else {
                    showAlert(response.message || 'Errore durante il login');
                }
            },
            error: function(xhr) {
                if (xhr.status === 401) {
                    const response = xhr.responseJSON;
                    showAlert(response.message || 'Credenziali non valide');
                } else {
                    showAlert('Errore di connessione al server');
                }
            }
        });
    });
    
    function showAlert(message) {
        $('#alertMessage').text(message).slideDown(300);
        
        setTimeout(function() {
            $('#alertMessage').slideUp(300);
        }, 4000);
    }
});
