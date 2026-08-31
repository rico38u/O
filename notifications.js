// =====================================================================
// NEXORA — NOTIFICATIONS BELL
// A small, self-contained feature module. Does not touch app.js/auth.js.
// =====================================================================
(function () {
  const sample = [
    { icon: 'fa-heart', color: '#FF3D81', text: '<b>سارة</b> أعجبت بمنشورك', time: 'منذ 5 دقائق', unread: true },
    { icon: 'fa-user-plus', color: '#3AA6FF', text: '<b>خالد</b> بدأ بمتابعتك', time: 'منذ 20 دقيقة', unread: true },
    { icon: 'fa-comment', color: '#2FE6A7', text: '<b>ليان</b> علّقت: "رائع جداً!"', time: 'منذ ساعة', unread: true },
    { icon: 'fa-circle-check', color: '#FFC857', text: 'تم توثيق حسابك بنجاح', time: 'أمس', unread: false },
    { icon: 'fa-fire', color: '#FF7A3D', text: 'منشورك في TOFO أصبح رائجاً 🔥', time: 'قبل يومين', unread: false }
  ];

  function renderNotifications() {
    const list = document.getElementById('notifList');
    if (!list) return;
    if (!sample.length) {
      list.innerHTML = '<div class="notif-empty"><i class="fas fa-bell-slash" style="font-size:28px;opacity:.3;display:block;margin-bottom:8px;"></i>لا توجد إشعارات</div>';
      return;
    }
    list.innerHTML = sample.map((n, i) => `
      <div class="notif-item ${n.unread ? 'unread' : ''}" style="--ico:${n.color}" onclick="markNotificationRead(${i})">
        <div class="notif-icon"><i class="fas ${n.icon}"></i></div>
        <div class="notif-body">
          <div class="notif-text">${n.text}</div>
          <div class="notif-time">${n.time}</div>
        </div>
      </div>
    `).join('');
    updateBadge();
  }

  function updateBadge() {
    const badge = document.getElementById('notifBadge');
    if (!badge) return;
    const unreadCount = sample.filter(n => n.unread).length;
    badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
    badge.classList.toggle('hidden', unreadCount === 0);
  }

  window.toggleNotifications = function () {
    const dd = document.getElementById('notifDropdown');
    if (!dd) return;
    dd.classList.toggle('open');
    dd.setAttribute('aria-hidden', dd.classList.contains('open') ? 'false' : 'true');
    if (dd.classList.contains('open')) renderNotifications();
  };

  window.markNotificationRead = function (i) {
    if (sample[i]) { sample[i].unread = false; renderNotifications(); }
  };

  window.markAllNotificationsRead = function () {
    sample.forEach(n => (n.unread = false));
    renderNotifications();
    if (typeof showNotification === 'function') showNotification('✅ تم تعليم الكل كمقروء');
  };

  // close on outside click
  document.addEventListener('pointerdown', (e) => {
    const wrap = document.querySelector('.notif-wrap');
    const dd = document.getElementById('notifDropdown');
    if (!wrap || !dd || !dd.classList.contains('open')) return;
    if (!wrap.contains(e.target)) { dd.classList.remove('open'); dd.setAttribute('aria-hidden', 'true'); }
  });

  document.addEventListener('DOMContentLoaded', updateBadge);
  if (document.readyState !== 'loading') updateBadge();
})();
