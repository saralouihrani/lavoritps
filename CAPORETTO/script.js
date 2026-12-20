// La pagina carica i dati dai file JSON con XMLHttpRequest.
// Ogni funzione si occupa di una parte specifica dell'applicazione.

let datiGenerali = null;
let datiPerdite = null;
let datiCaporetto = null;

// Funzione riutilizzabile: richiede un file JSON e restituisce i dati.
function caricaJSON(percorso, funzioneSuccesso) {
  const richiesta = new XMLHttpRequest();
  richiesta.open("GET", percorso, true);
  richiesta.onreadystatechange = function () {
    if (richiesta.readyState === 4) {
      if (richiesta.status === 200) {
        try {
          const dati = JSON.parse(richiesta.responseText);
          funzioneSuccesso(dati);
        } catch (errore) {
          mostraErrore("Il file " + percorso + " non contiene JSON valido.");
          console.error(errore);
        }
      } else {
        mostraErrore("Non riesco a caricare " + percorso + ". Avvia il sito con Live Server.");
      }
    }
  };
  richiesta.send();
}

function mostraErrore(messaggio) {
  const avviso = document.createElement("p");
  avviso.className = "error-message";
  avviso.textContent = messaggio;
  document.querySelector("main").prepend(avviso);
}

function avviaApplicazione() {
  caricaJSON("dati/dati1GM.json", function (dati) {
    datiGenerali = dati;
    mostraDatiGenerali();
  });
  caricaJSON("dati/morti1GM.json", function (dati) {
    datiPerdite = dati;
    mostraPerdite();
  });
  caricaJSON("dati/cronologia_caporetto.json", function (dati) {
    datiCaporetto = dati;
    mostraCaporetto();
  });
}

// SERVIZIO 1: informazioni generali sulla guerra.
function mostraDatiGenerali() {
  document.getElementById("periodo").textContent =
    datiGenerali.titolo + " · " + datiGenerali.periodo +
    " (dal " + datiGenerali.inizio + " all' " + datiGenerali.fine + ").";

  creaSchede("cause", datiGenerali.cause);
  mostraAlleanze();
  mostraFasi();
  creaSchede("conseguenze", datiGenerali.conseguenze);
}

function creaSchede(idElemento, elenco) {
  const contenitore = document.getElementById(idElemento);
  contenitore.innerHTML = "";
  elenco.forEach(function (testo, indice) {
    const scheda = document.createElement("article");
    scheda.className = "number-card";
    const numero = document.createElement("span");
    numero.className = "num";
    numero.textContent = String(indice + 1).padStart(2, "0");
    const paragrafo = document.createElement("p");
    paragrafo.textContent = testo;
    scheda.append(numero, paragrafo);
    contenitore.appendChild(scheda);
  });
}

function mostraAlleanze() {
  const contenitore = document.getElementById("alleanze");
  contenitore.innerHTML = "";
  datiGenerali.alleanze.forEach(function (alleanza) {
    const scheda = document.createElement("article");
    scheda.className = "alliance-card";
    const titolo = document.createElement("h3");
    titolo.textContent = alleanza.nome;
    const nota = document.createElement("p");
    nota.textContent = alleanza.nota;
    const paesi = document.createElement("div");
    paesi.className = "tag-list";
    alleanza.paesi.forEach(function (paese) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = paese;
      paesi.appendChild(tag);
    });
    scheda.append(titolo, paesi, nota);
    contenitore.appendChild(scheda);
  });
}

function mostraFasi() {
  const contenitore = document.getElementById("fasi");
  contenitore.innerHTML = "";
  datiGenerali.fasi.forEach(function (fase) {
    const scheda = document.createElement("article");
    scheda.className = "timeline-card";
    scheda.innerHTML = "<strong></strong><h3></h3><p></p>";
    scheda.querySelector("strong").textContent = fase.anno;
    scheda.querySelector("h3").textContent = fase.titolo;
    scheda.querySelector("p").textContent = fase.descrizione;
    contenitore.appendChild(scheda);
  });
}

// SERVIZIO 2: cronologia e approfondimento della battaglia di Caporetto.
function mostraCaporetto() {
  document.getElementById("caporetto-intro").textContent =
    datiCaporetto.periodo + " · " + datiCaporetto.luogo + ". " + datiCaporetto.introduzione;

  const menu = document.getElementById("evento-select");
  menu.innerHTML = "";
  datiCaporetto.eventi.forEach(function (evento, indice) {
    const opzione = document.createElement("option");
    opzione.value = indice;
    opzione.textContent = evento.data + " — " + evento.titolo;
    menu.appendChild(opzione);
  });
  menu.addEventListener("change", mostraEventoSelezionato);
  mostraEventoSelezionato();

  creaElenco("cause-caporetto", datiCaporetto.cause_sconfitta);
  creaElenco("conseguenze-caporetto", datiCaporetto.conseguenze);
}

function mostraEventoSelezionato() {
  const indice = Number(document.getElementById("evento-select").value);
  const evento = datiCaporetto.eventi[indice];
  const contenitore = document.getElementById("evento-dettaglio");
  contenitore.innerHTML = "<p class='date'></p><h3></h3><p class='description'></p>";
  contenitore.querySelector(".date").textContent = evento.data;
  contenitore.querySelector("h3").textContent = evento.titolo;
  contenitore.querySelector(".description").textContent = evento.descrizione;
}

function creaElenco(idElemento, elementi) {
  const lista = document.getElementById(idElemento);
  lista.innerHTML = "";
  elementi.forEach(function (testo) {
    const voce = document.createElement("li");
    voce.textContent = testo;
    lista.appendChild(voce);
  });
}

// SERVIZIO 3: dati sulle perdite e sulle attrezzature.
function mostraPerdite() {
  document.getElementById("nota-perdite").textContent = datiPerdite.nota;
  const menu = document.getElementById("paese-select");
  const tabella = document.getElementById("tabella-perdite");
  menu.innerHTML = "";
  tabella.innerHTML = "";

  datiPerdite.paesi.forEach(function (paese, indice) {
    const opzione = document.createElement("option");
    opzione.value = indice;
    opzione.textContent = paese.paese;
    menu.appendChild(opzione);

    const riga = document.createElement("tr");
    [paese.paese, paese.schieramento, formattaNumero(paese.militari_morti)].forEach(function (valore) {
      const cella = document.createElement("td");
      cella.textContent = valore;
      riga.appendChild(cella);
    });
    tabella.appendChild(riga);
  });

  menu.addEventListener("change", mostraPaeseSelezionato);
  mostraPaeseSelezionato();
  mostraPerditeMateriali();
}

function mostraPaeseSelezionato() {
  const indice = Number(document.getElementById("paese-select").value);
  const paese = datiPerdite.paesi[indice];
  const contenitore = document.getElementById("perdita-dettaglio");
  contenitore.innerHTML =
    "<div class='loss-stat'><strong class='morti'></strong><span>militari morti (stima)</span></div>" +
    "<div class='loss-stat'><strong class='feriti'></strong><span>militari feriti (stima)</span></div>" +
    "<div class='loss-stat'><strong class='schieramento'></strong><span>schieramento</span></div>";
  contenitore.querySelector(".morti").textContent = formattaNumero(paese.militari_morti);
  contenitore.querySelector(".feriti").textContent = formattaNumero(paese.militari_feriti);
  contenitore.querySelector(".schieramento").textContent = paese.schieramento;
}

function mostraPerditeMateriali() {
  const contenitore = document.getElementById("perdite-materiali");
  contenitore.innerHTML = "";
  datiPerdite.perdite_materiali.forEach(function (elemento) {
    const scheda = document.createElement("article");
    scheda.className = "material-card";
    const titolo = document.createElement("h3");
    titolo.textContent = elemento.voce;
    const testo = document.createElement("p");
    testo.textContent = elemento.descrizione;
    scheda.append(titolo, testo);
    contenitore.appendChild(scheda);
  });
}

function formattaNumero(numero) {
  return new Intl.NumberFormat("it-IT").format(numero);
}

// Avvio: aspetta che il documento HTML sia stato caricato.
document.addEventListener("DOMContentLoaded", avviaApplicazione);
