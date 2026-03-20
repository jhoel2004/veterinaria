/**
 * FAM J VET - Shared UI Logic
 * Used in all pages: index, servicios, productos
 */
document.addEventListener('DOMContentLoaded', () => {
    // Sticky Header
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');

    mobileToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Close menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });

    // Fade in observer
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

    // Section background switcher
    const sections = document.querySelectorAll('section[id]');
    const sectionClasses = ['section-inicio', 'section-servicios', 'section-productos', 'section-nosotros', 'section-contacto'];

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                sectionClasses.forEach(c => document.body.classList.remove(c));
                document.body.classList.add(`section-${id}`);
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(section => sectionObserver.observe(section));
});
