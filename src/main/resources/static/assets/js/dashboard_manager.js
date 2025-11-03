// Dashboard Manager JavaScript

// Utility per mostrare messaggi
function showMessage(text, type = "success") {
  const messageEl = document.getElementById("message");
  if (messageEl) {
    messageEl.textContent = text;
    messageEl.className = `message ${type} show`;

    setTimeout(() => {
      messageEl.classList.remove("show");
    }, 4000);
  }
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    if (confirm("Sei sicuro di voler uscire?")) {
      showMessage("Logout effettuato con successo", "success");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1000);
    }
  });
}

// ===== GESTIONE DISTRIBUTORI (machines.html) =====

// Form aggiunta distributore
const addMachineForm = document.getElementById("addMachineForm");
if (addMachineForm) {
  addMachineForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const machineId = document.getElementById("machineId").value.trim();
    const location = document.getElementById("location").value.trim();

    if (!machineId || !location) {
      showMessage("Compila tutti i campi obbligatori", "error");
      return;
    }

    // In futuro, qui ci sarà la chiamata API
    console.log("Aggiunta distributore:", { machineId, location });

    showMessage(
      `Distributore ${machineId} aggiunto con successo!`,
      "success"
    );

    // Reset form
    addMachineForm.reset();

    // In futuro, qui si aggiornerà la tabella dinamicamente
  });
}

// Toggle attivazione/disattivazione distributore
function toggleMachine(machineId, isActive) {
  const status = isActive ? "attivato" : "disattivato";
  console.log(`Distributore ${machineId} ${status}`);

  // In futuro, qui ci sarà la chiamata API
  showMessage(`Distributore ${machineId} ${status} con successo!`, "success");

  // Aggiorna il badge dello stato visivamente
  updateMachineStatusBadge(machineId, isActive);
}

// Aggiorna il badge dello stato nella tabella
function updateMachineStatusBadge(machineId, isActive) {
  const rows = document.querySelectorAll("#machinesTableBody tr");
  rows.forEach((row) => {
    const idCell = row.querySelector("td:first-child strong");
    if (idCell && idCell.textContent === machineId) {
      const statusBadge = row.querySelector(".status-badge");
      if (statusBadge) {
        if (isActive) {
          statusBadge.textContent = "Attivo";
          statusBadge.className = "status-badge active";
        } else {
          statusBadge.textContent = "Disattivo";
          statusBadge.className = "status-badge inactive";
        }
      }
    }
  });
}

// Modifica distributore
function editMachine(machineId) {
  console.log("Modifica distributore:", machineId);
  // In futuro, qui si aprirà un modal o si naviga a una pagina di modifica
  showMessage(`Modifica distributore ${machineId} (funzione da implementare)`, "success");
}

// Visualizza stato completo distributore
function viewMachineStatus(machineId) {
  console.log("Visualizza stato distributore:", machineId);
  // In futuro, qui si aprirà un modal o si naviga a una pagina di dettaglio
  showMessage(`Visualizzazione stato distributore ${machineId} (funzione da implementare)`, "success");
}

// Elimina distributore
function deleteMachine(machineId) {
  if (confirm(`Sei sicuro di voler eliminare il distributore ${machineId}?`)) {
    console.log("Elimina distributore:", machineId);

    // In futuro, qui ci sarà la chiamata API
    showMessage(`Distributore ${machineId} eliminato con successo!`, "success");

    // Rimuovi riga dalla tabella
    const rows = document.querySelectorAll("#machinesTableBody tr");
    rows.forEach((row) => {
      const idCell = row.querySelector("td:first-child strong");
      if (idCell && idCell.textContent === machineId) {
        row.remove();
      }
    });
  }
}

// ===== GESTIONE ADDETTI MANUTENZIONE (technicians.html) =====

// Form aggiunta addetto
const addTechnicianForm = document.getElementById("addTechnicianForm");
if (addTechnicianForm) {
  addTechnicianForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const techId = document.getElementById("techId").value.trim();
    const techName = document.getElementById("techName").value.trim();
    const techEmail = document.getElementById("techEmail").value.trim();
    const techPhone = document.getElementById("techPhone").value.trim();
    const techPassword = document.getElementById("techPassword").value;

    if (!techId || !techName || !techEmail || !techPassword) {
      showMessage("Compila tutti i campi obbligatori", "error");
      return;
    }

    // Validazione email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(techEmail)) {
      showMessage("Inserisci un'email valida", "error");
      return;
    }

    // In futuro, qui ci sarà la chiamata API
    console.log("Aggiunta addetto:", {
      techId,
      techName,
      techEmail,
      techPhone,
    });

    showMessage(`Addetto ${techName} (${techId}) aggiunto con successo!`, "success");

    // Reset form
    addTechnicianForm.reset();

    // In futuro, qui si aggiornerà la tabella dinamicamente
  });
}

// Modifica addetto
function editTechnician(techId) {
  console.log("Modifica addetto:", techId);
  // In futuro, qui si aprirà un modal o si naviga a una pagina di modifica
  showMessage(`Modifica addetto ${techId} (funzione da implementare)`, "success");
}

// Elimina addetto
function deleteTechnician(techId) {
  if (confirm(`Sei sicuro di voler eliminare l'addetto ${techId}?`)) {
    console.log("Elimina addetto:", techId);

    // In futuro, qui ci sarà la chiamata API
    showMessage(`Addetto ${techId} eliminato con successo!`, "success");

    // Rimuovi riga dalla tabella
    const rows = document.querySelectorAll("#techniciansTableBody tr");
    rows.forEach((row) => {
      const idCell = row.querySelector("td:first-child strong");
      if (idCell && idCell.textContent === techId) {
        row.remove();
      }
    });
  }
}

// ===== DASHBOARD (dashboard.html) =====

// Aggiorna le statistiche (in futuro con dati reali da API)
function updateDashboardStats() {
  // Questo sarà implementato quando ci saranno le chiamate API
  console.log("Aggiornamento statistiche dashboard...");
}

// Carica lo stato di tutte le macchine (in futuro con dati reali da API)
function loadAllMachinesStatus() {
  // Questo sarà implementato quando ci saranno le chiamate API
  console.log("Caricamento stato macchine...");
}

// Inizializzazione
document.addEventListener("DOMContentLoaded", () => {
  console.log("Dashboard Manager caricata");

  // Se siamo sulla dashboard, aggiorniamo i dati
  if (document.querySelector(".machines-list")) {
    updateDashboardStats();
    loadAllMachinesStatus();
  }
});
