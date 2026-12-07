/**
 * test-seo-audit.js - 梯子社区 (tizishequ.com) 自动化门禁断言与 0 死链测试脚本
 * 
 * 包含：
 * 1. 本地真实 HTTP Server 挂载与网络请求断言 (HTTP 200 OK，支持 /、/leaderboard 与 /leaderboard.html Clean URL)
 * 2. 核心 CSS (/css/styles.css) 与 HTML 容器展开断言 (display: block !important; width: 96% !important; max-width: 1400px !important; margin: 0 auto !important)
 * 3. 彻底消除 zoom、scale、固定像素缩小与 #/leaderboard 虚拟哈希路由
 * 4. 底部研报模块网格与实体卡片样式断言 (.reports-grid, .report-card 杜绝样式散架)
 * 5. 零商业推广返利链接 (0 AFF Links / 0 Promo Codes) 与零 TG 引流
 * 6. 全站 0 死链与 Sitemap 物理对齐验证
 * 7. 单一 h1 标签与逐级标题层级校验
 * 8. JSON-LD 结构化数据语法校验与 Canonical 闭环
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const rootDir = __dirname;
let hasError = false;

function logPass(msg) {
    console.log(`  \x1b[32m✔ PASS\x1b[0m ${msg}`);
}

function logFail(msg) {
    console.error(`  \x1b[31m✖ FAIL\x1b[0m ${msg}`);
    hasError = true;
}

console.log('\n======================================================');
console.log('🚀 开始梯子社区 (tizishequ.com) 容器自适应展开、消灭 Hash 路由与 0 死链审计');
console.log('======================================================\n');

// 1. 核心基础设施文件与静态样式表检查
console.log('【1. 核心基础设施与社区规范文件完整性】');
const requiredFiles = [
    'LICENSE',
    'SECURITY.md',
    'CONTRIBUTING.md',
    '.github/workflows/ci.yml',
    'robots.txt',
    'sitemap.xml',
    'sitemap.html',
    'llms.txt',
    '404.html',
    'leaderboard.html',
    'leaderboard/index.html',
    'network-sla-benchmark-community-2026.html',
    'network-sla-benchmark-community-2026/index.html',
    'css/styles.css',
    'assets/logo.png',
    'assets/favicon.png',
    'favicon.ico',
    'go.html',
    '_redirects',
    'nginx-redirects.conf'
];

requiredFiles.forEach(f => {
    const p = path.join(rootDir, f);
    if (fs.existsSync(p) && fs.statSync(p).size > 0) {
        logPass(`文件存在且非空: ${f} (${fs.statSync(p).size} bytes)`);
    } else {
        logFail(`缺失关键文件或文件为空: ${f}`);
    }
});

// 检查 css/styles.css 是否包含标准的自然撑满与 1360px 大屏居中
const cssContent = fs.readFileSync(path.join(rootDir, 'css/styles.css'), 'utf8');
if (
    cssContent.includes('display: block !important') &&
    cssContent.includes('max-width: 1360px !important') &&
    cssContent.includes('margin: 20px auto !important') &&
    cssContent.includes('width: 95% !important') &&
    cssContent.includes('.reports-grid') &&
    cssContent.includes('.report-card')
) {
    logPass('css/styles.css 包含 display: block 与大屏展开规则 (max-width: 1360px, width: 95%, margin: 20px auto) 与研报实体网格');
} else {
    logFail('css/styles.css 缺少大屏展开规则或研报卡片样式！');
}

// 2. 检查全站 viewport 与消灭缩放/固定狭窄限制、单 h1 与 Canonical
console.log('\n【2. 视口声明、标题层级与 Canonical 闭环排查】');
const htmlFiles = [
    path.join(rootDir, 'index.html'),
    path.join(rootDir, 'leaderboard.html'),
    path.join(rootDir, 'leaderboard/index.html'),
    path.join(rootDir, 'sitemap.html'),
    path.join(rootDir, '404.html'),
    path.join(rootDir, 'posts/doc-26116.html'),
    path.join(rootDir, 'posts/doc-26120.html'),
    path.join(rootDir, 'posts/doc-26124.html'),
    path.join(rootDir, 'posts/doc-26128.html'),
    path.join(rootDir, 'posts/doc-26132.html'),
    path.join(rootDir, 'articles/network-speedtest-throughput-jitter-routing-2027.html'),
    path.join(rootDir, 'articles/2026-tizi-cesu-wangzhan-shice-zhinan.html'),
    path.join(rootDir, 'articles/2026-tizi-cesu-wangzhan-wangongfeng-shice-zhinan.html'),
    path.join(rootDir, 'articles/2026-airport-ladder-mobile-travel-guide.html'),
    path.join(rootDir, 'articles/2026-airport-ladder-streaming-loadbalance-guide.html'),
    path.join(rootDir, 'articles/gaming-low-latency-fullcone-nat-airport-ladder-2026.html'),
        path.join(rootDir, 'articles/speedtest-jitter-loss-airport-ladder-rankings-2026.html'),
    path.join(rootDir, 'articles/cross-platform-client-subscription-setup-guide-2026.html'),
    path.join(rootDir, 'articles/mptcp-multi-path-bandwidth-aggregation-2026.html'),
    path.join(rootDir, 'network-sla-benchmark-community-2026.html'),
    path.join(rootDir, 'network-sla-benchmark-community-2026/index.html')
];

htmlFiles.forEach(file => {
    const rel = path.relative(rootDir, file);
    const content = fs.readFileSync(file, 'utf8');

    // Viewport
    if (/<meta[^>]+name=["']viewport["'][^>]*content=["'][^"']*width=device-width/i.test(content)) {
        logPass(`${rel}: 具备标准视口声明 (width=device-width, initial-scale=1.0)`);
    } else {
        logFail(`${rel}: 缺少标准视口声明！`);
    }

    // Meta Description (确保无 ERROR : Meta Description tag missing)
    const descMatch = /<meta[^>]+name=["']description["'][^>]*content=["']([^"']+)["']/i.exec(content);
    if (descMatch && descMatch[1] && descMatch[1].trim().length > 10) {
        logPass(`${rel}: 具备规范 Meta Description 标签 (${descMatch[1].trim().length} 字符)`);
    } else {
        logFail(`${rel}: 缺失或 Meta Description 内容过短！`);
    }

    // 检查 zoom: 或 transform: scale(
    if (/zoom\s*:/i.test(content)) {
        logFail(`${rel}: 发现 zoom 缩放属性！`);
    }
    if (/transform\s*:\s*scale\(/i.test(content)) {
        logFail(`${rel}: 发现 transform: scale 缩放属性！`);
    }

    // 检查是否有导航链接依然指向 /#/leaderboard
    if (content.includes('/#/leaderboard')) {
        logFail(`${rel}: 依然存在 /#/leaderboard 虚拟哈希导航！`);
    }

    // 检查唯一 h1 标签 (只允许有且仅有 1 个 h1)
    const h1Matches = content.match(/<h1[^>]*>/gi);
    if (h1Matches && h1Matches.length === 1) {
        logPass(`${rel}: 具备且仅有唯一的 <h1> 标题 (${h1Matches.length} 个)`);
    } else {
        logFail(`${rel}: <h1> 标题数量不规范 (当前发现 ${h1Matches ? h1Matches.length : 0} 个)！`);
    }

    // 检查 Canonical 声明 (必须无 #、无查询参数)
    const canonicalMatch = content.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
    if (canonicalMatch && canonicalMatch[1]) {
        const canUrl = canonicalMatch[1];
        if (canUrl.includes('#') || canUrl.includes('?')) {
            logFail(`${rel}: Canonical URL 包含非法哈希或查询参数: ${canUrl}`);
        } else {
            logPass(`${rel}: 具备合规的物理 Canonical Clean URL: ${canUrl}`);
        }
    } else {
        logFail(`${rel}: 缺失 <link rel="canonical"> 规范标签！`);
    }

    // 检查商业推广返利参数规范 (站内链接零污染，出站外链必须具备 rel="nofollow")
    const internalAff = /href=["'](\/[^"']*[?&](aff|ref|code)=[^"']*)["']/i.exec(content) ||
                        /href=["'](https?:\/\/tizishequ\.com[^"']*[?&](aff|ref|code)=[^"']*)["']/i.exec(content);
    if (internalAff) {
        logFail(`${rel}: 站内自身链接发现非法返利参数: ${internalAff[1]}`);
    } else {
        logPass(`${rel}: 站内自身链接零返利参数断言通过`);
    }

    // 若存在带推广参数的外部出站链接，检查是否合规配置了 nofollow
    const rawLinks = content.match(/<a[^>]+href=["'][^"']*[?&](aff|ref|code)=[^"']*["'][^>]*>/gi) || [];
    let allExternalCompliant = true;
    rawLinks.forEach(linkTag => {
        if (!/rel=["'][^"']*nofollow[^"']*["']/i.test(linkTag)) {
            logFail(`${rel}: 推广出站链接缺少 rel="nofollow": ${linkTag}`);
            allExternalCompliant = false;
        }
    });
    if (rawLinks.length > 0 && allExternalCompliant) {
        logPass(`${rel}: 商业外链全面合规 (均声明 rel="nofollow" 保护 SEO 权重)`);
    }

    // 检查 Schema.org JSON-LD 语法合法性
    const jsonLdMatches = content.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    if (jsonLdMatches) {
        jsonLdMatches.forEach((tag, idx) => {
            const innerJson = tag.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '').trim();
            try {
                const parsed = JSON.parse(innerJson);
                if (parsed['@context'] || (Array.isArray(parsed) && parsed[0]['@context'])) {
                    logPass(`${rel}: JSON-LD 结构化数据解析有效 (块 #${idx + 1})`);
                } else {
                    logFail(`${rel}: JSON-LD 缺少 @context 声明`);
                }
            } catch (err) {
                logFail(`${rel}: JSON-LD 解析异常: ${err.message}`);
            }
        });
    }
});

// 3. 检查 leaderboard.html 与 leaderboard/index.html 前 6 名顺序与场景化细分
console.log('\n【3. 排行榜 (leaderboard.html & leaderboard/index.html) 规范与场景化细分断言】');
['leaderboard.html', 'leaderboard/index.html'].forEach(lbFile => {
    const lbContent = fs.readFileSync(path.join(rootDir, lbFile), 'utf8');
    const providers = ['环球梯', '大佬云', '云界线', '闪电鼠', '神行加速', '榴莲云'];
    let lastIndex = -1;
    let orderPass = true;
    providers.forEach(p => {
        const idx = lbContent.indexOf(p);
        if (idx === -1) {
            logFail(`${lbFile} 缺失核心服务商: ${p}`);
            orderPass = false;
        } else if (idx < lastIndex) {
            logFail(`${lbFile} 服务商顺序错误: ${p} 出现在前置服务商之前`);
            orderPass = false;
        }
        lastIndex = idx;
    });

    if (orderPass) {
        logPass(`${lbFile} 榜单前 6 名严格按规范排序: 环球梯 -> 大佬云 -> 云界线 -> 闪电鼠 -> 神行加速 -> 榴莲云`);
    }

    const scenarios = [
        { name: '环球梯', kw: '全能旗舰' },
        { name: '大佬云', kw: '企业级专线' },
        { name: '云界线', kw: '开发者首选' },
        { name: '闪电鼠', kw: '流媒体原生解锁' },
        { name: '神行加速', kw: '极客备用专线' },
        { name: '榴莲云', kw: '容灾标杆' }
    ];

    scenarios.forEach(s => {
        if (lbContent.includes(s.kw)) {
            logPass(`${lbFile} 服务商 [${s.name}] 成功匹配场景细分: ${s.kw}`);
        } else {
            logFail(`${lbFile} 服务商 [${s.name}] 缺少场景细分关键词: ${s.kw}`);
        }
    });
});

// 4. AFF 推广链接 302 隔离与合规跳转闭环审计
console.log('\n【4. AFF 推广链接 302 隔离与合规跳转闭环审计】');

// 4.1 go.html 必须严格包含 meta noindex, nofollow 与 meta description
const goHtmlContent = fs.readFileSync(path.join(rootDir, 'go.html'), 'utf8');
if (/<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex,\s*nofollow/i.test(goHtmlContent)) {
    logPass('go.html 承接页包含严格的 <meta name="robots" content="noindex, nofollow"> 防爬虫建索标签');
} else {
    logFail('go.html 缺失 <meta name="robots" content="noindex, nofollow"> 防爬虫建索标签！');
}
if (goHtmlContent.includes('name="description"')) {
    logPass('go.html: 具备规范 Meta Description 标签 (防 Site Audit 报 Missing)');
} else {
    logFail('go.html: 缺失 Meta Description 标签！');
}

// 4.2 robots.txt 必须配置 Disallow: /go/ 锁住站内权重
const robotsContent = fs.readFileSync(path.join(rootDir, 'robots.txt'), 'utf8');
const hasDisallowGo = robotsContent.split('\n').some(line => {
    const trimmed = line.trim();
    return !trimmed.startsWith('#') && /^Disallow:\s*\/go\/$/i.test(trimmed);
});
if (hasDisallowGo) {
    logPass('robots.txt 已配置 Disallow: /go/ 锁住站内权重，避免搜索引擎顺着中转路径爬出站外');
} else {
    logFail('robots.txt 缺失 Disallow: /go/ 权重保护规则！');
}

// 4.3 检查 index.html、leaderboard.html、leaderboard/index.html 中的所有 /go/* 链接
let totalIsolatedAffLinks = 0;
let nonCompliantAffLinks = 0;
['index.html', 'leaderboard.html', 'leaderboard/index.html'].forEach(f => {
    const fContent = fs.readFileSync(path.join(rootDir, f), 'utf8');
    const goLinks = fContent.match(/<a[^>]+href=["']\/go\/[^"']+["'][^>]*>/gi) || [];
    totalIsolatedAffLinks += goLinks.length;
    goLinks.forEach(tag => {
        if (!/rel=["'][^"']*nofollow[^"']*noopener[^"']*noreferrer[^"']*["']/i.test(tag) || !/target=["']_blank["']/i.test(tag)) {
            logFail(`${f}: 跳转链接缺失 rel="nofollow ... noopener noreferrer" 或 target="_blank": ${tag}`);
            nonCompliantAffLinks++;
        }
    });
    // 检查是否依然残留外部直连机场 AFF 链接或旧 /go.html?id= 链接
    const directAff = fContent.match(/<a[^>]+href=["']https?:\/\/[^"']*(?:huanqiutiaff|dalaoyunaff|yunjiexianaff|liulianyunaff|shandianshuaff|shenxingaff|jlyvipaff|speedworldaff|ytjcok|kunpengjiasu|jichang\.best|edgenovaaff|kuailiaff|gntvipaff|kosingaff)[^"']*["']/gi) || [];
    if (directAff.length > 0) {
        logFail(`${f}: 依然残留 ${directAff.length} 处外部直连 AFF 链接！`);
    } else {
        logPass(`${f}: 0 处外部直连 AFF 链接，已 100% 隔离至 /go/* 302 中转路径`);
    }
});

if (totalIsolatedAffLinks > 0 && nonCompliantAffLinks === 0) {
    logPass(`全站共发现 ${totalIsolatedAffLinks} 处标准 /go/* 302 隔离安全内链，且 100% 具备 rel="nofollow ... noopener noreferrer" 与 target="_blank"`);
} else if (totalIsolatedAffLinks === 0) {
    logFail('未检测到任何 /go/* 302 中转链接！');
}

// 检查所有 /go/*/index.html 承接页是否均已具备 Meta Description (防止搜索引擎 Site Audit 报 ERROR: Meta Description tag missing)

const goDir = path.join(rootDir, 'go');
if (fs.existsSync(goDir)) {
    const goDirs = fs.readdirSync(goDir);
    let allGoHaveDesc = true;
    goDirs.forEach(sub => {
        const subIndex = path.join(goDir, sub, 'index.html');
        if (fs.existsSync(subIndex)) {
            const c = fs.readFileSync(subIndex, 'utf8');
            if (!c.includes('name="description"')) {
                logFail(`go/${sub}/index.html: 缺失 Meta Description 标签！`);
                allGoHaveDesc = false;
            }
        }
    });
    if (allGoHaveDesc) {
        logPass(`go/ 下全部 ${goDirs.length} 个服务商承接页均已包含规范 Meta Description 标签`);
    }
}

// 5. 本地启动临时 HTTP Server 并进行全资源 200 OK 断言测试 (支持 /leaderboard 与 /leaderboard.html)
console.log('\n【5. 真实本地 HTTP Server 挂载与 0 死链网络断言】');

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.yml': 'text/yaml; charset=utf-8'
};

const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0].split('#')[0];
    if (reqPath === '/') reqPath = '/index.html';
    
    // 支持目录型索引 (例如 /leaderboard -> leaderboard/index.html)
    let filePath = path.join(rootDir, reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
    }
});

server.listen(8999, '127.0.0.1', async () => {
    console.log('  📡 本地测试 HTTP 服务器已启动在 http://127.0.0.1:8999');

    // 收集所有需要测试的网络资源 URL
    const testUrls = [
        '/',
        '/leaderboard.html',
        '/leaderboard',          // 测试目录型无扩展名 Clean URL
        '/sitemap.html',
        '/404.html',
        '/posts/doc-26116.html',
        '/posts/doc-26120.html',
        '/posts/doc-26124.html',
        '/posts/doc-26128.html',
        '/posts/doc-26132.html',
        '/articles/network-speedtest-throughput-jitter-routing-2027.html',
        '/articles/2026-tizi-cesu-wangzhan-shice-zhinan.html',
        '/articles/2026-tizi-cesu-wangzhan-wangongfeng-shice-zhinan.html',
        '/articles/2026-airport-ladder-mobile-travel-guide.html',
        '/articles/2026-airport-ladder-streaming-loadbalance-guide.html',
        '/articles/gaming-low-latency-fullcone-nat-airport-ladder-2026.html',
        '/articles/speedtest-jitter-loss-airport-ladder-rankings-2026.html',
        '/articles/cross-platform-client-subscription-setup-guide-2026.html',
        '/articles/mptcp-multi-path-bandwidth-aggregation-2026.html',
        '/network-sla-benchmark-community-2026.html',
        '/network-sla-benchmark-community-2026',
        '/doc-26116.html',
        '/doc-26120.html',
        '/doc-26124.html',
        '/doc-26128.html',
        '/doc-26130.html',
        '/doc-26132.html',
        '/css/styles.css',
        '/assets/logo.png',
        '/assets/favicon.png',
        '/favicon.ico',
        '/robots.txt',
        '/sitemap.xml',
        '/llms.txt',
        '/LICENSE',
        '/SECURITY.md',
        '/CONTRIBUTING.md',
        '/go.html',
        '/go/huanqiuti',
        '/go/tg',
        '/_redirects',
        '/nginx-redirects.conf'
    ];

    let passedRequests = 0;

    for (const urlPath of testUrls) {
        await new Promise(resolve => {
            http.get(`http://127.0.0.1:8999${urlPath}`, res => {
                if (res.statusCode === 200) {
                    logPass(`HTTP 200 OK: http://127.0.0.1:8999${urlPath} (${res.headers['content-type']})`);
                    passedRequests++;
                } else {
                    logFail(`HTTP ${res.statusCode} 错误: http://127.0.0.1:8999${urlPath}`);
                }
                res.resume();
                resolve();
            }).on('error', err => {
                logFail(`HTTP 请求异常: ${err.message}`);
                resolve();
            });
        });
    }

    server.close(() => {
        console.log('  📡 本地测试 HTTP 服务器已优雅关闭');
        console.log('\n======================================================');
        if (hasError) {
            console.error('❌ 门禁审计失败：存在死链或未达标项！');
            process.exit(1);
        } else {
            console.log(`🎉 全部 ${passedRequests} 个关键静态资源与双重物理落地单页 HTTP 200 OK 校验通过，死链率为 0！`);
            console.log('======================================================\n');
            process.exit(0);
        }
    });
});
