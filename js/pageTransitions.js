// js/pageTransitions.js
document.addEventListener("DOMContentLoaded", () => {
    const pageCover = document.createElement("div");
    pageCover.className = "page-cover";
    document.body.appendChild(pageCover);

    document.querySelectorAll("a").forEach(link => {
        const href = link.getAttribute("href");
        if (href && href.endsWith(".html")) {
            link.addEventListener("click", e => {
                e.preventDefault();
                pageCover.classList.add("page-hide");
                setTimeout(() => {
                    window.location.href = href;
                }, 600);
            });
        }
    });

    setTimeout(() => pageCover.classList.remove("page-hide"), 200);
});
