/* ==========================================================================
   Loader - Page Transitions
   ========================================================================== */

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');

    // Ensure loader stays for at least a brief moment for smooth effect
    setTimeout(() => {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
    }, 1000);
});
