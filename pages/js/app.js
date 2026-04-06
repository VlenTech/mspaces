// ========================================
// 电影空间 - JavaScript 功能
// 统一入口，所有前台页面共享此文件
// ========================================

// 默认电影数据（空数组，数据从 API 获取）
const DEFAULT_MOVIES = [];

// ========================================
// 从 localStorage 读取后台数据并合并
// ========================================
function getMoviesData() {
    try {
        const adminData = localStorage.getItem('adminMovies');
        if (adminData) {
            const adminMovies = JSON.parse(adminData);
            // 合并数据：使用后台数据覆盖默认数据，新增的影片追加
            const merged = [...DEFAULT_MOVIES];
            adminMovies.forEach(movie => {
                const idx = merged.findIndex(m => m.id === movie.id);
                if (idx !== -1) {
                    merged[idx] = { ...merged[idx], ...movie };
                } else {
                    merged.push(movie);
                }
            });
            // 按时间倒序：后台新增的（id=时间戳）排在最前，其次按 year 降序
            merged.sort((a, b) => {
                const aTime = a.createdAt || a.year * 100000000;
                const bTime = b.createdAt || b.year * 100000000;
                return bTime - aTime;
            });
            return merged;
        }
    } catch (e) {
        console.error('读取后台数据失败:', e);
    }
    // 默认数据也按 year 降序
    return [...DEFAULT_MOVIES].sort((a, b) => b.year - a.year);
}

// 获取幻灯片数据（从后台推荐管理读取）
function getSliderData() {
    try {
        const recommends = localStorage.getItem('adminRecommends');
        if (recommends) {
            const data = JSON.parse(recommends);
            // 筛选幻灯片推荐的影片
            const sliderMovies = data.filter(r => r.position === 'slider').map(r => r.movieId);
            const movies = getMoviesData();
            return sliderMovies.map(id => movies.find(m => m.id === id)).filter(Boolean);
        }
    } catch (e) {
        console.error('读取推荐数据失败:', e);
    }
    return null; // 返回null表示使用默认数据
}

// 获取轮播数据
function getCarouselData() {
    try {
        const recommends = localStorage.getItem('adminRecommends');
        if (recommends) {
            const data = JSON.parse(recommends);
            const carouselMovies = data.filter(r => r.position === 'carousel').map(r => r.movieId);
            const movies = getMoviesData();
            return carouselMovies.map(id => movies.find(m => m.id === id)).filter(Boolean);
        }
    } catch (e) {
        console.error('读取推荐数据失败:', e);
    }
    return null;
}

// 兼容旧代码的 moviesData（动态获取）
let moviesData = getMoviesData();

// 更新 moviesData（页面加载后调用）
function refreshMoviesData() {
    moviesData = getMoviesData();
}

// ========================================
// 默认数据（空数组，数据从 API 获取）
// ========================================
const hotSliderData = [];
const hotCarouselData = [];
const dramaByDayData = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
const recommendData = { series: [], movie: [], anime: [], variety: [] };

// ========================================
// 全局状态
// ========================================
let currentTab = 'latest';
let currentPage = 1;
let currentSliderIndex = 0;
let sliderInterval = null;
const itemsPerPage = 25; // 5行 x 5列 = 25部

// ========================================
// DOM Elements（延迟获取，避免在加载前访问）
// ========================================
function getMovieGrid() { return document.getElementById('movieGrid'); }
function getHotSlider() { return document.getElementById('hotSlider'); }
function getHotCarousel() { return document.getElementById('hotCarousel'); }
function getDramaGrid() { return document.getElementById('dramaGrid'); }
function getRecommendGrid() { return document.getElementById('recommendGrid'); }
function getPagination() { return document.getElementById('pagination'); }
function getSearchBtn() { return document.getElementById('searchBtn'); }
function getSearchInput() { return document.getElementById('searchInput'); }

// ========================================
// 渲染电影卡片
// ========================================
function renderMovies(movies, page = 1) {
    const movieGrid = getMovieGrid();
    if (!movieGrid) return;
    
    // 如果没有影片，显示空状态
    if (!movies || movies.length === 0) {
        movieGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1.5" style="margin-bottom: 16px;">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M8 15s1.5-2 4-2 4 2 4 2"></path>
                    <line x1="9" y1="9" x2="9.01" y2="9"></line>
                    <line x1="15" y1="9" x2="15.01" y2="9"></line>
                </svg>
                <p style="color: #666; font-size: 1rem;">没找到相关影片</p>
            </div>
        `;
        // 隐藏分页
        const pagination = getPagination();
        if (pagination) pagination.innerHTML = '';
        return;
    }
    
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageMovies = movies.slice(startIndex, endIndex);
    
    movieGrid.innerHTML = pageMovies.map(movie => {
        const genre = Array.isArray(movie.genre) ? movie.genre : (typeof movie.genre === 'string' ? movie.genre.split('/').map(s => s.trim()) : [movie.category || '影视']);
        const actors = Array.isArray(movie.actors) ? movie.actors : (typeof movie.actors === 'string' ? movie.actors.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : []);
        const rating = movie.rating || movie.score || '-';
        return `
        <div class="movie-card" data-id="${movie.id}">
            <div class="card-image">
                <img src="${movie.poster || 'https://picsum.photos/seed/default/400/600'}" alt="${movie.title}" loading="lazy">
                <div class="card-overlay">
                    <div class="play-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                    </div>
                </div>
                <span class="card-quality">${movie.quality || 'HD'}</span>
                <span class="card-score">评分 ${rating}</span>
            </div>
            <div class="card-info">
                <h3 class="card-title">${movie.title}</h3>
                <div class="card-meta">${movie.year || ''} · ${genre.slice(0, 2).join(' / ')}</div>
                <div class="card-director">导演: ${movie.director || '-'}</div>
                <div class="card-actors">主演: ${actors.slice(0, 3).join(' / ') || '-'}</div>
            </div>
        </div>
    `}).join('');

    // 渲染分页
    renderPagination(movies.length, page);

    // 绑定点击事件
    document.querySelectorAll('.movie-card').forEach(card => {
        card.addEventListener('click', () => {
            const movieId = parseInt(card.dataset.id);
            openMovieDetail(movieId);
        });
    });
}

// ========================================
// 渲染分页
// ========================================
function renderPagination(totalItems, currentPage) {
    const pagination = getPagination();
    if (!pagination) return;
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    let paginationHTML = '';
    
    // 上一页
    paginationHTML += `<button class="page-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
    </button>`;
    
    // 页码
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHTML += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHTML += `<span class="page-ellipsis">...</span>`;
        }
    }
    
    // 下一页
    paginationHTML += `<button class="page-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
    </button>`;
    
    pagination.innerHTML = paginationHTML;
}

// ========================================
// 跳转页面
// ========================================
function goToPage(page) {
    let movies = [...getMoviesData()];
    switch (currentTab) {
        case 'latest':
            movies = movies.filter(m => m.category && (m.category.includes('片') || m.category === '电影'));
            break;
        case 'series':
            movies = movies.filter(m => m.category === '国剧');
            break;
        case 'recommend':
            movies = movies.filter(m => (m.rating || m.score || 0) >= 8.8);
            break;
    }
    const totalPages = Math.ceil(movies.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderMovies(movies, currentPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.goToPage = goToPage;

// ========================================
// 渲染热门剧集幻灯片（兼容 index.html 结构）
// ========================================
function renderHotSlider() {
    const hotSlider = getHotSlider();
    if (!hotSlider) return;

    // 优先从后台读取幻灯片数据
    const sliderData = getSliderData();
    const displayData = sliderData && sliderData.length > 0 ? sliderData : hotSliderData;

    hotSlider.innerHTML = displayData.map((movie, index) => `
        <div class="slide-item ${index === 0 ? 'active' : ''}" data-id="${movie.id}" onclick="openMovieDetail(${movie.id})">
            <img src="${movie.poster}" alt="${movie.title}">
            <div class="slide-info">
                <span class="slide-category">${movie.category}</span>
                <h3 class="slide-title">${movie.title}</h3>
                <div class="slide-rating">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                    评分 ${movie.rating}
                </div>
            </div>
        </div>
    `).join('');

    // 清除旧定时器
    if (sliderInterval) {
        clearInterval(sliderInterval);
        sliderInterval = null;
    }

    // 幻灯片自动播放
    sliderInterval = setInterval(() => {
        const slides = document.querySelectorAll('.slide-item');
        currentSliderIndex = (currentSliderIndex + 1) % slides.length;
        updateSlider();
    }, 4000);

    // 鼠标悬停暂停
    const slides = document.querySelectorAll('.slide-item');
    slides.forEach(slide => {
        slide.addEventListener('mouseenter', () => {
            if (sliderInterval) {
                clearInterval(sliderInterval);
                sliderInterval = null;
            }
        });
        slide.addEventListener('mouseleave', () => {
            if (!sliderInterval) {
                sliderInterval = setInterval(() => {
                    const slideCount = document.querySelectorAll('.slide-item').length;
                    currentSliderIndex = (currentSliderIndex + 1) % slideCount;
                    updateSlider();
                }, 4000);
            }
        });
    });
}

function updateSlider() {
    const slides = document.querySelectorAll('.slide-item');
    slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === currentSliderIndex);
    });
}

// 上一页
function prevSlide() {
    const slides = document.querySelectorAll('.slide-item');
    if (slides.length === 0) return;
    currentSliderIndex = (currentSliderIndex - 1 + slides.length) % slides.length;
    updateSlider();
}
window.prevSlide = prevSlide;

// 下一页
function nextSlide() {
    const slides = document.querySelectorAll('.slide-item');
    if (slides.length === 0) return;
    currentSliderIndex = (currentSliderIndex + 1) % slides.length;
    updateSlider();
}
window.nextSlide = nextSlide;

// ========================================
// 渲染热门轮播图（兼容 index.html 结构）
// ========================================
function renderHotCarousel() {
    const hotCarousel = getHotCarousel();
    if (!hotCarousel) return;

    // 优先从后台读取轮播数据
    const carouselData = getCarouselData();
    const displayData = carouselData && carouselData.length > 0 ? carouselData : hotCarouselData;

    hotCarousel.innerHTML = displayData.map(movie => `
        <div class="carousel-item" data-id="${movie.id}" onclick="openMovieDetail(${movie.id})">
            <img src="${movie.poster}" alt="${movie.title}">
            <div class="carousel-overlay">
                <div class="carousel-play-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                </div>
            </div>
            <div class="carousel-info">
                <h4 class="carousel-title">${movie.title}</h4>
            </div>
        </div>
    `).join('');
}

// ========================================
// 渲染追剧神器（兼容 index.html 结构）
// ========================================
function renderDramaGrid(day) {
    const dramaGrid = getDramaGrid();
    if (!dramaGrid) return;

    const dramas = dramaByDayData[day] || dramaByDayData[4];
    dramaGrid.innerHTML = dramas.map(drama => `
        <div class="drama-card" onclick="openMovieDetail(${drama.id})">
            <div class="drama-poster">
                <img src="${drama.poster}" alt="${drama.title}">
                <div class="drama-overlay">
                    <div class="drama-play-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                    </div>
                </div>
                <div class="drama-poster-info">
                    <h4 class="drama-poster-title">${drama.title}</h4>
                    <span class="drama-poster-actors">主演：${drama.actors || ''}</span>
                    <span class="drama-episodes">${drama.episodes}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// 渲染近期推荐（兼容 index.html 结构）
// ========================================
function renderRecommendGrid(type) {
    const recommendGrid = getRecommendGrid();
    if (!recommendGrid) return;

    const items = (recommendData[type] || recommendData.series).slice(0, 8);
    recommendGrid.innerHTML = items.map(item => `
        <div class="recommend-card">
            <div class="recommend-poster">
                <img src="${item.poster}" alt="${item.title}">
                <div class="rec-overlay">
                    <div class="rec-play-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                    </div>
                </div>
                <span class="recommend-quality">${item.quality || 'HD'}</span>
                <span class="recommend-rating">评分 ${item.rating}</span>
            </div>
            <div class="recommend-info">
                <div class="recommend-title-row">
                    <h4 class="recommend-name">${item.title}</h4>
                    <span class="recommend-sub">${item.episodes || item.year}</span>
                </div>
                <div class="recommend-meta-row">
                    <span class="recommend-actors">主演：${item.actors}</span>
                    <span class="recommend-director">导演：${item.director || ''}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// 打开电影详情
// ========================================
function openMovieDetail(movieId) {
    if (!movieId || movieId === 0) {
        alert('暂无详情链接');
        return;
    }
    // 使用 hash 模式避免 npx serve 的 clean URL 重写丢失参数
    window.location.href = `detail.html#id=${movieId}`;
}
window.openMovieDetail = openMovieDetail;

// ========================================
// 动态渲染主页排行榜（确保链接 id 正确且使用 hash 格式）
// ========================================
function initRankingLinks() {
    const rankingLists = document.querySelectorAll('.ranking-list');
    if (!rankingLists.length) return;

    const movies = getMoviesData();
    const categoryMap = {
        0: { name: '电影', filter: m => m.category && (m.category.includes('片') || m.category === '电影') },
        1: { name: '国剧', filter: m => m.category === '国剧' },
        2: { name: '动漫', filter: m => m.category === '动画片' },
        3: { name: '综艺', filter: m => m.category === '综艺' }
    };

    rankingLists.forEach((list, idx) => {
        const config = categoryMap[idx];
        if (!config) return;
        const filtered = movies.filter(config.filter);
        const top9 = filtered.slice(0, 9);
        list.innerHTML = top9.map((m, i) => `
            <li class="ranking-item">
                <span class="rank-num">${i + 1}</span>
                <a href="detail.html#id=${m.id}" class="rank-title">${m.title}</a>
                <span class="rank-score">${m.rating || m.score || '-'}</span>
            </li>
        `).join('');
    });
}

// ========================================
// 广告卡片轮播功能
// ========================================
let adCarouselData = [];
let currentAdSlide = 0;
let adCarouselTimer = null;

function loadAdCard() {
    const carouselContainer = document.getElementById('adCarouselContainer');
    const carousel = document.getElementById('adCarousel');
    const indicators = document.getElementById('adCarouselIndicators');
    
    if (!carouselContainer || !carousel) return;
    
    // 获取广告数据
    const ads = JSON.parse(localStorage.getItem('adminAds') || '[]');
    adCarouselData = ads.filter(ad => {
        if (ad.status === false) return false;
        const now = new Date();
        if (ad.startDate && new Date(ad.startDate) > now) return false;
        if (ad.endDate && new Date(ad.endDate) < now) return false;
        return true;
    });
    
    if (adCarouselData.length === 0) return;
    
    // 生成幻灯片HTML
    carousel.innerHTML = adCarouselData.map((ad, index) => `
        <div class="ad-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
            <a href="${ad.link || '#'}" target="_blank">
                <img src="${ad.image || ''}" alt="广告">
                <div class="ad-slide-info">
                    <span class="ad-tag">广告</span>
                    <span>${ad.title || ad.description || '点击查看更多'}</span>
                </div>
            </a>
        </div>
    `).join('');
    
    // 生成指示器
    if (indicators) {
        indicators.innerHTML = adCarouselData.map((_, index) => `
            <span class="ad-indicator ${index === 0 ? 'active' : ''}" data-index="${index}" onclick="goToAdSlide(${index})"></span>
        `).join('');
    }
    
    // 显示轮播
    carouselContainer.style.display = 'block';
    
    // 只有一个广告时不自动轮播
    if (adCarouselData.length > 1) {
        startAdCarousel();
    }
}

function startAdCarousel() {
    stopAdCarousel();
    adCarouselTimer = setInterval(() => {
        nextAdSlide();
    }, 4000); // 每4秒切换
}

function stopAdCarousel() {
    if (adCarouselTimer) {
        clearInterval(adCarouselTimer);
        adCarouselTimer = null;
    }
}

function goToAdSlide(index) {
    if (adCarouselData.length === 0) return;
    
    const slides = document.querySelectorAll('.ad-slide');
    const indicators = document.querySelectorAll('.ad-indicator');
    
    // 更新当前索引
    currentAdSlide = index;
    if (currentAdSlide >= adCarouselData.length) currentAdSlide = 0;
    if (currentAdSlide < 0) currentAdSlide = adCarouselData.length - 1;
    
    // 更新幻灯片显示
    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentAdSlide);
    });
    
    // 更新指示器
    indicators.forEach((ind, i) => {
        ind.classList.toggle('active', i === currentAdSlide);
    });
    
    // 重启自动轮播
    if (adCarouselData.length > 1) {
        startAdCarousel();
    }
}

function nextAdSlide() {
    goToAdSlide(currentAdSlide + 1);
}

function prevAdSlide() {
    goToAdSlide(currentAdSlide - 1);
}

// 主页加载时初始化排行榜链接
document.addEventListener('DOMContentLoaded', () => {
    initRankingLinks();
    loadAdCard();
    
    // 页面完全加载后（包括所有图片）确保在顶部
    window.addEventListener('load', () => {
        setTimeout(() => window.scrollTo(0, 0), 100);
    });
});

// ========================================
// Tab 切换（已弃用，保留兼容）
// ========================================
function initTabSwitch() {
    // Tab 切换功能已移除，现在最新电影和最新剧集分别显示在两个独立卡片中
}

// ========================================
// 加载内容
// ========================================
function loadContent() {
    const movies = [...getMoviesData()];
    
    // 渲染最新电影（包含"片"后缀的分类 + 通用"电影"分类）
    const latestMovies = movies.filter(m => m.category && (m.category.includes('片') || m.category === '电影'));
    renderMoviesToGrid(latestMovies, 'latestMoviesGrid');
    
    // 渲染最新剧集（国剧）
    const latestSeries = movies.filter(m => m.category === '国剧');
    renderMoviesToGrid(latestSeries, 'latestSeriesGrid');
    
    // 渲染最新动漫
    const latestAnime = movies.filter(m => m.category === '动漫');
    renderMoviesToGrid(latestAnime, 'latestAnimeGrid');
    
    // 渲染最新综艺
    const latestVariety = movies.filter(m => m.category === '综艺');
    renderMoviesToGrid(latestVariety, 'latestVarietyGrid');
    
    // 渲染各分类排行榜
    renderRankList(latestMovies, 'movieRankList');
    renderRankList(latestSeries, 'seriesRankList');
    renderRankList(latestAnime, 'animeRankList');
    renderRankList(latestVariety, 'varietyRankList');
    
    // 渲染热门电影标签（取评分最高的10部电影）
    renderHotMovieTags(latestMovies);
    
    // 渲染热门剧集标签
    renderHotTags(latestSeries, 'hotSeriesTagsRow1', 'hotSeriesTagsRow2', '热门剧集');
    
    // 渲染热门动漫标签
    renderHotTags(latestAnime, 'hotAnimeTagsRow1', 'hotAnimeTagsRow2', '热门动漫');
    
    // 渲染热门综艺标签
    renderHotTags(latestVariety, 'hotVarietyTagsRow1', 'hotVarietyTagsRow2', '热门综艺');
    
    // 兼容旧的 movieGrid
    const movieGrid = document.getElementById('movieGrid');
    if (movieGrid) {
        renderMovies(latestMovies, currentPage);
    }
}

// 渲染电影到指定网格
function renderMoviesToGrid(movies, gridId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    
    const displayMovies = movies.slice(0, 10); // 显示前10部（2行 x 5列）
    
    grid.innerHTML = displayMovies.map(movie => createMovieCard(movie)).join('');
    
    // 绑定点击事件
    grid.querySelectorAll('.movie-card').forEach(card => {
        card.addEventListener('click', () => {
            const movieId = parseInt(card.dataset.id);
            openMovieDetail(movieId);
        });
    });
}

// 渲染排行榜
function renderRankList(movies, listId) {
    const list = document.getElementById(listId);
    if (!list) return;
    
    // 按评分排序，取前10
    const rankMovies = movies
        .sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0))
        .slice(0, 10);
    
    list.innerHTML = rankMovies.map((movie, index) => `
        <li>
            <span class="rank-num">${index + 1}</span>
            <a href="detail.html?id=${movie.id}" class="rank-title" title="${movie.title}">${movie.title}</a>
            <span class="rank-score">${movie.rating || '0.0'}分</span>
        </li>
    `).join('');
}

// 创建电影卡片HTML
function createMovieCard(movie) {
    const actors = Array.isArray(movie.actors) ? movie.actors : (typeof movie.actors === 'string' ? movie.actors.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : []);
    const rating = movie.rating || movie.score || '-';
    const genre = Array.isArray(movie.genre) ? movie.genre : (typeof movie.genre === 'string' ? movie.genre.split('/').map(s => s.trim()) : [movie.category || '']);
    const genreText = genre.filter(g => g).slice(0, 3).join(' / ');
    const country = movie.country || '';
    const updateTime = movie.updateTime || '';
    return `
    <div class="movie-card" data-id="${movie.id}">
        <div class="card-image">
            <img src="${movie.poster || 'https://picsum.photos/seed/default/400/600'}" alt="${movie.title}" loading="lazy">
            <div class="card-overlay">
                <div class="play-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                </div>
            </div>
            ${movie.quality ? `<span class="quality-badge">${movie.quality}</span>` : ''}
        </div>
        <div class="card-info">
            <h3 class="card-title" title="${movie.title}">${movie.title}</h3>
            ${genreText ? `<div class="card-genre">类型：${genreText}</div>` : ''}
            ${country ? `<div class="card-country">地区：${country}</div>` : ''}
            ${updateTime ? `<div class="card-update-time">更新：${updateTime}</div>` : ''}
        </div>
    </div>
    `;
}

// ========================================
// 渲染热门电影标签
// ========================================
function renderHotMovieTags(movies) {
    renderHotTags(movies, 'hotMovieTagsRow1', 'hotMovieTagsRow2');
}

// ========================================
// 通用渲染热门标签
// ========================================
function renderHotTags(movies, row1Id, row2Id) {
    const row1 = document.getElementById(row1Id);
    const row2 = document.getElementById(row2Id);
    if (!row1 || !row2) return;
    
    // 按评分排序，取前10部
    const hotMovies = movies
        .sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0))
        .slice(0, 10);
    
    // 第一行5个
    const row1Movies = hotMovies.slice(0, 5);
    // 第二行5个
    const row2Movies = hotMovies.slice(5, 10);
    
    row1.innerHTML = row1Movies.map(movie => `
        <span class="hot-tag-item" onclick="openMovieDetail(${movie.id})" title="${movie.title}">${movie.title}</span>
    `).join('');
    
    row2.innerHTML = row2Movies.map(movie => `
        <span class="hot-tag-item" onclick="openMovieDetail(${movie.id})" title="${movie.title}">${movie.title}</span>
    `).join('');
}

// ========================================
// 搜索功能
// ========================================
function performSearch() {
    const searchInput = getSearchInput();
    const query = (searchInput?.value || '').trim().toLowerCase();
    if (!query) return;

    const results = getMoviesData().filter(movie => 
        movie.title.toLowerCase().includes(query) ||
        (movie.originalTitle && movie.originalTitle.toLowerCase().includes(query)) ||
        (movie.genre && movie.genre.some(g => g.toLowerCase().includes(query)))
    );

    const movieGrid = getMovieGrid();
    if (results.length > 0) {
        renderMovies(results);
        const sectionTabs = document.querySelector('.section-tabs');
        const pagination = getPagination();
        if (sectionTabs) sectionTabs.style.display = 'none';
        if (pagination) pagination.style.display = 'none';
    } else if (movieGrid) {
        movieGrid.innerHTML = `
            <div class="no-results">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.3-4.3"></path>
                </svg>
                <h3>未找到相关结果</h3>
                <p>试试其他关键词吧</p>
            </div>
        `;
    }
}
window.performSearch = performSearch;

// ========================================
// 初始化
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // 重新获取数据（确保读取最新的localStorage）
    refreshMoviesData();
    
    // 渲染热门内容
    renderHotSlider();
    renderHotCarousel();
    
    // 初始化 Tab 切换
    initTabSwitch();
    
    // 加载电影列表
    loadContent();

    // 追剧神器星期切换
    document.querySelectorAll('.week-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.week-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderDramaGrid(tab.dataset.day);
        });
    });

    // 根据当前星期自动选中对应按钮
    const jsDay = new Date().getDay();
    const todayDay = jsDay === 0 ? 7 : jsDay;
    document.querySelectorAll('.week-tab').forEach(t => t.classList.remove('active'));
    const todayTab = document.querySelector(`.week-tab[data-day="${todayDay}"]`);
    if (todayTab) todayTab.classList.add('active');
    renderDramaGrid(todayDay);

    // 近期推荐Tab切换
    document.querySelectorAll('.recommend-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.recommend-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderRecommendGrid(tab.dataset.type);
        });
    });
    renderRecommendGrid('series');

    // 搜索按钮绑定
    const searchBtn = getSearchBtn();
    const searchInput = getSearchInput();
    searchBtn?.addEventListener('click', performSearch);
    searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') performSearch();
    });
});

// ========================================
// 广告渲染 - 支持API数据
// ========================================

// 广告数据缓存
let adsDataCache = null;
let adsDataCacheTime = 0;
const ADS_CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 已记录曝光的广告ID（防止重复统计）
const recordedImpressions = new Set();

// 从API获取广告数据
async function fetchAdsFromAPI() {
    const now = Date.now();
    if (adsDataCache && (now - adsDataCacheTime < ADS_CACHE_DURATION)) {
        return adsDataCache;
    }
    
    try {
        // 优先使用API获取数据
        if (typeof MovieAPI !== 'undefined' && MovieAPI.getAds) {
            const ads = await MovieAPI.getAds();
            adsDataCache = ads;
            adsDataCacheTime = now;
            return ads;
        }
    } catch (error) {
        console.error('从API获取广告失败:', error);
    }
    
    // 回退到本地存储
    return getAdsFromLocalStorage();
}

// 从本地存储获取广告（兼容旧版本）
function getAdsFromLocalStorage() {
    const DEFAULT_ADS = [];
    
    const data = localStorage.getItem('adminAds');
    if (!data) return DEFAULT_ADS;
    
    try {
        const ads = JSON.parse(data);
        if (!Array.isArray(ads)) return DEFAULT_ADS;
        
        // 转换旧格式到新格式
        return ads.map(ad => ({
            id: ad.id,
            name: ad.name,
            type: ad.type,
            position: ad.position,
            status: ad.status === 'active' ? 1 : 0,
            title: ad.content?.title || ad.title,
            description: ad.content?.desc || ad.description,
            image_url: ad.content?.image || ad.image_url,
            link_url: ad.content?.link || ad.link_url,
            start_date: ad.startDate ? new Date(ad.startDate).getTime() / 1000 : null,
            end_date: ad.endDate ? new Date(ad.endDate).getTime() / 1000 : null,
            clicks: ad.clicks || 0,
            impressions: ad.impressions || 0,
            weight: ad.weight || 1
        }));
    } catch (e) {
        return DEFAULT_ADS;
    }
}

// 检查广告是否有效
function isAdValid(ad) {
    // status: 1=启用, 0=关闭
    if (ad.status !== 1) return false;
    
    const now = Math.floor(Date.now() / 1000); // 当前时间戳（秒）
    
    // 检查开始时间
    if (ad.start_date && now < ad.start_date) return false;
    
    // 检查结束时间
    if (ad.end_date && now > ad.end_date) return false;
    
    // 检查最大展示次数
    if (ad.max_impressions && ad.impressions >= ad.max_impressions) return false;
    
    return true;
}

// 记录广告曝光（带防重）
async function recordAdImpression(adId) {
    const key = `${adId}_${new Date().toDateString()}`;
    if (recordedImpressions.has(key)) return; // 今天已经记录过了
    
    recordedImpressions.add(key);
    
    try {
        if (typeof MovieAPI !== 'undefined' && MovieAPI.trackAdImpression) {
            await MovieAPI.trackAdImpression(adId);
        }
    } catch (error) {
        console.error('记录广告曝光失败:', error);
    }
}

// 记录广告点击
async function recordAdClick(adId) {
    try {
        if (typeof MovieAPI !== 'undefined' && MovieAPI.trackAdClick) {
            await MovieAPI.trackAdClick(adId);
        }
    } catch (error) {
        console.error('记录广告点击失败:', error);
    }
}

// 按权重选择广告
function selectAdByWeight(ads) {
    if (ads.length === 0) return null;
    if (ads.length === 1) return ads[0];
    
    const totalWeight = ads.reduce((sum, ad) => sum + (ad.weight || 1), 0);
    let random = Math.random() * totalWeight;
    
    for (const ad of ads) {
        random -= (ad.weight || 1);
        if (random <= 0) return ad;
    }
    
    return ads[ads.length - 1];
}

async function renderTopBannerAd() {
    const ads = await fetchAdsFromAPI();
    const bannerAds = ads.filter(a => (a.position === 'header' || a.type === 'banner') && isAdValid(a));
    const container = document.getElementById('topBannerAd');
    if (!container) return;
    
    if (bannerAds.length === 0) {
        container.style.display = 'none';
        return;
    }
    
    // 按权重选择广告
    const ad = selectAdByWeight(bannerAds);
    if (!ad) {
        container.style.display = 'none';
        return;
    }
    
    // 检查是否是外部链接
    const isExternal = ad.link_url && (ad.link_url.startsWith('http') || ad.link_url.startsWith('//'));
    const targetAttr = isExternal ? 'target="_blank" rel="noopener noreferrer"' : '';
    
    // 根据是否有图片选择样式
    if (ad.image_url && ad.image_url.trim() !== '') {
        container.innerHTML = `
            <a href="${ad.link_url || '#'}" ${targetAttr} onclick="recordAdClick(${ad.id})" data-ad-id="${ad.id}" style="display: flex; align-items: center; gap: 15px; padding: 10px 40px 10px 15px; width: 100%;">
                <img src="${ad.image_url}" alt="${ad.title || '广告'}" style="max-height: 50px; border-radius: 4px;">
                <div class="banner-text" style="flex: 1; text-align: left;">
                    <h4 style="color: #ffffff; font-size: 1rem; margin-bottom: 2px;">${ad.title || '广告'}</h4>
                    <p style="color: rgba(255,255,255,0.9); font-size: 0.85rem;">${ad.description || ''}</p>
                </div>
                <span class="banner-btn" style="background: #ffffff; color: #dc2626; padding: 6px 16px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; flex-shrink: 0;">点击查看</span>
            </a>
            <button class="close-btn" onclick="closeBannerAd()">×</button>
        `;
    } else {
        container.innerHTML = `
            <a href="${ad.link_url || '#'}" ${targetAttr} onclick="recordAdClick(${ad.id})" data-ad-id="${ad.id}">
                <span class="banner-icon">🎉</span>
                <div class="banner-text">
                    <h4>${ad.title || '广告'}</h4>
                    <p>${ad.description || ''}</p>
                </div>
                <span class="banner-btn">立即参与</span>
            </a>
            <button class="close-btn" onclick="closeBannerAd()">×</button>
        `;
    }
    container.style.display = 'flex';
    
    // 记录曝光
    recordAdImpression(ad.id);
}

function closeBannerAd() {
    const container = document.getElementById('topBannerAd');
    if (container) {
        container.remove();
        localStorage.setItem('bannerAdClosed', new Date().toDateString());
    }
}

async function renderBottomFloatAd() {
    const ads = await fetchAdsFromAPI();
    const floatAds = ads.filter(a => (a.position === 'float' || a.type === 'floating') && isAdValid(a));
    const container = document.getElementById('bottomFloatAd');
    const contentDiv = document.getElementById('floatAdContent');
    if (!container || !contentDiv) return;
    
    if (floatAds.length === 0) {
        container.style.display = 'none';
        return;
    }
    
    // 按权重选择广告
    const ad = selectAdByWeight(floatAds);
    if (!ad) {
        container.style.display = 'none';
        return;
    }
    
    // 检查是否是外部链接
    const isExternal = ad.link_url && (ad.link_url.startsWith('http') || ad.link_url.startsWith('//'));
    const targetAttr = isExternal ? 'target="_blank" rel="noopener noreferrer"' : '';
    
    contentDiv.innerHTML = `
        <a href="${ad.link_url || '#'}" ${targetAttr} onclick="recordAdClick(${ad.id})" data-ad-id="${ad.id}">
            ${ad.image_url ? `<img src="${ad.image_url}" alt="${ad.title || '广告'}" class="float-img">` : ''}
            <div class="float-content">
                <h4>${ad.title || '广告'}</h4>
                <p>${ad.description || ''}</p>
            </div>
        </a>
    `;
    container.style.display = 'block';
    
    // 记录曝光
    recordAdImpression(ad.id);
}

function closeFloatAd() {
    const container = document.getElementById('bottomFloatAd');
    if (container) {
        container.style.display = 'none';
        localStorage.setItem('floatAdClosed', new Date().toDateString());
    }
}

// 兼容旧版本的函数名
function getAds() {
    return getAdsFromLocalStorage();
}

// 兼容旧版本的点击追踪
function trackAdClick(adId) {
    return recordAdClick(adId);
}

// 兼容旧版本的曝光追踪  
function trackAdImpression(adId) {
    return recordAdImpression(adId);
}

// 在页面加载时初始化广告
document.addEventListener('DOMContentLoaded', () => {
    // 检查是否已关闭
    const bannerClosed = localStorage.getItem('bannerAdClosed') === new Date().toDateString();
    const floatClosed = localStorage.getItem('floatAdClosed') === new Date().toDateString();
    
    if (!bannerClosed) {
        renderTopBannerAd();
    } else {
        // 隐藏静态广告
        const banner = document.getElementById('topBannerAd');
        if (banner) banner.style.display = 'none';
    }
    
    if (!floatClosed) {
        renderBottomFloatAd();
    }
});

// 键盘导航
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        const searchInput = getSearchInput();
        searchInput?.focus();
    }
});
