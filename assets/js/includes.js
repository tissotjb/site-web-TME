// /assets/js/includes.js

// Charge un fragment HTML (header, footer, etc.)
async function chargerFragment(fichier) {
    const reponse = await fetch(fichier);
    if (!reponse.ok) throw new Error(fichier + " : " + reponse.status);
    return reponse.text();
}

// ===== MENU BURGER ET LIEN ACTIF =====
function initialiserMenu(conteneur) {
    const burger = conteneur.querySelector("#burger");
    const navLinks = conteneur.querySelector("#nav-links");
    if (!burger || !navLinks) return;

    const basculer = ouvert => {
        navLinks.classList.toggle("show", ouvert);
        burger.classList.toggle("active", ouvert);
        burger.setAttribute("aria-expanded", String(ouvert));
        burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
    };
    burger.addEventListener("click", () => basculer(!navLinks.classList.contains("show")));
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && navLinks.classList.contains("show")) {
            basculer(false);
            burger.focus();
        }
    });

    // L'adresse peut se terminer par "services.html" ou par "services"
    const page = (window.location.pathname.split("/").pop() || "index").replace(".html", "");
    navLinks.querySelectorAll("a").forEach(lien => {
        const cible = lien.getAttribute("href").replace("./", "index").replace(".html", "");
        if (cible === page) lien.setAttribute("aria-current", "page");
    });
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-include]").forEach(el => {
        const fichier = el.getAttribute("data-include");
        const afficher = html => {
            el.innerHTML = html;
            initialiserMenu(el);
            const annee = el.querySelector("#annee");
            if (annee) annee.textContent = new Date().getFullYear();
            majDefilement();
        };

        // Fragment déjà vu pendant la visite : affiché tout de suite, sans clignotement
        // entre les pages, puis comparé à la version en ligne
        let memoire = null;
        try { memoire = sessionStorage.getItem(fichier); } catch (e) { /* stockage indisponible */ }
        if (memoire) afficher(memoire);

        chargerFragment(fichier)
            .then(html => {
                if (html === memoire) return;
                afficher(html);
                try { sessionStorage.setItem(fichier, html); } catch (e) { /* stockage indisponible */ }
            })
            .catch(err => console.error("Erreur chargement :", err));
    });

    // Bannière des cookies
    chargerFragment("partials/cookies-banner.html")
        .then(html => {
            document.body.insertAdjacentHTML("beforeend", html);
            initialiserBanniereCookies();
        })
        .catch(err => console.error("Erreur chargement :", err));
});

// ===== ECRAN DE CHARGEMENT =====
// La classe "chargement" est posée dans le <head> à la première page de la visite.
// Le fond est affiché par loader.css, le logo est ajouté ici s'il arrive à temps.
const racine = document.documentElement;

if (racine.classList.contains("chargement")) {
    chargerFragment("partials/loader.html")
        .then(html => {
            if (racine.classList.contains("chargement") && !racine.classList.contains("fin")) {
                document.body.insertAdjacentHTML("afterbegin", html);
            }
        })
        .catch(err => console.error("Erreur chargement :", err));

    document.addEventListener("DOMContentLoaded", () => {
        setTimeout(() => {
            racine.classList.add("fin");
            setTimeout(() => {
                racine.classList.remove("chargement", "fin");
                const loader = document.getElementById("loader");
                if (loader) loader.remove();
            }, 500);
        }, 400);
    });
}

// ===== DEFILEMENT : hauteur du header et barre de progression =====
function majDefilement() {
    const header = document.querySelector("[data-include='partials/header.html'] header");
    if (header) header.classList.toggle("scrolled", window.scrollY > 50);

    const barre = document.getElementById("scroll-progress");
    const hauteur = racine.scrollHeight - racine.clientHeight;
    if (barre) barre.style.height = (hauteur > 0 ? (window.scrollY / hauteur) * 100 : 0) + "%";
}
window.addEventListener("scroll", majDefilement, { passive: true });
