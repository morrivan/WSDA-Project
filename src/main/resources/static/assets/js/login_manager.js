$(function() {
    
    // Gestione del submit del form di login
    $('#loginForm').on('submit', function(e) {
        e.preventDefault(); // Previene il submit standard del form
        
        window.location.href = '../../manager/dashboard.html';
        // console.log($('input#email').val())
    });
});