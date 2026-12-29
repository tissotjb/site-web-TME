// assets/js/cookies.js
// Gestion du consentement : Google Forms et Google Maps ne sont chargés qu'après accord.

const COOKIE_CLE = "cookieConsent";
const COOKIE_DUREE = 182 * 24 * 60 * 60 * 1000; // choix conservé 6 mois

// Renvoie "accepted", "rejected" ou null (aucun choix ou choix expiré)
function lireConsentement() {
    try {
        const donnees = JSON.parse(localStorage.getItem(COOKIE_CLE));
        if (donnees && Date.now() - donnees.date < COOKIE_DUREE) return donnees.choix;
    } catch (e) { /* stockage indisponible ou ancien format */ }
    return null;
}

function enregistrerConsentement(choix) {
    try {
        localStorage.setItem(COOKIE_CLE, JSON.stringify({ choix: choix, date: Date.now() }));
    } catch (e) { /* stockage indisponible : le choix vaut pour cette page */ }
}

// Remplace l'encadré d'attente par le contenu Google
function chargerContenuGoogle(bloc) {
    if (bloc.querySelector("iframe")) return;
    const iframe = document.createElement("iframe");
    iframe.src = bloc.dataset.src;
    iframe.title = bloc.dataset.titre;
    iframe.allowFullscreen = true;
    bloc.querySelector(".google-attente").hidden = true;
    bloc.classList.add("charge");
    bloc.appendChild(iframe);
}

function retirerContenuGoogle(bloc) {
    const iframe = bloc.querySelector("iframe");
    if (iframe) iframe.remove();
    bloc.classList.remove("charge");
    bloc.querySelector(".google-attente").hidden = false;
}

function appliquerConsentement(choix) {
    document.querySelectorAll(".google-contenu").forEach(
        choix === "accepted" ? chargerContenuGoogle : retirerContenuGoogle
    );
}

// Appelée par includes.js une fois la bannière insérée dans la page
function initialiserBanniereCookies() {
    const banniere = document.getElementById("cookie-banner");
    if (!banniere) return;

    if (!lireConsentement()) banniere.classList.remove("hidden");

    const choisir = choix => {
        enregistrerConsentement(choix);
        banniere.classList.add("hidden");
        appliquerConsentement(choix);
    };
    document.getElementById("acceptCookies").addEventListener("click", () => choisir("accepted"));
    document.getElementById("rejectCookies").addEventListener("click", () => choisir("rejected"));
}

document.addEventListener("DOMContentLoaded", () => {
    if (lireConsentement() === "accepted") appliquerConsentement("accepted");
});

document.addEventListener("click", e => {
    // Bouton "Afficher" d'un encadré : accord pour ce seul contenu
    const afficher = e.target.closest("[data-afficher-google]");
    if (afficher) chargerContenuGoogle(afficher.closest(".google-contenu"));

    // Bouton "Gérer les cookies" du pied de page
    if (e.target.closest("[data-gerer-cookies]")) {
        const banniere = document.getElementById("cookie-banner");
        if (banniere) {
            banniere.classList.remove("hidden");
            document.getElementById("rejectCookies").focus();
        }
    }
});
