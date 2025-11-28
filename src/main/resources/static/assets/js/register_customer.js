$(function() {
    // Gestione del submit del form di login
    $('#registerForm').on('submit', function(e) {
        e.preventDefault(); // Previene il submit standard del form
        
        window.location.href = '../../customer/dashboard.html';
        // console.log($('input#email').val())
    });
});
