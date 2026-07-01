/**
 * nav-render.js - Data-driven rendering engine for WebStack navigation
 * Loads site data from JSON and renders sidebar menu + main content dynamically
 */
(function () {
  'use strict';

  var lang = window.location.pathname.indexOf('/en/') > -1 ? 'en' : 'cn';
  var dataUrl = lang === 'en' ? '../data/sites_en.json' : '../data/sites.json';

  var CATEGORY_ORDER = [
    '常用推荐', '社区资讯',
    '发现产品', '界面灵感', '网页灵感',
    '图标素材', 'LOGO设计', '平面素材', 'UI资源', 'Sketch资源', '字体资源', 'Mockup', '摄影图库', 'PPT资源',
    '图形创意', '界面设计', '交互动效', '在线配色', '在线工具', 'Chrome插件',
    '设计规范', '视频教程', '设计文章', '设计电台', '交互设计',
    'UED团队'
  ];

  var PARENT_GROUPS = {
    '发现产品': '灵感采集', '界面灵感': '灵感采集', '网页灵感': '灵感采集',
    '图标素材': '素材资源', 'LOGO设计': '素材资源', '平面素材': '素材资源',
    'UI资源': '素材资源', 'Sketch资源': '素材资源', '字体资源': '素材资源',
    'Mockup': '素材资源', '摄影图库': '素材资源', 'PPT资源': '素材资源',
    '图形创意': '常用工具', '界面设计': '常用工具', '交互动效': '常用工具',
    '在线配色': '常用工具', '在线工具': '常用工具', 'Chrome插件': '常用工具',
    '设计规范': '学习教程', '视频教程': '学习教程', '设计文章': '学习教程',
    '设计电台': '学习教程', '交互设计': '学习教程'
  };

  var PARENT_ICONS = {
    '常用推荐': 'linecons-star',
    '社区资讯': 'linecons-doc',
    '灵感采集': 'linecons-lightbulb',
    '素材资源': 'linecons-thumbs-up',
    '常用工具': 'linecons-diamond',
    '学习教程': 'linecons-pencil',
    'UED团队': 'linecons-user'
  };

  var HOT_CATEGORIES = ['网页灵感', '交互设计'];

  function esc(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function buildSidebar() {
    var menu = document.getElementById('main-menu');
    if (!menu) return;

    var html = '';
    var openParent = null;

    for (var i = 0; i < CATEGORY_ORDER.length; i++) {
      var cat = CATEGORY_ORDER[i];
      var parent = PARENT_GROUPS[cat];

      if (parent) {
        if (parent !== openParent) {
          // Close previous parent group if open
          if (openParent) html += '</ul></li>';
          openParent = parent;
          var pIcon = PARENT_ICONS[parent] || 'linecons-folder';
          html += '<li class="has-sub">' +
            '<a><i class="' + pIcon + '"></i><span class="title">' + esc(parent) + '</span></a>' +
            '<ul>';
        }
        var hotLabel = HOT_CATEGORIES.indexOf(cat) > -1
          ? '<span class="label label-pink pull-right hidden-collapsed">Hot</span>' : '';
        html += '<li><a href="#' + cat + '" class="smooth"><span class="title">' + esc(cat) + '</span>' + hotLabel + '</a></li>';
      } else {
        // Close any open parent group
        if (openParent) {
          html += '</ul></li>';
          openParent = null;
        }
        var icon = PARENT_ICONS[cat] || 'linecons-star';
        html += '<li><a href="#' + cat + '" class="smooth"><i class="' + icon + '"></i><span class="title">' + esc(cat) + '</span></a></li>';
      }
    }
    if (openParent) html += '</ul></li>';

    // About link
    html += '<li><a href="about.html"><i class="linecons-heart"></i>' +
      '<span class="tooltip-blue">' + (lang === 'en' ? 'About' : '关于本站') + '</span>' +
      '<span class="label label-Primary pull-right hidden-collapsed">\u2665\uFE0E</span></a></li>';

    menu.innerHTML = html;
  }

  function resolveLogo(logo) {
    if (!logo) return '../assets/images/logos/default.png';
    // Handle full URLs
    if (logo.indexOf('http') === 0 || logo.indexOf('//') === 0) return logo;
    // Handle absolute paths
    if (logo.charAt(0) === '/') return logo;
    // Handle CMS-style paths (assets/images/logos/xxx.png)
    if (logo.indexOf('assets/images/logos/') === 0 || logo.indexOf('assets\\images\\logos\\') === 0) {
      return '../' + logo.replace(/\\/g, '/');
    }
    // Handle other relative paths with assets/
    if (logo.indexOf('assets/') === 0) return '../' + logo;
    // Default: just a filename, prepend the logos directory
    return '../assets/images/logos/' + logo;
  }

  function buildMainContent(data) {
    var container = document.querySelector('.main-content');
    if (!container) return;
    var footer = container.querySelector('.main-footer');

    // Group sites by category
    var byCat = {};
    for (var i = 0; i < data.sites.length; i++) {
      var s = data.sites[i];
      if (!byCat[s.category]) byCat[s.category] = [];
      byCat[s.category].push(s);
    }

    var html = '';
    for (var j = 0; j < CATEGORY_ORDER.length; j++) {
      var catName = CATEGORY_ORDER[j];
      var sites = byCat[catName];
      if (!sites || sites.length === 0) continue;

      html += '<h4 class="text-gray"><i class="linecons-tag" style="margin-right: 7px;" id="' + esc(catName) + '"></i>' + esc(catName) + '</h4>';

      for (var k = 0; k < sites.length; k++) {
        if (k % 4 === 0) {
          if (k > 0) html += '</div>';
          html += '<div class="row">';
        }
        var site = sites[k];
        var logoSrc = resolveLogo(site.logo);
        html += '<div class="col-sm-3">' +
          '<div class="xe-widget xe-conversations box2 label-info" onclick="window.open(\'' + site.url.replace(/'/g, "\\'") + '\', \'_blank\')" data-toggle="tooltip" data-placement="bottom" title="" data-original-title="' + esc(site.url) + '">' +
          '<div class="xe-comment-entry">' +
          '<a class="xe-user-img"><img data-src="' + esc(logoSrc) + '" class="lozad img-circle" width="40"></a>' +
          '<div class="xe-comment">' +
          '<a href="#" class="xe-user-name overflowClip_1"><strong>' + esc(site.name) + '</strong></a>' +
          '<p class="overflowClip_2">' + esc(site.description) + '</p>' +
          '</div></div></div></div>';
      }
      html += '</div><br />';
    }

    // Insert before footer
    var temp = document.createElement('div');
    temp.innerHTML = html;
    while (temp.firstChild) {
      if (footer) {
        container.insertBefore(temp.firstChild, footer);
      } else {
        container.appendChild(temp.firstChild);
      }
    }
  }

  function initAfterRender() {
    // Re-init lozad
    if (typeof lozad !== 'undefined') {
      lozad().observe();
    }

    if (typeof jQuery === 'undefined') return;
    (function ($) {
      $(document).ready(function () {
        if (typeof lozad !== 'undefined') lozad().observe();

        $(document).on('click', '.has-sub', function () {
          var _this = $(this);
          if (!$(this).hasClass('expanded')) {
            setTimeout(function () { _this.find('ul').attr('style', ''); }, 300);
          } else {
            $('.has-sub ul').each(function (id, ele) {
              var _that = $(this);
              if (_this.find('ul')[0] != ele) {
                setTimeout(function () { _that.attr('style', ''); }, 300);
              }
            });
          }
        });

        $('.user-info-menu .hidden-sm').click(function () {
          if ($('.sidebar-menu').hasClass('collapsed')) {
            $('.has-sub.expanded > ul').attr('style', '');
          } else {
            $('.has-sub.expanded > ul').show();
          }
        });

        $('#main-menu li ul li').click(function () {
          $(this).siblings('li').removeClass('active');
          $(this).addClass('active');
        });

        $('a.smooth').click(function (ev) {
          ev.preventDefault();
          if (typeof public_vars !== 'undefined' && public_vars.$mainMenu) {
            public_vars.$mainMenu.add(public_vars.$sidebarProfile).toggleClass('mobile-is-visible');
          }
          if (typeof ps_destroy !== 'undefined') ps_destroy();
          var href = $(this).attr('href');
          var $target = $(href);
          if ($target.length) {
            $('html, body').animate({
              scrollTop: $target.offset().top - 30
            }, { duration: 500, easing: 'swing' });
          }
        });

        $('a.smooth').click(function (e) {
          $('#main-menu li').each(function () { $(this).removeClass('active'); });
          $(this).parent('li').addClass('active');
        });
      });
    })(jQuery);
  }

  function render() {
    fetch(dataUrl)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        buildSidebar();
        buildMainContent(data);
        setTimeout(initAfterRender, 50);
        window.dispatchEvent(new CustomEvent('navRendered'));
      })
      .catch(function (err) {
        console.error('Nav data load failed:', err);
        var c = document.querySelector('.main-content');
        if (c) {
          var div = document.createElement('div');
          div.className = 'alert alert-danger';
          div.style.margin = '20px';
          div.innerHTML = '<strong>' + (lang === 'en' ? 'Data loading failed' : '数据加载失败') + '</strong>: ' +
            err.message + '<br>' + (lang === 'en' ? 'Please ensure data/sites.json exists.' : '请确保 data/sites.json 文件存在。');
          c.insertBefore(div, c.firstChild);
        }
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
