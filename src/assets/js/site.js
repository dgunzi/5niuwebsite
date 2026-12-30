/* 前端只做几件小事：标记 JS 可用、滚动揭示、点了才把第三方播放器换进来、复制网盘提取码。 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 滚动揭示：进入视口时加 .is-in，只触发一次 */
  var items = document.querySelectorAll('[data-reveal="scroll"]');
  if (items.length && !reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  // encrypted-media：网易云播放器初始化音频时要用 EME，不给会报 Permissions policy 违规
  function makePlayer(src, title, className) {
    var iframe = document.createElement('iframe');
    iframe.className = className;
    iframe.src = src;
    iframe.title = title;
    iframe.allow = 'fullscreen; autoplay; encrypted-media';
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('frameborder', '0');
    return iframe;
  }

  function scrollIntoView(el) {
    if (!el || !el.scrollIntoView) return;
    el.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* 视频：封面是按钮，点了才把 B 站播放器换进来，首屏不加载 iframe */
  document.querySelectorAll('.video-cover > .facade').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cover = btn.parentElement;
      cover.textContent = '';
      var iframe = makePlayer(btn.getAttribute('data-src'), btn.getAttribute('aria-label') || '视频播放器', 'video-frame');
      cover.appendChild(iframe);
      iframe.focus();
    });
  });

  /* 网盘提取码：点按钮复制；剪贴板不可用（非 https 等）就退回 execCommand，再不行就把提取码选中让人手动复制 */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll('.pkg-copy').forEach(function (btn) {
    var label = btn.textContent;
    var flash = function (text, className) {
      btn.textContent = text;
      btn.classList.toggle('is-done', className === 'is-done');
      setTimeout(function () {
        btn.textContent = label;
        btn.classList.remove('is-done');
      }, 1600);
    };
    btn.addEventListener('click', function () {
      var code = btn.getAttribute('data-copy') || '';
      var copied = function () {
        flash('已复制 ✓', 'is-done');
      };
      var failed = function () {
        // 选中提取码本身，用户按 Ctrl/Cmd+C 即可
        var codeEl = btn.parentElement && btn.parentElement.querySelector('.pkg-code');
        if (codeEl && window.getSelection) {
          var range = document.createRange();
          range.selectNodeContents(codeEl);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
        flash('请按 Ctrl+C 复制');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(copied, function () {
          if (legacyCopy(code)) copied();
          else failed();
        });
      } else if (legacyCopy(code)) {
        copied();
      } else {
        failed();
      }
    });
  });

  /* 音乐：点曲目播单曲，点封面整张连播；播放器都装在封套下方的槽位里 */
  document.querySelectorAll('[data-player]').forEach(function (slot) {
    var album = slot.closest('.album');
    if (!album) return;
    var tracks = album.querySelectorAll('.track');
    var cover = album.querySelector('.sleeve .facade');

    function clearActive() {
      tracks.forEach(function (li) {
        li.classList.remove('is-active');
      });
    }
    function mount(src, title, kind) {
      slot.classList.toggle('is-album', kind === 'album');
      slot.classList.toggle('is-song', kind !== 'album');
      slot.textContent = '';
      slot.appendChild(makePlayer(src, title, 'audio-frame'));
    }

    album.querySelectorAll('.track-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        clearActive();
        var li = btn.closest('.track');
        if (li) li.classList.add('is-active');
        var title = '网易云音乐播放器：' + btn.getAttribute('data-title');
        mount(btn.getAttribute('data-src'), title, 'song');
        scrollIntoView(slot);
      });
    });
    if (cover) {
      cover.addEventListener('click', function () {
        clearActive();
        var title = '网易云音乐播放器：' + cover.getAttribute('data-title');
        mount(cover.getAttribute('data-src'), title, 'album');
        scrollIntoView(slot);
      });
    }
  });
})();
