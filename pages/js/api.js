// ========================================
// Cloudflare Workers API 客户端
// 适配层：将原 localStorage 数据获取改为 API 调用
// ========================================

// ========================================
// API 基础地址配置
// 推荐方案：同域路由 - example.com (Pages) + example.com/api/* (Workers)
// 优势：无跨域、Cookie共享、SEO统一
// ========================================
function getApiBaseUrl() {
  const hostname = window.location.hostname;
  
  // 本地开发
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8787';
  }
  
  // 生产环境：同域路由
  // Cloudflare Workers Routes: example.com/api/*
  // 所有 /api/* 请求自动转发到 Workers
  // 注意：API 端点路径已包含 /api/ 前缀，这里返回空字符串避免双重 /api/api/
  return '';
}

const API_BASE_URL = getApiBaseUrl();

// 暴露到全局，供 admin-api.js 使用
window.API_BASE_URL = API_BASE_URL;

// 缓存配置
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存
let cache = new Map();

// ========================================
// 工具函数
// ========================================

// 生成缓存键
function getCacheKey(url) {
    return `cache_${url}`;
}

// 检查缓存是否有效
function isCacheValid(key) {
    const cached = cache.get(key);
    if (!cached) return false;
    return Date.now() - cached.timestamp < CACHE_DURATION;
}

// 获取缓存数据
function getCachedData(key) {
    const cached = cache.get(key);
    return cached ? cached.data : null;
}

// 设置缓存数据
function setCachedData(key, data) {
    cache.set(key, {
        data: data,
        timestamp: Date.now()
    });
}

// 清除缓存
function clearCache() {
    cache.clear();
}

// API 请求封装
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const cacheKey = getCacheKey(url);
    
    // GET 请求使用缓存
    if (!options.method || options.method === 'GET') {
        if (isCacheValid(cacheKey)) {
            return getCachedData(cacheKey);
        }
    }
    
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // 缓存 GET 请求结果
        if (!options.method || options.method === 'GET') {
            setCachedData(cacheKey, data);
        }
        
        return data;
    } catch (error) {
        console.error('API 请求失败:', error);
        // 返回缓存数据（如果有）
        const cached = getCachedData(cacheKey);
        if (cached) {
            console.log('使用缓存数据');
            return cached;
        }
        throw error;
    }
}

// ========================================
// 电影数据 API
// ========================================

// 获取所有电影列表
async function getMoviesData() {
    try {
        const data = await apiRequest('/api/movies');
        // 后端 paginatedResponse 把数据放在 data.data，兼容 data.movies 旧格式
        return data.data || data.movies || [];
    } catch (error) {
        console.error('获取电影列表失败:', error);
        return [];
    }
}

// 获取单个电影详情
async function getMovieById(id) {
    try {
        const data = await apiRequest(`/api/movies/${id}`);
        return data.data || data.movie || null;
    } catch (error) {
        console.error('获取电影详情失败:', error);
        return null;
    }
}

// 获取电影宣传片（TMDB YouTube trailer）
async function getMovieTrailer(id) {
    try {
        const data = await apiRequest(`/api/movies/${id}/trailer`);
        return data.data?.trailers || [];
    } catch (error) {
        console.error('获取宣传片失败:', error);
        return [];
    }
}

// 获取电影剧照（TMDB backdrops）
async function getMovieImages(id) {
    try {
        const data = await apiRequest(`/api/movies/${id}/images`);
        return data.data?.images || [];
    } catch (error) {
        console.error('获取剧照失败:', error);
        return [];
    }
}

// 搜索电影
async function searchMovies(query) {
    try {
        const data = await apiRequest(`/api/movies/search/suggest?q=${encodeURIComponent(query)}`);
        return data.data || data.movies || [];
    } catch (error) {
        console.error('搜索电影失败:', error);
        return [];
    }
}

// 按分类获取电影
async function getMoviesByCategory(category) {
    try {
        const data = await apiRequest(`/api/movies?category=${encodeURIComponent(category)}`);
        return data.data || data.movies || [];
    } catch (error) {
        console.error('获取分类电影失败:', error);
        return [];
    }
}

// 获取最新电影
async function getLatestMovies(limit = 10) {
    try {
        const data = await apiRequest(`/api/movies/latest?limit=${limit}`);
        // 后端 successResponse 把数据放在 data.data
        return data.data || data.movies || [];
    } catch (error) {
        console.error('获取最新电影失败:', error);
        return [];
    }
}

// ========================================
// 分类 API
// ========================================

// 获取所有分类
async function getCategories() {
    try {
        const data = await apiRequest('/api/categories');
        // 后端 successResponse 把数据放在 data.data
        return data.data || data.categories || [];
    } catch (error) {
        console.error('获取分类失败:', error);
        return [];
    }
}

// ========================================
// 推荐 API
// ========================================

// 获取幻灯片推荐
async function getSliderData() {
    try {
        // 尝试专用 slider 接口，回退到 recommends 接口
        const data = await apiRequest('/api/recommends/slider');
        return data.data || data.recommends || [];
    } catch (error) {
        console.error('获取幻灯片数据失败:', error);
        return [];
    }
}

// 获取轮播推荐
async function getCarouselData() {
    try {
        const data = await apiRequest('/api/recommends/carousel');
        return data.data || data.recommends || [];
    } catch (error) {
        console.error('获取轮播数据失败:', error);
        return [];
    }
}

// 获取首页推荐
async function getHomeRecommends() {
    try {
        // /api/recommends 返回按 position 分组的对象 { slider: [...], carousel: [...] }
        const data = await apiRequest('/api/recommends');
        return data.data || data.recommends || { series: [], movie: [], anime: [], variety: [] };
    } catch (error) {
        console.error('获取首页推荐失败:', error);
        return { series: [], movie: [], anime: [], variety: [] };
    }
}

// ========================================
// 广告 API
// ========================================

// 获取广告列表
async function getAds() {
    try {
        const data = await apiRequest('/api/ads');
        return data.data || data.ads || [];
    } catch (error) {
        console.error('获取广告失败:', error);
        return [];
    }
}

// 获取特定位置广告
async function getAdsByPosition(position) {
    try {
        const data = await apiRequest(`/api/ads?position=${position}`);
        return data.data || data.ads || [];
    } catch (error) {
        console.error('获取广告失败:', error);
        return [];
    }
}

// 记录广告曝光
async function trackAdImpression(adId) {
    try {
        await apiRequest(`/api/ads/${adId}/impression`, { method: 'POST' });
    } catch (error) {
        console.error('记录广告曝光失败:', error);
    }
}

// 记录广告点击
async function trackAdClick(adId) {
    try {
        await apiRequest(`/api/ads/${adId}/click`, { method: 'POST' });
    } catch (error) {
        console.error('记录广告点击失败:', error);
    }
}

// ========================================
// 统计数据 API
// ========================================

// 记录页面访问
async function trackPageView(page) {
    try {
        await apiRequest('/api/admin/statistics/view', {
            method: 'POST',
            body: JSON.stringify({ page })
        });
    } catch (error) {
        console.error('记录页面访问失败:', error);
    }
}

// 记录电影点击
async function trackMovieClick(movieId) {
    try {
        await apiRequest('/api/admin/statistics/click', {
            method: 'POST',
            body: JSON.stringify({ movieId })
        });
    } catch (error) {
        console.error('记录电影点击失败:', error);
    }
}

// ========================================
// 兼容原 app.js 的同步接口
// 使用缓存数据提供同步访问能力
// ========================================

// 同步获取电影数据（从缓存）
function getMoviesDataSync() {
    const cacheKey = getCacheKey(`${API_BASE_URL}/api/movies`);
    const cached = getCachedData(cacheKey);
    return cached?.movies || [];
}

// 同步获取单个电影（从缓存）
function getMovieByIdSync(id) {
    const movies = getMoviesDataSync();
    return movies.find(m => m.id == id) || null;
}

// 预加载数据（在页面加载时调用）
async function preloadData() {
    try {
        // 并行加载核心数据
        await Promise.all([
            getMoviesData(),
            getCategories(),
            getSliderData(),
            getCarouselData()
        ]);
        console.log('数据预加载完成');
    } catch (error) {
        console.error('数据预加载失败:', error);
    }
}

// ========================================
// 配置
// ========================================

// 设置 API 基础地址
function setBaseUrl(url) {
    // 修改全局变量
    Object.defineProperty(window, 'API_BASE_URL', {
        value: url,
        writable: true,
        configurable: true
    });
    // 清除缓存
    clearCache();
}

// 导出 API 客户端
window.MovieAPI = {
    // 配置
    setBaseUrl,
    clearCache,
    
    // 电影数据
    getMoviesData,
    getMovieById,
    getMovieTrailer,
    getMovieImages,
    searchMovies,
    getMoviesByCategory,
    getLatestMovies,
    
    // 分类
    getCategories,
    
    // 推荐
    getSliderData,
    getCarouselData,
    getHomeRecommends,
    
    // 广告
    getAds,
    getAdsByPosition,
    trackAdImpression,
    trackAdClick,
    
    // 统计
    trackPageView,
    trackMovieClick,
    
    // 同步兼容接口
    getMoviesDataSync,
    getMovieByIdSync,
    preloadData
};

// 页面加载时预加载数据
document.addEventListener('DOMContentLoaded', () => {
    preloadData();
});
