/* ===== main.js ===== */

// Redirection vers la page 404 UNIQUEMENT EN FONCTIONNEMENT LOCAL
// (en ligne, GitHub Pages affiche déjà 404.html pour une adresse inconnue)
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    const pages = [
        "404", "about", "conditions-vente", "confidentialite", "contact", "index",
        "mentions-legales", "plan-du-site", "portfolio", "presentation", "services"
    ];
    const page = (window.location.pathname.split("/").pop() || "index").replace(".html", "");
    if (!pages.includes(page)) window.location.href = "/404.html";
}

// === Injection du bouton "Retour en haut"
fetch("partials/scrollTop.html")
    .then(response => response.text())
    .then(html => {
        document.body.insertAdjacentHTML("beforeend", html);
        const scrollTopBtn = document.getElementById("scrollTopBtn");

        // Apparition / disparition du bouton selon le scroll
        window.addEventListener("scroll", () => {
            scrollTopBtn.classList.toggle("show", window.scrollY > 400);
        }, { passive: true });

        // Remonte la page (en douceur, sauf si l'utilisateur a réduit les animations)
        scrollTopBtn.addEventListener("click", () => window.scrollTo({ top: 0 }));
    })
    .catch(err => console.error("Erreur lors du chargement du bouton de retour en haut de page", err));

// ===== ANIMATIONS AU DEFILEMENT (styles dans assets/css/partials/animations.css) =====

// Ajoute la classe "visible" quand un élément arrive à l'écran, une seule fois
const observateurApparition = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observateurApparition.unobserve(entry.target);
        // Depuis la carte seulement : la section parente est aussi observée, le compteur partirait deux fois
        if (entry.target.matches(".chiffre-item")) animerCompteur(entry.target.querySelector(".chiffre"));
    });
}, { threshold: 0.05 }); // déclenchement dès 5% de visibilité (sections longues sur mobile)

// Cartes qui arrivent l'une après l'autre : 100 ms d'écart au sein d'une même ligne
function animerCascade(cartes) {
    let ligne = null;
    let rang = 0;
    const delais = [...cartes].map(carte => {
        rang = carte.offsetTop === ligne ? rang + 1 : 0;
        ligne = carte.offsetTop;
        return rang * 0.1;
    });
    cartes.forEach((carte, i) => {
        carte.style.setProperty("--delai", delais[i] + "s");
        carte.classList.add("cascade");
        observateurApparition.observe(carte);
    });
}

// Compteur de zéro jusqu'à la valeur écrite dans le HTML.
// Pour changer un chiffre, modifier simplement le HTML. Une date (01/09/25) n'est pas animée.
function animerCompteur(element) {
    const texteFinal = element.textContent;
    if (!/^[\d\s]+$/.test(texteFinal)) return;

    const valeur = Number(texteFinal.replace(/\s/g, ""));
    const duree = 1500;
    let debut = null;

    function etape(temps) {
        debut ??= temps;
        const avancement = Math.min((temps - debut) / duree, 1);
        if (avancement === 1) {
            element.textContent = texteFinal;
            return;
        }
        const progression = 1 - Math.pow(1 - avancement, 3); // ralentit à la fin
        element.textContent = Math.round(valeur * progression).toLocaleString("fr-FR");
        requestAnimationFrame(etape);
    }
    requestAnimationFrame(etape);
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".scroll-reveal, .scroll-left").forEach(el => observateurApparition.observe(el));

    document.querySelectorAll(".services-grid, .portfolio .portfolio-grid, .chiffres-container, .liens-container")
        .forEach(groupe => animerCascade(groupe.querySelectorAll(":scope > *")));

    // Trait sous les titres
    document.querySelectorAll("main h2, .portfolio-header").forEach(titre => {
        titre.classList.add("trait");
        observateurApparition.observe(titre);
    });
});
