// assets/js/portfolio.js
// Affiche les projets de data/portfolio.json et leur fiche détaillée

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("portfolio-modal");
    const modalBody = modal.querySelector(".modal-body");

    // <dialog> gère le focus, la touche Echap et l'affichage au-dessus du header
    function openModal(projet) {
        modalBody.innerHTML = `
            <h2 id="modal-titre">${projet.titre}</h2>
            <img src="${projet.image}" alt="${projet.titre}">
            <p><strong>Description :</strong> ${projet.description}</p>
            <p><strong>Adresse :</strong> ${projet.adresse}</p>
            <p><strong>${projet.surface.replace(/ ?:/, " :</strong>")}</p>
        `;
        modal.showModal();
        modal.scrollTop = 0;
    }

    modal.querySelector(".modal-close").addEventListener("click", () => modal.close());
    modal.addEventListener("click", e => {
        if (e.target === modal) modal.close(); // clic en dehors de la fiche
    });

    fetch("data/portfolio.json")
        .then(response => {
            if (!response.ok) throw new Error("Erreur de chargement du JSON");
            return response.json();
        })
        .then(data => {
            // Apparition fluide
            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 });

            data.forEach(projet => {
                const card = document.createElement("article");
                card.classList.add("portfolio-card");
                card.innerHTML = `
                    <div class="card-image">
                        <img src="${projet.image}" alt="" loading="lazy">
                    </div>
                    <div class="card-content">
                        <h3><button type="button" aria-haspopup="dialog">${projet.titre}</button></h3>
                        <p>${projet.description}</p>
                    </div>
                `;
                card.querySelector("button").addEventListener("click", () => openModal(projet));
                document.getElementById(projet.categorie).appendChild(card);
                observer.observe(card);
            });
        })
        .catch(error => {
            document.querySelectorAll(".portfolio-grid").forEach(grid => {
                grid.innerHTML = `<p class="error">Impossible de charger les projets</p>`;
            });
            console.error(error);
        });
});
