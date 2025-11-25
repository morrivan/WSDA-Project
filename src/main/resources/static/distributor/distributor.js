function loadUserData() {
  fetch("/xml/connected_user.xml")
    .then((response) => response.text())
    .then((str) => new DOMParser().parseFromString(str, "text/xml"))
    .then((dom) => {
      // Gestisce sia il formato con namespace che quello senza
      const nome = dom.getElementsByTagName("name")[0].textContent;
      const cognome = dom.getElementsByTagName("surname")[0].textContent;
      const credito = dom.getElementsByTagName("credito")[0].textContent;
      console.log(nome + " " + cognome + " " + credito);
    });
}

loadUserData()

const intervalId = setInterval(loadUserData, 10000)