
(() => {
    const script = document.currentScript;
    const part = script.dataset.part; // "header" ou "footer"
    const dossier = part.charAt(0).toUpperCase() + part.slice(1); // "Header" ou "Footer"
    const racine = new URL("../", script.src); // dossier racine du site
    const base = new URL(`Templates/${dossier}/`, racine);

    
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL(`${part}_Style.css`, base);
    document.head.appendChild(css);

    
    fetch(new URL(`${part}.html`, base))
        .then((reponse) => reponse.text())
        .then((html) => {
            const modele = document.createElement("template");
            modele.innerHTML = html;

            // Chemins écrits depuis la racine du site -> chemins complets
            modele.content.querySelectorAll("[src], [href]").forEach((el) => {
                for (const attr of ["src", "href"]) {
                    const valeur = el.getAttribute(attr);
                    if (valeur && !/^([a-z]+:|\/|#)/i.test(valeur)) {
                        el.setAttribute(attr, new URL(valeur, racine).href);
                    }
                }
            });

            script.replaceWith(modele.content);
        })
        .catch(() => {
            console.error(
                `Impossible de charger le ${part}. Ouvre le site avec Live Server (pas en file://).`
            );
        });
})();
