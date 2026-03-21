/**
 * FAM J VET - Main JS App
 * handles UI interactions and Contentful API integration.
 */

// API CONFIG
const SPACE_ID = 'vhmdy348qet8';
const ACCESS_TOKEN = 'oWGV8zysRlSdov2-GAVkCXH_whhNxWjk7RXWdI9_EwM';

let client;
let productsData = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initUI();
    initContentful();
    setupIntersectionObserver();
});

// ** UI INTERACTION **
function initUI() {
    // Sticky Header
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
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
            // Set active state
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Modal Close Events
    const modal = document.getElementById('product-modal');
    const closeModalBtn = document.getElementById('close-modal');

    closeModalBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Intersection Observer for Fade In animations + section background switching
function setupIntersectionObserver() {
    const elements = document.querySelectorAll('.fade-in');

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => fadeObserver.observe(el));

    // --- Section Background Switcher ---
    const sections = document.querySelectorAll('section[id]');
    const sectionClasses = ['section-inicio', 'section-servicios', 'section-productos', 'section-nosotros', 'section-contacto'];

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                // Remove all section classes
                sectionClasses.forEach(c => document.body.classList.remove(c));
                // Add the new one
                document.body.classList.add(`section-${id}`);
            }
        });
    }, { threshold: 0.4 }); // triggers when 40% of the section is visible

    sections.forEach(section => sectionObserver.observe(section));
}

// ** CONTENTFUL INTEGRATION **
function initContentful() {
    // Render skeletons first
    renderSkeletons();

    // Initialize Client
    if (typeof contentful !== 'undefined') {
        client = contentful.createClient({
            space: SPACE_ID,
            accessToken: ACCESS_TOKEN
        });

        fetchProducts();
    } else {
        console.error('Contentful library not loaded.');
        document.getElementById('products-container').innerHTML = '<p>Error cargando productos.</p>';
    }
}

async function fetchProducts() {
    try {
        const entries = await client.getEntries({
            content_type: 'producto', // Usually content type. Adjust if necessary. If it fails, fallback to general entries.
            // Or if the content type isn't 'producto', we will fetch all and filter or just map.
        });

        productsData = entries.items.map(item => {
            // Safely extract data
            const fields = item.fields;
            console.log('[DEBUG] fields:', JSON.stringify(Object.keys(fields)));

            // Support both 'descripcion1' and 'descripción1' (with accent)
            // Some entries might have it missing entirely
            const getDesc = (n) => {
                const val = fields[`descripcion${n}`] || fields[`descripción${n}`];
                return val ? String(val).trim() : '';
            };

            const descriptions = [
                { title: 'Descripción 1', text: getDesc(1) },
                { title: 'Descripción 2', text: getDesc(2) },
                { title: 'Descripción 3', text: getDesc(3) },
                { title: 'Descripción 4', text: getDesc(4) }
            ].filter(d => d.text !== '');

            // FOR DEBUGGING ONLY: Show raw keys on the UI so I can see what Contentful actually named them
            if (!window.DEBUG_KEYS_PRINTED) {
                setTimeout(() => {
                    const testDiv = document.createElement('div');
                    testDiv.style = "background: red; color: white; padding: 10px; margin-bottom: 20px; width: 100%; grid-column: 1/-1;";
                    testDiv.innerHTML = "<b>KEYS RECEIVED:</b> " + Object.keys(fields).join(', ');
                    document.getElementById('products-container').prepend(testDiv);
                    window.DEBUG_KEYS_PRINTED = true;
                }, 1000);
            }

            return {
                id: item.sys.id,
                name: fields.nombre || 'Producto sin nombre',
                price: fields.precio || 0,
                descriptions: descriptions,
                image: fields.foto?.fields?.file?.url ? `https:${fields.foto.fields.file.url}` : 'https://placehold.co/400x400/2B2B2B/F5F5F5?text=No+Image'
            };
        });

        renderProducts(productsData);

    } catch (error) {
        console.error('Error fetching Contentful data:', error);

        // In case 'producto' is not the correct content_type, try a fallback fetch without content_type.
        try {
            console.log('Trying fallback fetch...');
            const fallbackEntries = await client.getEntries();
            productsData = fallbackEntries.items.map(item => {
                const fields = item.fields;
                console.log('[DEBUG fallback] fields:', JSON.stringify(Object.keys(fields)));

                const getDesc = (n) => {
                    const val = fields[`descripcion${n}`] || fields[`descripción${n}`];
                    return val ? String(val).trim() : '';
                };

                const descriptions = [
                    { title: 'Descripción 1', text: getDesc(1) },
                    { title: 'Descripción 2', text: getDesc(2) },
                    { title: 'Descripción 3', text: getDesc(3) },
                    { title: 'Descripción 4', text: getDesc(4) }
                ].filter(d => d.text !== '');

                return {
                    id: item.sys.id,
                    name: fields.nombre || 'Producto',
                    price: fields.precio || 0,
                    descriptions: descriptions,
                    image: fields.foto?.fields?.file?.url ? `https:${fields.foto.fields.file.url}` : 'https://placehold.co/400x400/2B2B2B/F5F5F5?text=No+Image'
                };
            }).filter(p => p.name !== 'Producto'); // basic filter

            if (productsData.length > 0) {
                renderProducts(productsData);
            } else {
                document.getElementById('products-container').innerHTML = '<p>No se encontraron productos.</p>';
            }
        } catch (e) {
            document.getElementById('products-container').innerHTML = '<p>Error al obtener información de productos. Por favor verifique los tokens.</p>';
        }
    }
}

function renderSkeletons() {
    const container = document.getElementById('products-container');
    let skeletonsHTML = '';
    for (let i = 0; i < 4; i++) {
        skeletonsHTML += `
      <div class="product-card glass-card">
        <div class="skeleton skeleton-img"></div>
        <div class="product-info">
          <div class="skeleton skeleton-text"></div>
          <div class="skeleton skeleton-price"></div>
        </div>
      </div>
    `;
    }
    container.innerHTML = skeletonsHTML;
}

function renderProducts(products) {
    const container = document.getElementById('products-container');

    if (!products || products.length === 0) {
        container.innerHTML = '<p>No hay productos disponibles por el momento.</p>';
        return;
    }

    container.innerHTML = ''; // clear skeletons

    products.forEach((product, index) => {
        const delay = index * 100; // cascaded animation delay

        const card = document.createElement('div');
        card.className = 'product-card glass-card fade-in';
        card.style.animationDelay = `${delay}ms`;

        card.innerHTML = `
      <div class="product-img-wrapper">
        <img src="${product.image}" loading="lazy" alt="${product.name}">
      </div>
      <div class="product-info">
        <h3 class="product-title">${product.name}</h3>
        <p class="product-price">Bs. ${product.price}</p>
      </div>
    `;

        // Add immediate observer class for already visible items
        setTimeout(() => {
            card.classList.add('visible');
        }, delay + 100);

        card.addEventListener('click', () => openModal(product.id));

        container.appendChild(card);
    });
}

// ** MODAL LOGIC **
function openModal(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('product-modal');
    const modalBody = document.getElementById('modal-body');
    const relatedSlider = document.getElementById('related-slider');

    // Set Body Content
    modalBody.innerHTML = `
    <div class="modal-img-container">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="modal-details">
      <h2>${product.name}</h2>
      <p class="price">Bs. ${product.price}</p>
      <div class="desc desc-accordion">
        ${product.descriptions && product.descriptions.length > 0
            ? product.descriptions.map((d, i) => `
                <details ${i === 0 ? 'open' : ''}>
                  <summary>${d.title} <i class="fa-solid fa-chevron-down"></i></summary>
                  <div class="details-content">
                    <p>${d.text}</p>
                  </div>
                </details>
              `).join('')
            : '<p>Sin descripción.</p>'}
      </div>
      <a href="https://wa.me/59172333025?text=${encodeURIComponent('Hola! Quiero más info del producto: ' + product.name)}" target="_blank" class="btn btn-primary w-100">Solicitar Información</a>
    </div>
  `;

    // Set Related Products (exclude current, take max 4)
    const related = productsData.filter(p => p.id !== productId).slice(0, 4);

    if (related.length > 0) {
        relatedSlider.innerHTML = related.map(rp => `
      <div class="related-item glass-card" onclick="openModal('${rp.id}')">
        <img src="${rp.image}" alt="${rp.name}">
        <div style="padding: 10px;">
          <h4>${rp.name}</h4>
          <p class="price">Bs. ${rp.price}</p>
        </div>
      </div>
    `).join('');
        document.querySelector('.modal-related').style.display = 'block';
    } else {
        document.querySelector('.modal-related').style.display = 'none';
    }

    // Show Modal
    document.body.style.overflow = 'hidden'; // prevent bg scale
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('product-modal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function formatDescription(text) {
    if (!text) return '';
    // Convert line breaks to paragraphs/br
    return text.split('\n').map(p => p.trim() ? `<p>${p}</p>` : '').join('');
}
