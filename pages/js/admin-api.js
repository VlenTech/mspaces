/**
 * 管理后台 API 客户端
 * 用于 admin.html 和 admin-dashboard.html
 */

const ADMIN_API_BASE_URL = window.API_BASE_URL || 'http://localhost:8787';

// 获取存储的 token
function getAdminToken() {
    return sessionStorage.getItem('adminToken');
}

// 设置 token
function setAdminToken(token) {
    sessionStorage.setItem('adminToken', token);
}

// 清除 token
function clearAdminToken() {
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminLoggedIn');
}

// 检查是否已登录
function isAdminLoggedIn() {
    return !!getAdminToken();
}

// 通用请求封装
async function adminApiRequest(endpoint, options = {}) {
    const url = `${ADMIN_API_BASE_URL}${endpoint}`;
    const token = getAdminToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    
    try {
        const response = await fetch(url, { ...defaultOptions, ...options });
        
        if (response.status === 401) {
            clearAdminToken();
            window.location.href = 'admin.html';
            return null;
        }
        
        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: '请求失败' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==================== 认证 API ====================

// 管理员登录
async function adminLogin(username, password) {
    const result = await adminApiRequest('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
    
    if (result && result.token) {
        setAdminToken(result.token);
        sessionStorage.setItem('adminLoggedIn', 'true');
    }
    
    return result;
}

// 登出
function adminLogout() {
    clearAdminToken();
    window.location.href = 'admin.html';
}

// ==================== 电影管理 API ====================

// 获取所有电影
async function getMovies() {
    const result = await adminApiRequest('/api/admin/movies');
    return result?.data || [];
}

// 获取单部电影
async function getMovieById(id) {
    const result = await adminApiRequest(`/api/admin/movies/${id}`);
    return result?.data;
}

// 添加电影
async function addMovie(movie) {
    const result = await adminApiRequest('/api/admin/movies', {
        method: 'POST',
        body: JSON.stringify(movie)
    });
    return result?.data;
}

// 更新电影
async function updateMovie(id, movie) {
    const result = await adminApiRequest(`/api/admin/movies/${id}`, {
        method: 'PUT',
        body: JSON.stringify(movie)
    });
    return result?.data;
}

// 删除电影
async function deleteMovie(id) {
    await adminApiRequest(`/api/admin/movies/${id}`, {
        method: 'DELETE'
    });
    return true;
}

// 批量删除电影
async function batchDeleteMovies(ids) {
    await adminApiRequest('/api/admin/movies/batch', {
        method: 'DELETE',
        body: JSON.stringify({ ids })
    });
    return true;
}

// 批量更新分类
async function batchUpdateCategory(ids, category) {
    await adminApiRequest('/api/admin/movies/category', {
        method: 'PUT',
        body: JSON.stringify({ ids, category })
    });
    return true;
}

// 导入电影
async function importMovies(movies) {
    const result = await adminApiRequest('/api/admin/movies/import', {
        method: 'POST',
        body: JSON.stringify({ movies })
    });
    return result?.data;
}

// ==================== 分类管理 API ====================

// 获取所有分类
async function getCategories() {
    const result = await adminApiRequest('/api/admin/categories');
    return result?.data || [];
}

// 添加分类
async function addCategory(category) {
    const result = await adminApiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify(category)
    });
    return result?.data;
}

// 更新分类
async function updateCategory(id, category) {
    const result = await adminApiRequest(`/api/admin/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(category)
    });
    return result?.data;
}

// 删除分类
async function deleteCategory(id) {
    await adminApiRequest(`/api/admin/categories/${id}`, {
        method: 'DELETE'
    });
    return true;
}

// ==================== 推荐管理 API ====================

// 获取推荐设置
async function getRecommends() {
    const result = await adminApiRequest('/api/admin/recommends');
    return result?.data || [];
}

// 更新推荐
async function updateRecommends(recommends) {
    const result = await adminApiRequest('/api/admin/recommends', {
        method: 'PUT',
        body: JSON.stringify(recommends)
    });
    return result?.data;
}

// ==================== 广告管理 API ====================

// 获取所有广告
async function getAds() {
    const result = await adminApiRequest('/api/admin/ads');
    return result?.data || [];
}

// 添加广告
async function addAd(ad) {
    const result = await adminApiRequest('/api/admin/ads', {
        method: 'POST',
        body: JSON.stringify(ad)
    });
    return result?.data;
}

// 更新广告
async function updateAd(id, ad) {
    const result = await adminApiRequest(`/api/admin/ads/${id}`, {
        method: 'PUT',
        body: JSON.stringify(ad)
    });
    return result?.data;
}

// 删除广告
async function deleteAd(id) {
    await adminApiRequest(`/api/admin/ads/${id}`, {
        method: 'DELETE'
    });
    return true;
}

// ==================== 联盟链接 API ====================

// 获取所有联盟链接
async function getAffiliates() {
    const result = await adminApiRequest('/api/admin/affiliates');
    return result?.data || [];
}

// 添加联盟链接
async function addAffiliate(affiliate) {
    const result = await adminApiRequest('/api/admin/affiliates', {
        method: 'POST',
        body: JSON.stringify(affiliate)
    });
    return result?.data;
}

// 更新联盟链接
async function updateAffiliate(id, affiliate) {
    const result = await adminApiRequest(`/api/admin/affiliates/${id}`, {
        method: 'PUT',
        body: JSON.stringify(affiliate)
    });
    return result?.data;
}

// 删除联盟链接
async function deleteAffiliate(id) {
    await adminApiRequest(`/api/admin/affiliates/${id}`, {
        method: 'DELETE'
    });
    return true;
}

// ==================== 友情链接 API ====================

// 获取所有友情链接
async function getLinks() {
    const result = await adminApiRequest('/api/admin/links');
    return result?.data || [];
}

// 添加友情链接
async function addLink(link) {
    const result = await adminApiRequest('/api/admin/links', {
        method: 'POST',
        body: JSON.stringify(link)
    });
    return result?.data;
}

// 更新友情链接
async function updateLink(id, link) {
    const result = await adminApiRequest(`/api/admin/links/${id}`, {
        method: 'PUT',
        body: JSON.stringify(link)
    });
    return result?.data;
}

// 删除友情链接
async function deleteLink(id) {
    await adminApiRequest(`/api/admin/links/${id}`, {
        method: 'DELETE'
    });
    return true;
}

// ==================== 统计数据 API ====================

// 获取统计数据
async function getStatistics() {
    const result = await adminApiRequest('/api/admin/statistics');
    return result?.data;
}

// 获取访问统计
async function getVisitStats() {
    const result = await adminApiRequest('/api/admin/statistics/visits');
    return result?.data;
}

// 获取搜索统计
async function getSearchStats() {
    const result = await adminApiRequest('/api/admin/statistics/searches');
    return result?.data;
}

// 获取点击统计
async function getClickStats() {
    const result = await adminApiRequest('/api/admin/statistics/clicks');
    return result?.data;
}

// ==================== 文件上传 API ====================

// 上传图片
async function uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const url = `${ADMIN_API_BASE_URL}/api/admin/upload`;
    const token = getAdminToken();
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: formData
    });
    
    if (!response.ok) {
        throw new Error('上传失败');
    }
    
    return await response.json();
}

// 导出为全局变量供旧代码使用
window.AdminAPI = {
    login: adminLogin,
    logout: adminLogout,
    isLoggedIn: isAdminLoggedIn,
    getToken: getAdminToken,
    
    // 电影
    getMovies,
    getMovieById,
    addMovie,
    updateMovie,
    deleteMovie,
    batchDeleteMovies,
    batchUpdateCategory,
    importMovies,
    
    // 分类
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    
    // 推荐
    getRecommends,
    updateRecommends,
    
    // 广告
    getAds,
    addAd,
    updateAd,
    deleteAd,
    
    // 联盟链接
    getAffiliates,
    addAffiliate,
    updateAffiliate,
    deleteAffiliate,
    
    // 友情链接
    getLinks,
    addLink,
    updateLink,
    deleteLink,
    
    // 统计
    getStatistics,
    getVisitStats,
    getSearchStats,
    getClickStats,
    
    // 上传
    uploadImage
};
