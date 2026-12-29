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

// Animation fluide au scroll
document.addEventListener("DOMContentLoaded", () => {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target); // Stoppe l'observation une fois visible
            }
        });
    }, { threshold: 0.05 }); // déclenchement dès 5% de visibilité (sections longues sur mobile)

    document.querySelectorAll(".scroll-reveal, .scroll-left").forEach(el => observer.observe(el));
});
