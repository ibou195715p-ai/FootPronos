// =====================================
// FOOTPRONOS - SCRIPT.JS
// PARTIE 1
// =====================================

// ----------------------
// CONFIGURATION
// ----------------------

const API_URL = "https://api.football-data.org/v4";

// ----------------------
// BOUTONS DE LA PAGE D'ACCUEIL
// ----------------------

const btnCreerCompte = document.getElementById("creerCompte");

if (btnCreerCompte) {
    btnCreerCompte.addEventListener("click", () => {
        window.location.href = "creer-compte.html";
    });
}

const btnConnexion = document.getElementById("connexion");

if (btnConnexion) {
    btnConnexion.addEventListener("click", () => {
        window.location.href = "connexion.html";
    });
}

// ----------------------
// INITIALISATION
// ----------------------

if (localStorage.getItem("points") === null) {
    localStorage.setItem("points", "0");
}

if (localStorage.getItem("historique") === null) {
    localStorage.setItem("historique", JSON.stringify([]));
}

if (localStorage.getItem("gardien") === null) {
    localStorage.setItem("gardien", "Aucun joueur");
}

if (localStorage.getItem("defenseurs") === null) {
    localStorage.setItem("defenseurs", "Aucun joueur");
}

if (localStorage.getItem("milieux") === null) {
    localStorage.setItem("milieux", "Aucun joueur");
}

if (localStorage.getItem("attaquants") === null) {
    localStorage.setItem("attaquants", "Aucun joueur");
}

// ----------------------
// API FOOTBALL-DATA
// ----------------------

async function chargerMatchsAPI() {

    try {

        const reponse = await fetch(API_URL + "/matches", {

            headers: {
                "X-Auth-Token": API_TOKEN
            }

        });

        if (!reponse.ok) {
            throw new Error("Erreur API : " + reponse.status);
        }

        const donnees = await reponse.json();

        return donnees.matches;

    } catch (erreur) {

        console.error(erreur);

        return [];

    }

}
// =====================================
// PARTIE 2
// COMPTE - CONNEXION - PROFIL
// =====================================

// ----------------------
// CRÉATION DE COMPTE
// ----------------------

function creerCompte() {

    const pseudo = document.getElementById("pseudo");
    const email = document.getElementById("email");
    const mdp = document.getElementById("mdp");
    const mdp2 = document.getElementById("mdp2");

    if (!pseudo || !email || !mdp || !mdp2) return;

    if (
        pseudo.value.trim() === "" ||
        email.value.trim() === "" ||
        mdp.value.trim() === "" ||
        mdp2.value.trim() === ""
    ) {
        alert("Remplis tous les champs.");
        return;
    }

    if (mdp.value !== mdp2.value) {
        alert("Les mots de passe sont différents.");
        return;
    }

    localStorage.setItem("pseudo", pseudo.value.trim());
    localStorage.setItem("email", email.value.trim());
    localStorage.setItem("motDePasse", mdp.value);

    alert("Compte créé avec succès !");

    window.location.href = "connexion.html";

}

// ----------------------
// CONNEXION
// ----------------------

function connexion() {

    const pseudo = document.getElementById("pseudoConnexion");
    const mdp = document.getElementById("mdpConnexion");

    if (!pseudo || !mdp) return;

    const pseudoSauvegarde = localStorage.getItem("pseudo");
    const mdpSauvegarde = localStorage.getItem("motDePasse");

    if (
        pseudo.value === pseudoSauvegarde &&
        mdp.value === mdpSauvegarde
    ) {

        alert("Connexion réussie !");

        window.location.href = "accueil.html";

    } else {

        alert("Nom d'utilisateur ou mot de passe incorrect.");

    }

}

// ----------------------
// PROFIL
// ----------------------

const pseudoProfil = document.getElementById("pseudoProfil");

if (pseudoProfil) {

    pseudoProfil.textContent =
        localStorage.getItem("pseudo") || "Aucun";

}

const emailProfil = document.getElementById("emailProfil");

if (emailProfil) {

    emailProfil.textContent =
        localStorage.getItem("email") || "Aucune";

}

const pointsProfil = document.getElementById("pointsProfil");

if (pointsProfil) {

    pointsProfil.textContent =
        (localStorage.getItem("points") || "0") + " point(s)";

}

// ----------------------
// DÉCONNEXION
// ----------------------

function deconnexion() {

    window.location.href = "index.html";

}
// =====================================
// PARTIE 3
// COMPÉTITIONS - MATCHS - PRONOSTICS
// =====================================

// ----------------------
// CHOIX DE LA COMPÉTITION
// ----------------------

function choisirCompetition(competition){

    localStorage.setItem("competitionChoisie", competition);

    window.location.href = "matchs.html";

}

// ----------------------
// AFFICHAGE DES MATCHS
// ----------------------

const zoneMatchs = document.getElementById("zoneMatchs");

if(zoneMatchs){

    afficherMatchs();

}

async function afficherMatchs(){

    const competition =
    localStorage.getItem("competitionChoisie");

    document.getElementById("titreCompetition").textContent =
    competition;

    const matchs = await chargerMatchsAPI();

    zoneMatchs.innerHTML = "";

    matchs
    .filter(match => match.competition.name === competition)
    .forEach(match => {

        zoneMatchs.innerHTML += `

        <div class="match">

            <h2>${match.homeTeam.name}</h2>

            <h3>VS</h3>

            <h2>${match.awayTeam.name}</h2>

            <p>📅 ${new Date(match.utcDate).toLocaleString("fr-FR")}</p>

            <input
            id="score1-${match.id}"
            type="number"
            min="0"
            placeholder="0">

            -

            <input
            id="score2-${match.id}"
            type="number"
            min="0"
            placeholder="0">

            <br><br>

            <button onclick="enregistrerProno(${match.id})">

                Valider mon prono

            </button>

            <br><br>

            <button onclick="voirDetails(${match.id})">

                Voir les détails

            </button>

            <p id="message-${match.id}"></p>

        </div>

        `;

    });

}

// ----------------------
// ENREGISTRER UN PRONOSTIC
// ----------------------

function enregistrerProno(id){

    const score1 =
    document.getElementById(`score1-${id}`).value;

    const score2 =
    document.getElementById(`score2-${id}`).value;

    if(score1 === "" || score2 === ""){

        alert("Entre les deux scores.");

        return;

    }

    const prono = {

        id:id,
        score1:score1,
        score2:score2

    };

    localStorage.setItem(
        "match_"+id,
        JSON.stringify(prono)
    );

    let historique =
    JSON.parse(localStorage.getItem("historique"));

    historique.push(prono);

    localStorage.setItem(
        "historique",
        JSON.stringify(historique)
    );

    let points =
    Number(localStorage.getItem("points"));

    points++;

    localStorage.setItem("points", points);

    document.getElementById(`message-${id}`).textContent =
    "✅ Pronostic enregistré ! (+1 point)";

}

// ----------------------
// DETAILS
// ----------------------

function voirDetails(id){

    localStorage.setItem("matchSelectionne", id);

    window.location.href =
    "details-match.html";

}
// =====================================
// PARTIE 4
// HISTORIQUE - CLASSEMENT - EFFECTIF
// =====================================

// ----------------------
// HISTORIQUE
// ----------------------

const historiqueZone = document.getElementById("historique");

if (historiqueZone) {

    afficherHistorique();

}

function afficherHistorique() {

    const historique =
    JSON.parse(localStorage.getItem("historique")) || [];

    historiqueZone.innerHTML = "";

    if (historique.length === 0) {

        historiqueZone.innerHTML = `
        <div class="match">
            <h2>Aucun pronostic</h2>
            <p>Tu n'as encore enregistré aucun pronostic.</p>
        </div>
        `;

        return;
    }

    historique.forEach(prono => {

        historiqueZone.innerHTML += `

        <div class="match">

            <h2>Match n°${prono.id}</h2>

            <p>
                Pronostic :
                ${prono.score1} - ${prono.score2}
            </p>

        </div>

        `;

    });

}

// ----------------------
// VIDER L'HISTORIQUE
// ----------------------

function viderHistorique() {

    if (confirm("Supprimer tous tes pronostics ?")) {

        localStorage.setItem(
            "historique",
            JSON.stringify([])
        );

        afficherHistorique();

    }

}

// ----------------------
// CLASSEMENT
// ----------------------

const mesPoints =
document.getElementById("mesPoints");

if (mesPoints) {

    mesPoints.textContent =
    (localStorage.getItem("points") || 0)
    + " point(s)";

}

// ----------------------
// EFFECTIF
// ----------------------

const gardien =
document.getElementById("gardien");

if (gardien) {

    gardien.textContent =
    localStorage.getItem("gardien");

}

const defenseurs =
document.getElementById("defenseurs");

if (defenseurs) {

    defenseurs.textContent =
    localStorage.getItem("defenseurs");

}

const milieux =
document.getElementById("milieux");

if (milieux) {

    milieux.textContent =
    localStorage.getItem("milieux");

}

const attaquants =
document.getElementById("attaquants");

if (attaquants) {

    attaquants.textContent =
    localStorage.getItem("attaquants");

}
// =====================================
// PARTIE 5
// PROFIL - MODE SOMBRE - DÉTAILS DU MATCH
// =====================================

// ----------------------
// MODE SOMBRE / CLAIR
// ----------------------

function modeSombre() {

    document.body.style.background = "#121212";
    document.body.style.color = "white";

    localStorage.setItem("theme", "sombre");

}

function modeClair() {

    document.body.style.background = "white";
    document.body.style.color = "black";

    localStorage.setItem("theme", "clair");

}

const theme = localStorage.getItem("theme");

if (theme === "sombre") {

    modeSombre();

} else if (theme === "clair") {

    modeClair();

}

// ----------------------
// DÉTAILS DU MATCH
// ----------------------

const detailsMatch = document.getElementById("detailsMatch");

if (detailsMatch) {

    chargerDetailsMatch();

}

async function chargerDetailsMatch() {

    const id = localStorage.getItem("matchSelectionne");

    if (!id) return;

    try {

        const reponse = await fetch(
            API_URL + "/matches/" + id,
            {
                headers: {
                    "X-Auth-Token": API_TOKEN
                }
            }
        );

        if (!reponse.ok) {

            throw new Error("Erreur API");

        }

        const match = await reponse.json();

        detailsMatch.innerHTML = `

        <div class="match">

            <h2>${match.homeTeam.name}</h2>

            <h3>VS</h3>

            <h2>${match.awayTeam.name}</h2>

            <p>🏆 ${match.competition.name}</p>

            <p>📅 ${new Date(match.utcDate).toLocaleString("fr-FR")}</p>

            <p>📊 Statut : ${match.status}</p>

            <p>🏟️ ${match.venue || "Stade inconnu"}</p>

        </div>

        `;

    } catch (erreur) {

        detailsMatch.innerHTML = `

        <div class="match">

            <h2>Erreur</h2>

            <p>Impossible de charger les détails du match.</p>

        </div>

        `;

        console.error(erreur);

    }

}

// ----------------------
// MESSAGE DE DÉMARRAGE
// ----------------------

console.log("==================================");
console.log("FootPronos chargé avec succès !");
console.log("Version : 2.0");
console.log("==================================");