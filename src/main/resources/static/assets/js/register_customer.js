$(function() {
    $('#registerForm').on('submit', function(e) {
        e.preventDefault(); // Previene il submit standard del form
        
        window.location.href = '../../customer/dashboard.html';
    });
});
