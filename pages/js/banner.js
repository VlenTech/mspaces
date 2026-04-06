// 电影空间 - 共享广告轮播组件（与首页一致）

// 广告轮播样式
const adCarouselStyles = `
    /* 广告卡片轮播样式 */
    .ad-carousel-container {
        position: relative;
        margin-top: 0px;
        margin-bottom: 10px;
        border-radius: var(--radius, 8px);
        overflow: hidden;
        background: var(--bg-card, #1a1a1a);
        box-shadow: var(--shadow, 0 4px 20px rgba(0,0,0,0.3));
    }

    .ad-carousel {
        position: relative;
        width: 100%;
        height: 90px;
        overflow: hidden;
    }

    .ad-slide {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        transition: opacity 0.5s ease;
    }

    .ad-slide.active {
        opacity: 1;
    }

    .ad-slide a {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 12px 50px 12px 15px;
        text-decoration: none;
        color: var(--text-white, #ffffff);
        height: 100%;
    }

    .ad-slide a:hover {
        background: var(--bg-card-hover, #252525);
    }

    .ad-slide img {
        width: 180px;
        height: 66px;
        object-fit: cover;
        border-radius: 4px;
        flex-shrink: 0;
    }

    .ad-slide-info {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
        overflow: hidden;
    }

    .ad-tag {
        background: var(--primary-color, #dc2626);
        color: white;
        font-size: 0.7rem;
        padding: 2px 6px;
        border-radius: 3px;
        flex-shrink: 0;
    }

    .ad-slide-info span:last-child {
        font-size: 0.95rem;
        color: var(--text-gray, #999);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .ad-carousel-indicators {
        position: absolute;
        bottom: 8px;
        right: 35px;
        display: flex;
        gap: 6px;
        z-index: 10;
    }

    .ad-indicator {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        cursor: pointer;
        transition: all 0.3s;
    }

    .ad-indicator.active {
        background: var(--primary-color, #dc2626);
        width: 18px;
        border-radius: 3px;
    }
`;

// 广告轮播数据
let adCarouselData = [];
let currentAdSlide = 0;
let adCarouselTimer = null;

// 获取广告数据
function getAdCarouselData() {
    try {
        const ads = JSON.parse(localStorage.getItem('adminAds') || '[]');
        return ads.filter(ad => {
            if (ad.status === false) return false;
            const now = new Date();
            if (ad.startDate && new Date(ad.startDate) > now) return false;
            if (ad.endDate && new Date(ad.endDate) < now) return false;
            return true;
        });
    } catch (e) {
        console.error('读取广告数据失败:', e);
        return [];
    }
}

// 渲染广告轮播
function renderAdCarousel() {
    // 优先插入到 .main-content > .container 或 .main-content 第一个子元素之前
    const mainContent = document.querySelector('.main-content');
    if (!mainContent) return;

    // 目标插入容器：.main-content 内的 .container，或直接是 .main-content
    const targetContainer = mainContent.querySelector('.container') || mainContent;

    // 如果页面已存在广告轮播（如首页用 app.js 渲染），不重复插入
    if (document.getElementById('adCarouselContainer')) return;

    // 获取广告数据
    adCarouselData = getAdCarouselData();
    if (adCarouselData.length === 0) return;

    // 创建广告轮播 HTML
    const adHTML = `
        <div class="ad-carousel-container" id="adCarouselContainer">
            <div class="ad-carousel" id="adCarousel">
                ${adCarouselData.map((ad, index) => `
                    <div class="ad-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
                        <a href="${ad.link || '#'}" target="_blank">
                            <img src="${ad.image || ''}" alt="广告">
                            <div class="ad-slide-info">
                                <span class="ad-tag">广告</span>
                                <span>${ad.title || ad.description || '点击查看更多'}</span>
                            </div>
                        </a>
                    </div>
                `).join('')}
            </div>
            <div class="ad-carousel-indicators" id="adCarouselIndicators">
                ${adCarouselData.map((_, index) => `
                    <span class="ad-indicator ${index === 0 ? 'active' : ''}" data-index="${index}" onclick="goToAdSlide(${index})"></span>
                `).join('')}
            </div>
        </div>
    `;

    // 插入到目标容器的开头
    const firstChild = targetContainer.firstElementChild;
    if (firstChild) {
        firstChild.insertAdjacentHTML('beforebegin', adHTML);
    } else {
        targetContainer.insertAdjacentHTML('afterbegin', adHTML);
    }

    // 启动自动轮播
    if (adCarouselData.length > 1) {
        startAdCarousel();
    }
}

// 启动自动轮播
function startAdCarousel() {
    stopAdCarousel();
    adCarouselTimer = setInterval(() => {
        nextAdSlide();
    }, 4000);
}

// 停止自动轮播
function stopAdCarousel() {
    if (adCarouselTimer) {
        clearInterval(adCarouselTimer);
        adCarouselTimer = null;
    }
}

// 切换到指定幻灯片
function goToAdSlide(index) {
    if (adCarouselData.length === 0) return;

    const slides = document.querySelectorAll('.ad-slide');
    const indicators = document.querySelectorAll('.ad-indicator');

    if (slides.length === 0) return;

    currentAdSlide = index;
    if (currentAdSlide >= adCarouselData.length) currentAdSlide = 0;
    if (currentAdSlide < 0) currentAdSlide = adCarouselData.length - 1;

    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentAdSlide);
    });

    indicators.forEach((ind, i) => {
        ind.classList.toggle('active', i === currentAdSlide);
    });

    if (adCarouselData.length > 1) {
        startAdCarousel();
    }
}

// 下一张
function nextAdSlide() {
    goToAdSlide(currentAdSlide + 1);
}

// 上一张
function prevAdSlide() {
    goToAdSlide(currentAdSlide - 1);
}

// 初始化广告轮播
function initAdCarousel() {
    // 插入样式
    const styleEl = document.createElement('style');
    styleEl.textContent = adCarouselStyles;
    document.head.appendChild(styleEl);

    // 渲染广告轮播
    renderAdCarousel();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initAdCarousel);
