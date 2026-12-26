// --- Smooth Navigation ---
function scrollToEnquiry() {
    const enquirySection = document.getElementById('enquiry');
    if (enquirySection) {
        enquirySection.scrollIntoView({ behavior: 'smooth' });
    }
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Video Customer Speak Slideshow Logic ---
const videoData = [
    {
        bg: "https://img.youtube.com/vi/HXj9QYabiCo/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/HXj9QYabiCo?autoplay=1"
    },
    {
        bg: "https://img.youtube.com/vi/QCLgsp6zcmo/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/QCLgsp6zcmo?autoplay=1"
    },
    {
        bg: "https://img.youtube.com/vi/_fQEu-FY_DE/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/_fQEu-FY_DE?autoplay=1"
    },
    {
        bg: "https://img.youtube.com/vi/GCiSm-smvHU/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/GCiSm-smvHU?autoplay=1"
    },
    {
        bg: "https://img.youtube.com/vi/5EkEt_TCOFM/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/5EkEt_TCOFM?autoplay=1"
    }
];

let currentVideoIndex = 0;

function initVideoSlideshow() {
    const thumbContainer = document.getElementById('video-thumbnails');
    if (!thumbContainer) return;

    thumbContainer.innerHTML = '';
    videoData.forEach((item, idx) => {
        const thumb = document.createElement('div');
        thumb.className = `thumb-card ${idx === currentVideoIndex ? 'active-thumb' : ''}`;
        thumb.style.backgroundImage = `url('${item.bg}')`;
        thumb.setAttribute('role', 'button');
        thumb.setAttribute('tabindex', '0');
        thumb.setAttribute('aria-label', `Select testimonial ${idx + 1}: ${item.caption}`);
        thumb.onclick = () => selectVideoSlide(idx);
        thumb.onkeydown = (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectVideoSlide(idx);
            }
        };
        thumb.innerHTML = `<div class="play-btn-sm"><i class="fa-solid fa-play"></i></div>`;
        thumbContainer.appendChild(thumb);
    });

    updateVideoMainCard();
}

function selectVideoSlide(idx) {
    currentVideoIndex = idx;
    updateVideoMainCard();
}

function changeVideoSlide(direction) {
    currentVideoIndex = (currentVideoIndex + direction + videoData.length) % videoData.length;
    updateVideoMainCard();
}

function updateVideoMainCard() {
    const activeData = videoData[currentVideoIndex];
    const mainCard = document.getElementById('main-video-card');
    const mainCaption = document.getElementById('main-video-caption');
    const desc1 = document.getElementById('video-desc-1');
    const desc2 = document.getElementById('video-desc-2');

    if (mainCard) mainCard.style.backgroundImage = `url('${activeData.bg}')`;
    if (mainCaption) mainCaption.innerText = activeData.caption;
    if (desc1) desc1.innerHTML = activeData.desc1;
    if (desc2) desc2.innerHTML = activeData.desc2;

    const thumbs = document.querySelectorAll('.thumb-card');
    thumbs.forEach((t, i) => {
        t.classList.toggle('active-thumb', i === currentVideoIndex);
    });
}

function playActiveVideo() {
    openVideo(videoData[currentVideoIndex].embedUrl);
}

// Auto Cycle Video Testimonials every 2 seconds
setInterval(() => {
    currentVideoIndex = (currentVideoIndex + 1) % videoData.length;
    updateVideoMainCard();
}, 2000);


// --- Reviews carousel navigation ---
function getReviewsGrid() {
    return document.getElementById('reviews-grid');
}

function getReviewsPerPage() {
    return window.matchMedia('(max-width: 767px)').matches ? 1 : 3;
}

function getReviewsPageCount() {
    const grid = getReviewsGrid();
    return grid ? Math.ceil(grid.querySelectorAll('.review-card').length / getReviewsPerPage()) : 0;
}

function renderReviewsDots() {
    const dotsContainer = document.querySelector('.reviews-carousel-controls .pagination-dots');
    if (!dotsContainer) return;
    const pages = getReviewsPageCount();
    dotsContainer.innerHTML = '';
    for (let page = 0; page < pages; page++) {
        const dot = document.createElement('span');
        dot.className = 'dot' + (page === 0 ? ' active' : '');
        dot.setAttribute('role', 'button');
        dot.setAttribute('tabindex', '0');
        dot.setAttribute('aria-label', 'Show review page ' + (page + 1));
        dot.addEventListener('click', () => scrollGridToDot('reviews-grid', page));
        dot.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                scrollGridToDot('reviews-grid', page);
            }
        });
        dotsContainer.appendChild(dot);
    }
}

function changeReviewsSlide(direction) {
    const grid = getReviewsGrid();
    if (!grid) return;
    const card = grid.querySelector('.review-card');
    if (!card) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap || getComputedStyle(grid).gap) || 0;
    const step = (card.getBoundingClientRect().width + gap) * getReviewsPerPage();
    const maxScroll = grid.scrollWidth - grid.clientWidth;
    const next = grid.scrollLeft + direction * step;
    grid.scrollTo({ left: next < 0 ? maxScroll : next > maxScroll + 2 ? 0 : next, behavior: 'smooth' });
}

function scrollGridToDot(gridId, page) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    const card = grid.querySelector('.review-card');
    if (!card) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap || getComputedStyle(grid).gap) || 0;
    const step = (card.getBoundingClientRect().width + gap) * getReviewsPerPage();
    grid.scrollTo({ left: page * step, behavior: 'smooth' });
}

function updateReviewsDots() {
    const grid = getReviewsGrid();
    if (!grid) return;
    const card = grid.querySelector('.review-card');
    const dots = document.querySelectorAll('.reviews-carousel-controls .dot');
    if (!card || !dots.length) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap || getComputedStyle(grid).gap) || 0;
    const step = (card.getBoundingClientRect().width + gap) * getReviewsPerPage();
    const currentPage = Math.min(dots.length - 1, Math.round(grid.scrollLeft / step));
    dots.forEach((dot, index) => dot.classList.toggle('active', index === currentPage));
}

function initReviewsCarousel() {
    const grid = getReviewsGrid();
    if (!grid) return;
    renderReviewsDots();
    grid.addEventListener('scroll', updateReviewsDots, { passive: true });
    window.addEventListener('resize', () => {
        renderReviewsDots();
        updateReviewsDots();
    });
    updateReviewsDots();
}

// --- Flags Slideshow Logic ---
let flagIndex = 0;

function slideFlags(direction) {
    const grid = document.getElementById('services-grid');
    if (!grid) return;

    const cardWidth = 175; // Card width + gap
    const totalCards = grid.children.length;
    flagIndex = (flagIndex + direction + totalCards) % totalCards;

    grid.scrollTo({
        left: flagIndex * cardWidth,
        behavior: 'smooth'
    });
}

// Auto Cycle Flags every 3.5 seconds
setInterval(() => {
    slideFlags(1);
}, 3500);


// --- Horizontal Grid Scroll Handlers ---
function scrollGrid(gridId, distance) {
    const grid = document.getElementById(gridId);
    if (grid) {
        grid.scrollBy({ left: distance, behavior: 'smooth' });
    }
}

function scrollGridToDot(gridId, index) {
    const grid = document.getElementById(gridId);
    if (grid) {
        grid.scrollTo({ left: index * 340, behavior: 'smooth' });
    }
}


// --- Hero Banner: use the supplied poster as a background, retain live hero content ---
function changeHeroSlide() {
    // Static background image; keep the website heading, subtitle and CTA visible.
}

// --- Video Modal Logic ---
function openVideo(url) {
    const modal = document.getElementById('videoModal');
    const iframe = document.getElementById('videoIframe');
    if (modal && iframe) {
        iframe.src = url;
        modal.style.display = 'flex';
    }
}

function closeVideo() {
    const modal = document.getElementById('videoModal');
    const iframe = document.getElementById('videoIframe');
    if (modal && iframe) {
        iframe.src = '';
        modal.style.display = 'none';
    }
}


// --- WhatsApp Enquiry Form Submission ---
function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const phone = `${data.get('phonePrefix')} ${data.get('phoneNumber')}`.trim();
    const message = [
        '*NEW ENQUIRY - GOLDEN EAGLE CONSULTANCY*',
        '',
        `Full Name: ${data.get('fullName')}`,
        `Email: ${data.get('email')}`,
        `City: ${data.get('city')}`,
        `Mobile Number: ${phone}`,
        `Age: ${data.get('age')}`,
        `Occupation: ${data.get('occupation')}`,
        `Work Experience: ${data.get('workExperience')}`,
        `Visa Type: ${data.get('visaType')}`,
        `Country Applied For: ${data.get('countryApplied')}`,
        `Message: ${data.get('message') || 'Not provided'}`
    ].join('\n');

    const whatsappUrl = `https://wa.me/918847515050?text=${encodeURIComponent(message)}`;
    const whatsappWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    if (!whatsappWindow) {
        window.location.href = whatsappUrl;
    }
}

// Initialize components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initVideoSlideshow();
    initReviewsCarousel();
});


// Mobile navigation: close the menu after a destination is selected,
// support Escape, and keep the menu's expanded state accessible.
document.addEventListener('DOMContentLoaded', () => {
    const menu = document.querySelector('.mobile-nav-menu');
    if (!menu) return;

    const summary = menu.querySelector(':scope > summary');
    const links = menu.querySelectorAll('nav a');

    const syncExpandedState = () => {
        if (summary) summary.setAttribute('aria-expanded', menu.open ? 'true' : 'false');
    };

    menu.addEventListener('toggle', syncExpandedState);
    syncExpandedState();

    links.forEach(link => {
        link.addEventListener('click', () => {
            // Visa category links expand their country list; they must not close the menu.
            if (link.matches('.tourist-visa-trigger, .work-visa-trigger, .study-visa-trigger')) return;
            menu.open = false;
            syncExpandedState();
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) {
            menu.open = false;
            if (summary) summary.focus();
            syncExpandedState();
        }
    });

    document.addEventListener('click', event => {
        if (menu.open && !menu.contains(event.target)) {
            menu.open = false;
            syncExpandedState();
        }
    });
});


// Services category accordion: click a category to show only its country options.
document.addEventListener('DOMContentLoaded', () => {
    const categoryLinks = [
        { trigger: '.tourist-visa-trigger', panel: '.services-nav-submenu' },
        { trigger: '.work-visa-trigger', panel: '.services-nav-work-submenu' },
        { trigger: '.study-visa-trigger', panel: '.services-nav-study-submenu' }
    ];

    document.querySelectorAll('.services-nav-dropdown').forEach(dropdown => {
        const closeAllCategories = () => {
            categoryLinks.forEach(({ trigger, panel }) => {
                const link = dropdown.querySelector(trigger);
                const submenu = dropdown.querySelector(panel);
                if (link) link.setAttribute('aria-expanded', 'false');
                if (submenu) submenu.classList.remove('mobile-category-open');
            });
        };

        categoryLinks.forEach(({ trigger, panel }) => {
            const link = dropdown.querySelector(trigger);
            const submenu = dropdown.querySelector(panel);
            if (!link || !submenu) return;

            link.setAttribute('aria-expanded', 'false');
            link.addEventListener('click', event => {
                event.preventDefault();
                event.stopPropagation();

                const shouldOpen = !submenu.classList.contains('mobile-category-open');
                closeAllCategories();
                if (shouldOpen) {
                    submenu.classList.add('mobile-category-open');
                    link.setAttribute('aria-expanded', 'true');
                }
            });
        });

        const mobileMenu = dropdown.closest('.mobile-nav-menu');
        if (mobileMenu) {
            mobileMenu.addEventListener('toggle', () => {
                if (!mobileMenu.open) closeAllCategories();
            });
        }
    });
});

// Visa country selections: take visitors directly to the enquiry section.
document.addEventListener('DOMContentLoaded', () => {
    const countryLinks = document.querySelectorAll(
        '.services-nav-submenu a, .services-nav-work-submenu a, .services-nav-study-submenu a'
    );
    const enquirySection = document.querySelector('#enquiry');

    countryLinks.forEach(link => {
        link.addEventListener('click', event => {
            if (!enquirySection) return;
            event.preventDefault();

            const mobileMenu = document.querySelector('.mobile-nav-menu');
            if (mobileMenu) mobileMenu.open = false;

            document.querySelectorAll(
                '.services-nav-submenu, .services-nav-work-submenu, .services-nav-study-submenu'
            ).forEach(panel => panel.classList.remove('mobile-category-open'));

            document.querySelectorAll(
                '.tourist-visa-trigger, .work-visa-trigger, .study-visa-trigger'
            ).forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));

            if (window.location.hash !== '#enquiry') {
                window.history.replaceState(null, '', '#enquiry');
            }
            enquirySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
});
