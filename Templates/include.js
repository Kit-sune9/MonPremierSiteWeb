/*
 * Insère un morceau de page partagé (header ou footer) à l'endroit du <script>.
 *
 * Utilisation : une seule ligne dans la page, là où le morceau doit apparaître.
 *   <script src="Templates/include.js" data-part="header"></script>
 *   <script src="Templates/include.js" data-part="footer"></script>
 * (depuis Pages/html/, le src devient "../../Templates/include.js")
 *
 * Le script charge Templates/<Part>/<part>.html et <part>_Style.css.
 * Dans ces templates, écris les chemins (images, liens) depuis la racine du site,
 * par ex. "Images/logo_librairie.png" ou "Pages/html/login.html" :
 * le script les corrige pour que ça marche depuis n'importe quelle page.
 *
 * ⚠ Il faut ouvrir le site avec un serveur (Live Server dans VS Code),
 *   pas en double-cliquant sur le fichier.
 */
(() => {
    const script = document.currentScript;
    const part = script.dataset.part; // "header" ou "footer"
    const dossier = part.charAt(0).toUpperCase() + part.slice(1); // "Header" ou "Footer"
    const racine = new URL("../", script.src); // dossier racine du site
    const base = new URL(`Templates/${dossier}/`, racine);

    // 1. Le CSS du morceau
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL(`${part}_Style.css`, base);
    document.head.appendChild(css);

    // 2. Le HTML du morceau, à la place du <script>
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
