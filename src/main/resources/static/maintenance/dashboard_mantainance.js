$(function () {
    $.ajax({
        url: "/xml/machinesStatus.xml",
        type: "GET",
        dataType: "xml",
        success: function(xml) {
            const $response = $(xml).find("machinesResponse");
            const success = $response.attr("success");
            
            if (success === "false") {
                const message = $response.find("message").text();
                console.log(message || "Errore nel caricamento delle macchine");
                return;
            }

            console.log($response)

            
        }

    })
})