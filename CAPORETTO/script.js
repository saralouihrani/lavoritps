// Stato globale dell'applicazione
var stato = {
  movimenti: [],
  indiceEvento: 0,
  eserciti: null,
  paesi: [],
  indiceMappa: 0,
  timerMappa: null
};

var cartine = [
  {
    src: "immagini/mappa_caporetto.svg",
    didascalia: "Cartina 1/2 · Sfondamento sull'Isonzo e ritirata sul Piave"
  },
  {
    src: "immagini/fronte_italiano.svg",
    didascalia: "Cartina 2/2 · Quadro generale del fronte italiano"
  }
];

// Microservizio generico con XMLHttpRequest
function caricaMicroservizio(percorso, callback) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", percorso, true);

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) {
        try {
          var dati = JSON.parse(xhr.responseText);
          callback(dati);
        } catch (err) {
          mostraToast("Errore JSON in " + percorso);
        }
      } else {
        mostraToast("Impossibile caricare " + percorso);
      }
    }
  };

  xhr.send();
}

function mostraToast(messaggio) {
  var toast = document.getElementById("toast");
  toast.textContent = messaggio;
  toast.classList.add("show");
  setTimeout(function () {
    toast.classList.remove("show");
  }, 2600);
}

function formattaNumero(valore) {
  if (typeof valore !== "number") return valore;
  return valore.toLocaleString("it-IT");
}

// Fallback automatico per immagini mancanti
function attivaFallbackImmagini() {
  var imgs = document.querySelectorAll("img");
  for (var i = 0; i < imgs.length; i++) {
    imgs[i].addEventListener("error", function () {
      var fallback = this.getAttribute("data-fallback");
      if (fallback && this.getAttribute("src") !== fallback) {
        this.setAttribute("src", fallback);
      }
    });
  }
}

// 1. Dati generali (dati1GM.json)
function renderDatiGenerali(dati) {
  var ev = dati.evento || {};
  var alleanze = dati.alleanze || {};
  var battaglie = dati.battaglie_principali || [];
  var personaggi = dati.personaggi_storici || [];
  var caratteristiche = dati.caratteristiche || [];
  var cons = dati.conseguenze || {};

  var htmlIntesa = "";
  (alleanze.triplice_intesa || []).forEach(function (nome) {
    htmlIntesa += "<li>" + nome + "</li>";
  });
  document.getElementById("lista-intesa").innerHTML = htmlIntesa;

  var htmlCentrali = "";
  (alleanze.potenze_centrali || []).forEach(function (nome) {
    htmlCentrali += "<li>" + nome + "</li>";
  });
  document.getElementById("lista-centrali").innerHTML = htmlCentrali;

  var htmlPers = "";
  personaggi.forEach(function (p) {
    htmlPers += "<span class='chip'>" + p.nome + " · " + p.ruolo + "</span>";
  });
  document.getElementById("lista-personaggi").innerHTML = htmlPers;

  var htmlBat = "";
  battaglie.forEach(function (b) {
    htmlBat += "<div class='milestone'><strong>" + b.anno + " · " + b.nome + "</strong><span>" + b.luogo + " — " + b.risultato + "</span></div>";
  });
  document.getElementById("lista-battaglie").innerHTML = htmlBat;

  var htmlCar = "";
  caratteristiche.forEach(function (c) {
    htmlCar += "<span class='chip'>" + c + "</span>";
  });
  document.getElementById("lista-caratteristiche").innerHTML = htmlCar;

  // Sezione conseguenze
  var listaCons = cons.imperi_crollati || [];
  var gridCons = document.getElementById("conseguenze-grid");
  var cards = [
    {
      num: "01",
      titolo: "Crollo dei grandi imperi",
      testo: listaCons.join(", ") + "."
    },
    {
      num: "02",
      titolo: "Nuovi assetti in Europa",
      testo: "Nascita di " + (cons.nuovi_stati || []).join(", ") + "."
    },
    {
      num: "03",
      titolo: cons.trattato_di_versailles || "Trattato di Versailles",
      testo: cons.conseguenza_storica || "Vittime stimate: " + (cons.vittime || "n.d.")
    }
  ];
  gridCons.innerHTML = cards.map(function (c) {
    return "<article><span class='big-index'>" + c.num + "</span><h3>" + c.titolo + "</h3><p>" + c.testo + "</p></article>";
  }).join("");

  // Aggiorna prima card se non ancora popolata da morti1GM.json
  var statsGrid = document.getElementById("stats-grid");
  if (statsGrid.dataset.ready !== "true") {
    statsGrid.innerHTML =
      "<div class='stat-card'><span>DURATA</span><strong>" + (ev.durata || "1914-1918") + "</strong></div>" +
      "<div class='stat-card'><span>INIZIO</span><strong>" + (ev.inizio || "-") + "</strong></div>" +
      "<div class='stat-card'><span>FINE</span><strong>" + (ev.fine || "-") + "</strong></div>" +
      "<div class='stat-card'><span>TEATRO</span><strong>Globale</strong></div>";
  }
}

// 2. Cronologia Caporetto (cronologia_caporetto.json)
function renderCronologiaCaporetto(dati) {
  var cap = dati.battaglia_caporetto || {};
  stato.movimenti = cap.cronologia_movimenti || [];
  stato.eserciti = cap.eserciti || null;

  if (cap.nome_alternativo) {
    document.getElementById("caporetto-sottotitolo").textContent =
      cap.nome_alternativo + " (" + cap.periodo.inizio + " – " + cap.periodo.fine_della_ritirata + ")";
  }

  document.getElementById("conteggio-tappe").textContent = stato.movimenti.length + " tappe";

  var combo = document.getElementById("combo-giornate");
  var track = document.getElementById("timeline-track");
  combo.innerHTML = "";
  track.innerHTML = "";

  stato.movimenti.forEach(function (item, idx) {
    var opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = item.data + " — " + item.luogo;
    combo.appendChild(opt);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "timeline-item";
    btn.innerHTML = "<strong>" + item.data + "</strong><span>" + item.luogo + "</span>";
    btn.addEventListener("click", function () {
      selezionaEvento(idx);
    });
    track.appendChild(btn);
  });

  // Geografia
  var geo = cap.geografia || {};
  document.getElementById("geo-box").innerHTML =
    "<strong>Fiumi:</strong> " + (geo.fiumi || []).join(", ") + "<br>" +
    "<strong>Valli:</strong> " + (geo.valli || []).join(", ") + "<br>" +
    "<strong>Montagne:</strong> " + (geo.montagne || []).join(", ");

  // Bilancio Caporetto
  var pIt = cap.perdite_italiane || {};
  document.getElementById("cap-nota").textContent = pIt.nota || "";
  document.getElementById("cap-stats").innerHTML =
    "<div class='loss-stat'><strong>" + formattaNumero(pIt.morti) + "</strong><span>Morti</span></div>" +
    "<div class='loss-stat'><strong>" + formattaNumero(pIt.feriti) + "</strong><span>Feriti</span></div>" +
    "<div class='loss-stat'><strong>" + formattaNumero(pIt.prigionieri) + "</strong><span>Prigionieri</span></div>" +
    "<div class='loss-stat'><strong>" + (pIt.dispersi_e_sbandati || "-") + "</strong><span>Dispersi / sbandati</span></div>";

  var pMat = cap.perdite_materiali || {};
  document.getElementById("cap-materiali").innerHTML =
    "<div class='material-row'><span>Pezzi di artiglieria</span><strong>" + formattaNumero(pMat.pezzi_artiglieria) + "</strong></div>" +
    "<div class='material-row'><span>Fucili</span><strong>" + formattaNumero(pMat.fucili) + "</strong></div>" +
    "<div class='material-row'><span>Mitragliatrici</span><strong>" + formattaNumero(pMat.mitragliatrici) + "</strong></div>" +
    "<div class='material-row'><span>Altri materiali</span><strong>" + (pMat.altri_materiali || []).length + " voci</strong></div>";
  document.getElementById("cap-materiali-nota").textContent = pMat.nota || "";

  selezionaEvento(0);
}

function selezionaEvento(idx) {
  if (!stato.movimenti.length) return;
  stato.indiceEvento = idx;
  var ev = stato.movimenti[idx];

  document.getElementById("ev-data").textContent = ev.data;
  document.getElementById("ev-luogo").textContent = (ev.luogo || "").toUpperCase();
  document.getElementById("ev-movimento").textContent = ev.movimento;
  document.getElementById("ev-azione").textContent = ev.azione;
  document.getElementById("ev-risultato").textContent = ev.risultato;

  if (stato.eserciti) {
    var it = stato.eserciti.italia || {};
    var at = stato.eserciti.austro_tedeschi || {};
    document.getElementById("ev-comandi").textContent =
      "Italia: " + (it.comandante_supremo || "-") + " | Austro-tedeschi: " + (at.comandante_14_armata || "-");
  }

  document.getElementById("combo-giornate").value = idx;
  document.getElementById("btn-prev").disabled = idx === 0;
  document.getElementById("btn-next").disabled = idx === stato.movimenti.length - 1;

  var items = document.querySelectorAll(".timeline-item");
  for (var i = 0; i < items.length; i++) {
    items[i].classList.toggle("active", i === idx);
  }
}

// 3. Perdite globali (morti1GM.json)
function renderMorti1GM(dati) {
  var pgm = dati.prima_guerra_mondiale || {};
  var stats = pgm.statistiche_generali || {};
  stato.paesi = pgm.paesi || [];

  var statsGrid = document.getElementById("stats-grid");
  statsGrid.dataset.ready = "true";
  statsGrid.innerHTML =
    "<div class='stat-card'><span>MOBILITATI</span><strong>" + formattaNumero(stats.soldati_mobilitati) + "</strong></div>" +
    "<div class='stat-card'><span>SOLDATI MORTI</span><strong>" + formattaNumero(stats.soldati_morti) + "</strong></div>" +
    "<div class='stat-card'><span>FERITI</span><strong>" + formattaNumero(stats.soldati_feriti) + "</strong></div>" +
    "<div class='stat-card'><span>TOTALE MORTI STIMATO</span><strong>" + formattaNumero(stats.totale_morti_stimato) + "</strong></div>";

  var selectPaese = document.getElementById("filtro-paese");
  selectPaese.innerHTML = "<option value='TUTTI'>Tutte le nazioni</option>";
  stato.paesi.forEach(function (p) {
    var opt = document.createElement("option");
    opt.value = p.nome;
    opt.textContent = p.nome;
    selectPaese.appendChild(opt);
  });

  aggiornaTabellaPaesi();
}

function aggiornaTabellaPaesi() {
  var alleanza = document.getElementById("filtro-alleanza").value;
  var paese = document.getElementById("filtro-paese").value;

  var filtrati = stato.paesi.filter(function (p) {
    var okAll = alleanza === "TUTTE" || p.alleanza === alleanza;
    var okPaese = paese === "TUTTI" || p.nome === paese;
    return okAll && okPaese;
  });

  var tbody = document.getElementById("tabella-paesi");
  tbody.innerHTML = filtrati.map(function (p) {
    return "<tr data-nome='" + p.nome + "'>" +
      "<td>" + p.nome + "</td>" +
      "<td>" + p.alleanza + "</td>" +
      "<td>" + formattaNumero(p.soldati_mobilitati) + "</td>" +
      "<td>" + formattaNumero(p.morti) + "</td>" +
      "<td>" + formattaNumero(p.feriti) + "</td>" +
      "<td>" + formattaNumero(p.prigionieri_dispersi) + "</td>" +
      "</tr>";
  }).join("");

  document.getElementById("riepilogo-tabella").textContent = filtrati.length + " nazioni mostrate";

  var righe = tbody.querySelectorAll("tr");
  for (var i = 0; i < righe.length; i++) {
    righe[i].addEventListener("click", function () {
      righe.forEach(function (r) { r.classList.remove("selected"); });
      this.classList.add("selected");
      var nome = this.getAttribute("data-nome");
      var trovato = stato.paesi.find(function (x) { return x.nome === nome; });
      if (trovato) mostraDettaglioPaese(trovato);
    });
  }

  if (filtrati.length === 1) {
    mostraDettaglioPaese(filtrati[0]);
  }
}

function mostraDettaglioPaese(p) {
  document.getElementById("paese-titolo").textContent = p.nome;
  document.getElementById("paese-sottotitolo").textContent = "Schieramento: " + p.alleanza;
  document.getElementById("paese-barre").innerHTML =
    "<span>Mobilitati<b>" + formattaNumero(p.soldati_mobilitati) + "</b></span>" +
    "<span>Morti<b>" + formattaNumero(p.morti) + "</b></span>" +
    "<span>Feriti<b>" + formattaNumero(p.feriti) + "</b></span>" +
    "<span>Prigionieri/Dispersi<b>" + formattaNumero(p.prigionieri_dispersi) + "</b></span>";
}

// Animazione cartine
function aggiornaCartina() {
  var img = document.getElementById("mappa-principale");
  var did = document.getElementById("mappa-didascalia");
  var corrente = cartine[stato.indiceMappa];
  img.style.opacity = 0.25;
  setTimeout(function () {
    img.src = corrente.src;
    did.textContent = corrente.didascalia;
    img.style.opacity = 1;
  }, 180);
}

function collegaEventiUI() {
  document.getElementById("combo-giornate").addEventListener("change", function () {
    selezionaEvento(parseInt(this.value, 10));
  });
  document.getElementById("btn-prev").addEventListener("click", function () {
    selezionaEvento(stato.indiceEvento - 1);
  });
  document.getElementById("btn-next").addEventListener("click", function () {
    selezionaEvento(stato.indiceEvento + 1);
  });

  document.getElementById("filtro-alleanza").addEventListener("change", aggiornaTabellaPaesi);
  document.getElementById("filtro-paese").addEventListener("change", aggiornaTabellaPaesi);

  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      this.classList.add("active");
      var target = this.getAttribute("data-tab");
      document.getElementById("tab-nazioni").classList.toggle("hidden", target !== "nazioni");
      document.getElementById("tab-caporetto").classList.toggle("hidden", target !== "caporetto");
    });
  });

  document.getElementById("btn-map-prev").addEventListener("click", function () {
    stato.indiceMappa = (stato.indiceMappa - 1 + cartine.length) % cartine.length;
    aggiornaCartina();
  });
  document.getElementById("btn-map-next").addEventListener("click", function () {
    stato.indiceMappa = (stato.indiceMappa + 1) % cartine.length;
    aggiornaCartina();
  });
  document.getElementById("btn-map-play").addEventListener("click", function () {
    if (stato.timerMappa) {
      clearInterval(stato.timerMappa);
      stato.timerMappa = null;
      this.textContent = "▶ Animazione";
    } else {
      var self = this;
      self.textContent = "⏸ Pausa";
      stato.timerMappa = setInterval(function () {
        stato.indiceMappa = (stato.indiceMappa + 1) % cartine.length;
        aggiornaCartina();
      }, 2800);
    }
  });
}

window.addEventListener("DOMContentLoaded", function () {
  attivaFallbackImmagini();
  collegaEventiUI();

  caricaMicroservizio("dati/dati1GM.json", renderDatiGenerali);
  caricaMicroservizio("dati/cronologia_caporetto.json", renderCronologiaCaporetto);
  caricaMicroservizio("dati/morti1GM.json", renderMorti1GM);
});
