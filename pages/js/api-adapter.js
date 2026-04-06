// ========================================
// API 适配层 - 覆盖 app.js 中的 localStorage 数据获取
// 在 api.js 之后、app.js 之前加载
// ========================================

// 全局数据存储
let _moviesData = [];
let _sliderData = [];
let _carouselData = [];
let _adsData = [];
let _recommendData = {};
let _dataLoaded = false;

// ========================================
// 数据加载函数
// ========================================

// 从 API 加载所有数据
async function loadAllDataFromAPI() {
    if (_dataLoaded) return;
    
    try {
        console.log('正在从 API 加载数据...');
        
        // 并行加载核心数据
        const [movies, slider, carousel, ads] = await Promise.all([
            MovieAPI.getMoviesData(),
            MovieAPI.getSliderData(),
            MovieAPI.getCarouselData(),
            MovieAPI.getAds()
        ]);
        
        // API 失败时降级：优先用 DEFAULT_MOVIES（若已定义），否则用空数组
        _moviesData = movies.length > 0 ? movies : (typeof DEFAULT_MOVIES !== 'undefined' ? DEFAULT_MOVIES : []);
        _sliderData = slider;
        _carouselData = carousel;
        _adsData = ads;
        
        // 构建推荐数据
        _recommendData = buildRecommendData(_moviesData);
        
        _dataLoaded = true;
        console.log('API 数据加载完成:', _moviesData.length, '部电影');
        
        // 触发数据加载完成事件
        window.dispatchEvent(new CustomEvent('apiDataLoaded'));
    } catch (error) {
        console.error('API 数据加载失败，使用默认数据:', error);
        _moviesData = typeof DEFAULT_MOVIES !== 'undefined' ? DEFAULT_MOVIES : [];
        _dataLoaded = true;
    }
}

// 构建推荐数据
function buildRecommendData(movies) {
    const series = movies.filter(m => m.category === '国剧').slice(0, 8);
    const movie = movies.filter(m => m.category && (m.category.includes('片') || m.category === '电影')).slice(0, 8);
    const anime = movies.filter(m => m.category === '动漫' || m.category === '动画片').slice(0, 8);
    const variety = movies.filter(m => m.category === '综艺').slice(0, 8);
    
    return { series, movie, anime, variety };
}

// ========================================
// 覆盖 app.js 中的函数
// ========================================

// 覆盖 getMoviesData 函数
const originalGetMoviesData = window.getMoviesData;
window.getMoviesData = function() {
    if (_dataLoaded && _moviesData.length > 0) {
        return _moviesData;
    }
    // 如果数据还没加载完，返回默认数据
    return typeof DEFAULT_MOVIES !== 'undefined' ? DEFAULT_MOVIES : [];
};

// 覆盖 getSliderData 函数
const originalGetSliderData = window.getSliderData;
window.getSliderData = function() {
    if (_dataLoaded && _sliderData.length > 0) {
        return _sliderData;
    }
    return null; // 返回 null 让 app.js 使用默认数据
};

// 覆盖 getCarouselData 函数
const originalGetCarouselData = window.getCarouselData;
window.getCarouselData = function() {
    if (_dataLoaded && _carouselData.length > 0) {
        return _carouselData;
    }
    return null;
};

// 覆盖 getAds 函数
const originalGetAds = window.getAds;
window.getAds = function() {
    if (_dataLoaded && _adsData.length > 0) {
        return _adsData;
    }
    // 返回默认广告
    return typeof DEFAULT_ADS !== 'undefined' ? DEFAULT_ADS : [];
};

// ========================================
// 页面加载时自动加载数据
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // 等待 MovieAPI 可用
    if (typeof MovieAPI !== 'undefined') {
        loadAllDataFromAPI().then(() => {
            // 数据加载完成后，刷新页面内容
            if (typeof refreshMoviesData === 'function') {
                refreshMoviesData();
            }
            if (typeof loadContent === 'function') {
                loadContent();
            }
            if (typeof renderHotSlider === 'function') {
                renderHotSlider();
            }
            if (typeof renderHotCarousel === 'function') {
                renderHotCarousel();
            }
        });
    }
});

// 导出适配器
window.APIAdapter = {
    loadAllDataFromAPI,
    getMoviesData: () => _moviesData,
    getSliderData: () => _sliderData,
    getCarouselData: () => _carouselData,
    getAdsData: () => _adsData,
    isDataLoaded: () => _dataLoaded
};
