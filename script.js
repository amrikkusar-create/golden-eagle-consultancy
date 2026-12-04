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
        bg: "https://img.youtube.com/vi/QCLgsp6zcmo/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/QCLgsp6zcmo?autoplay=1"
    },
    {
        bg: "https://img.youtube.com/vi/HXj9QYabiCo/hqdefault.jpg",
        caption: "Golden Eagle Consultancy — Client Testimonial",
        desc1: "Watch a client testimonial about their experience with Golden Eagle Consultancy.",
        desc2: "Select the video to watch the full testimonial.",
        embedUrl: "https://www.youtube.com/embed/HXj9QYabiCo?autoplay=1"
    },
    {
        bg: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000",
        caption: "And I would sincerely want",
        desc1: "At Abhinav Immigration, success isn't measured by numbers alone — it's reflected in the confidence, relief, and happiness of our clients.",
        desc2: "Their journeys speak of our <strong>integrity</strong>, <strong>credibility</strong>, and <strong>commitment</strong>.",
        embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        bg: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000",
        caption: "A seamless Canada PR Journey",
        desc1: "Getting my PR visa was completely effortless with Abhinav. The guidance from their team was top-notch throughout.",
        desc2: "Highly recommended for anyone aiming for <strong>Canada Migration</strong>.",
        embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        bg: "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1000",
        caption: "Australian PR Approved in Record Time",
        desc1: "From skill assessment to visa grant, Abhinav provided transparent advice and step-by-step documentation help.",
        desc2: "Grateful for their <strong>professionalism</strong> and <strong>prompt support</strong>.",
        embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        bg: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000",
        caption: "Greece Golden Visa Success Story",
        desc1: "Investing overseas can be scary, but Abhinav made the Golden Visa process straightforward and secure.",
        desc2: "Truly a trusted partner for <strong>Business Investors</strong>.",
        embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        bg: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=1000",
        caption: "UK Work Visa Guidance Excellence",
        desc1: "Their expertise in employment pathways made my UK transition smooth and worry-free.",
        desc2: "Thank you for making my dream a <strong>living reality</strong>.",
        embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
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


// --- Hero Banner Carousel Logic ---
const heroSlides = [
    {
        title: "Crafting Immigration<br>Journeys Since 1994",
        subtitle: "Powered By Experience",
        bg: "linear-gradient(rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.65)), url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')"
    },
    {
        title: "EXPERTLY NAVIGATED<br>SEAMLESSLY DELIVERED",
        subtitle: "YOUR IMMIGRATION PARTNER SINCE 1994",
        bg: "linear-gradient(rgba(15, 23, 42, 0.58), rgba(15, 23, 42, 0.58)), url('https://www.shutterstock.com/image-photo/usa-visa-green-card-us-260nw-2456675655.jpg')"
    }
];

let currentHeroSlide = 0;

function changeHeroSlide(direction) {
    currentHeroSlide = (currentHeroSlide + direction + heroSlides.length) % heroSlides.length;
    const slide = heroSlides[currentHeroSlide];
    
    const heroBg = document.getElementById('hero-bg');
    const heroTitle = document.getElementById('hero-title');
    const heroSubtitle = document.getElementById('hero-subtitle');

    if (heroBg) heroBg.style.backgroundImage = slide.bg;
    if (heroTitle) heroTitle.innerHTML = slide.title;
    if (heroSubtitle) heroSubtitle.innerHTML = slide.subtitle;
}

// Auto cycle Hero Slideshow
setInterval(() => {
    changeHeroSlide(1);
}, 5000);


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


// --- Form Submission Handler ---
function handleFormSubmit(e) {
    e.preventDefault();
    alert('Thank you for reaching out to Abhinav Immigration! Our specialist team will contact you shortly.');
    e.target.reset();
}

// Initialize components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initVideoSlideshow();
    initReviewsCarousel();
});
