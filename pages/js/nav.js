// 电影空间 - 共享顶部导航组件
const navHTML = `
    <!-- 顶部导航 -->
    <div class="top-nav-bar">
        <div class="container">
            <div class="top-nav-content">
                <div class="logo" style="display: flex; align-items: center; gap: 8px; cursor: default;">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2">
                        <rect x="2" y="2" width="20" height="20" rx="2.18"></rect>
                        <line x1="7" y1="2" x2="7" y2="22"></line>
                        <line x1="17" y1="2" x2="17" y2="22"></line>
                        <line x1="2" y1="12" x2="22" y2="12"></line>
                        <line x1="2" y1="7" x2="7" y2="7"></line>
                        <line x1="2" y1="17" x2="7" y2="17"></line>
                        <line x1="17" y1="17" x2="22" y2="17"></line>
                        <line x1="17" y1="7" x2="22" y2="7"></line>
                    </svg>
                    <img src="images/logo.png" alt="Logo" style="height: 28px; width: auto; user-select: none;" onerror="this.style.display='none'">
                </div>
                <nav class="main-nav">
                    <div class="nav-section">
                        <a href="index.html" class="nav-link">首页</a>
                    </div>
                    <div class="nav-section">
                        <a href="category.html?type=电影" class="nav-link">电影</a>
                        <a href="category.html?type=国剧" class="nav-link">电视剧</a>
                        <a href="category.html?type=动漫" class="nav-link">动漫</a>
                        <a href="category.html?type=短剧" class="nav-link">短剧</a>
                        <a href="category.html?type=综艺" class="nav-link">综艺</a>
                        <a href="category.html?type=纪录片" class="nav-link">纪录片</a>
                        <a href="showall.html" class="nav-link">更多...</a>
                    </div>
                    <div class="nav-section">
                        <a href="latest50.html" class="nav-link">最新50部</a>
                    </div>
                </nav>
                <div class="search-box">
                    <input type="text" id="searchInput" placeholder="搜索电影、电视剧...">
                    <button id="searchBtn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.3-4.3"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- 移动端底部导航 -->
    <nav class="mobile-bottom-nav">
        <a href="index.html" class="mobile-nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>首页</span>
        </a>
        <a href="category.html?type=电影" class="mobile-nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect>
                <line x1="7" y1="2" x2="7" y2="22"></line>
                <line x1="17" y1="2" x2="17" y2="22"></line>
            </svg>
            <span>电影</span>
        </a>
        <a href="category.html?type=国剧" class="mobile-nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m15 2 6 6v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8z"></path>
                <path d="M15 2v6h6"></path>
            </svg>
            <span>剧集</span>
        </a>
        <a href="category.html?type=动漫" class="mobile-nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
            <span>动漫</span>
        </a>
        <a href="category.html?type=综艺" class="mobile-nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="10 8 16 12 10 16 10 8"></polygon>
            </svg>
            <span>综艺</span>
        </a>
    </nav>
`;

// 搜索功能
function performSearch() {
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        window.location.href = `showall.html?search=${encodeURIComponent(query)}`;
    }
}

// 初始化导航
function initNav() {
    // 插入导航 HTML
    document.body.insertAdjacentHTML('afterbegin', navHTML);
    
    // 绑定搜索事件
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    // 高亮当前页面导航项
    highlightCurrentNav();
}

// 高亮当前页面的导航项
function highlightCurrentNav() {
    const navLinks = document.querySelectorAll('.top-nav-bar .nav-link');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (!href) return;
        
        // 获取当前页面完整URL（去掉hash）
        const currentUrl = window.location.href.split('#')[0];
        // 构建链接的完整URL
        const linkUrl = new URL(href, window.location.href).href;
        
        // 精确匹配
        if (currentUrl === linkUrl) {
            link.classList.add('active');
        }
    });
    
    // 特殊处理：如果在 category.html 但没有匹配到任何带参数的链接
    // 则高亮"更多..."链接
    if (currentPage === 'category.html') {
        const hasActiveLink = document.querySelector('.top-nav-bar .nav-link.active');
        if (!hasActiveLink) {
            const moreLink = document.querySelector('.top-nav-bar .nav-link[href="showall.html"]');
            if (moreLink) {
                moreLink.classList.add('active');
            }
        }
    }
    
    // 处理移动端导航
    const mobileNavItems = document.querySelectorAll('.mobile-bottom-nav .mobile-nav-item');
    mobileNavItems.forEach(item => {
        item.classList.remove('active');
        const href = item.getAttribute('href');
        if (href) {
            const itemPage = href.split('?')[0];
            if (currentPage === itemPage || currentPage.endsWith(itemPage)) {
                item.classList.add('active');
            }
        }
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initNav);
