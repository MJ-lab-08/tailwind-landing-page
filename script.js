const themeToggle = document.getElementById("themeToggle");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");

const mobileMenu = document.getElementById("mobileMenu");
const mobileMenuLinks = document.querySelectorAll("#mobileMenuPanel a");

const updateThemeIcon = () => {
    const isLight = document.body.classList.contains("light-mode");

    if (isLight) {
        sunIcon.classList.remove("scale-100", "opacity-100", "rotate-0");
        sunIcon.classList.add("scale-0", "opacity-0", "rotate-90");

        moonIcon.classList.remove("scale-0", "opacity-0", "-rotate-90");
        moonIcon.classList.add("scale-100", "opacity-100", "rotate-0");
    } else {
        moonIcon.classList.remove("scale-100", "opacity-100", "rotate-0");
        moonIcon.classList.add("scale-0", "opacity-0", "-rotate-90");

        sunIcon.classList.remove("scale-0", "opacity-0", "rotate-90");
        sunIcon.classList.add("scale-100", "opacity-100", "rotate-0");
    }
};




mobileMenuLinks.forEach((link) => {
    link.addEventListener("click", () => {
        mobileMenu.removeAttribute("open");
    });
});


themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    updateThemeIcon();

    if (document.body.classList.contains("light-mode")) {

        localStorage.setItem("theme", "light");

    } else {

        localStorage.setItem("theme", "dark");

    }

});



const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {
    document.body.classList.add("light-mode");
}

updateThemeIcon();



