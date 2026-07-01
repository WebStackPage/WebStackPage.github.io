#!/usr/bin/env node
/**
 * build-data.js
 * Merges individual JSON files from content/sites/ into data/sites.json
 * Also reads content/categories.json for category structure
 *
 * Usage: node build-data.js
 */
const fs = require('fs');
const path = require('path');

const BASE = path.resolve(__dirname, '..');
const SITES_DIR = path.join(BASE, 'content', 'sites');
const CAT_FILE = path.join(BASE, 'content', 'categories.json');
const OUTPUT_FILE = path.join(BASE, 'data', 'sites.json');

// Category order and hierarchy (mirrors nav-render.js)
const CATEGORY_ORDER = [
  '常用推荐', '社区资讯',
  '发现产品', '界面灵感', '网页灵感',
  '图标素材', 'LOGO设计', '平面素材', 'UI资源', 'Sketch资源', '字体资源', 'Mockup', '摄影图库', 'PPT资源',
  '图形创意', '界面设计', '交互动效', '在线配色', '在线工具', 'Chrome插件',
  '设计规范', '视频教程', '设计文章', '设计电台', '交互设计',
  'UED团队'
];

const PARENT_GROUPS = {
  '发现产品': '灵感采集', '界面灵感': '灵感采集', '网页灵感': '灵感采集',
  '图标素材': '素材资源', 'LOGO设计': '素材资源', '平面素材': '素材资源',
  'UI资源': '素材资源', 'Sketch资源': '素材资源', '字体资源': '素材资源',
  'Mockup': '素材资源', '摄影图库': '素材资源', 'PPT资源': '素材资源',
  '图形创意': '常用工具', '界面设计': '常用工具', '交互动效': '常用工具',
  '在线配色': '常用工具', '在线工具': '常用工具', 'Chrome插件': '常用工具',
  '设计规范': '学习教程', '视频教程': '学习教程', '设计文章': '学习教程',
  '设计电台': '学习教程', '交互设计': '学习教程'
};

const PARENT_ICONS = {
  '常用推荐': 'linecons-star',
  '社区资讯': 'linecons-doc',
  '灵感采集': 'linecons-lightbulb',
  '素材资源': 'linecons-thumbs-up',
  '常用工具': 'linecons-diamond',
  '学习教程': 'linecons-pencil',
  'UED团队': 'linecons-user'
};

function main() {
  // Ensure output directory exists
  const outputDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Read all site JSON files
  const files = fs.readdirSync(SITES_DIR).filter(f => f.endsWith('.json'));
  console.log(`Found ${files.length} site files`);

  const sites = [];
  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(SITES_DIR, file), 'utf-8');
      const data = JSON.parse(content);
      sites.push({
        name: data.name || '',
        url: data.url || '',
        description: data.description || '',
        logo: data.logo || '',
        category: data.category || '常用推荐'
      });
    } catch (err) {
      console.error(`Error reading ${file}:`, err.message);
    }
  }

  // Sort sites by category order, then by name
  sites.sort((a, b) => {
    const catA = CATEGORY_ORDER.indexOf(a.category);
    const catB = CATEGORY_ORDER.indexOf(b.category);
    if (catA !== catB) return catA - catB;
    return a.name.localeCompare(b.name, 'zh');
  });

  // Read categories config if it exists
  let categories = [];
  let parentGroups = [];
  if (fs.existsSync(CAT_FILE)) {
    try {
      const catData = JSON.parse(fs.readFileSync(CAT_FILE, 'utf-8'));
      categories = catData.categories || [];
      parentGroups = catData.parent_groups || [];
    } catch (err) {
      console.error('Error reading categories.json:', err.message);
    }
  }

  // Build categories from static config if not in file
  if (categories.length === 0) {
    for (let i = 0; i < CATEGORY_ORDER.length; i++) {
      const cat = CATEGORY_ORDER[i];
      const parent = PARENT_GROUPS[cat] || null;
      const icon = parent ? null : (PARENT_ICONS[cat] || null);
      categories.push({ name: cat, parent, icon, order: i + 1 });
    }
  }

  if (parentGroups.length === 0) {
    const seen = new Set();
    for (const cat of CATEGORY_ORDER) {
      const parent = PARENT_GROUPS[cat];
      if (parent && !seen.has(parent)) {
        seen.add(parent);
        parentGroups.push({ name: parent, icon: PARENT_ICONS[parent] || 'linecons-folder' });
      }
    }
  }

  // Build output
  const output = {
    categories,
    parent_groups: parentGroups,
    sites
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`Written ${sites.length} sites to ${OUTPUT_FILE}`);
  console.log(`Categories: ${categories.length}, Parent groups: ${parentGroups.length}`);
}

main();
