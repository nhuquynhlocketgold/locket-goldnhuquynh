(() => {
  const STORAGE_KEY = "locket_gold_demo_orders_v1";

  const PLANS = {
    year: { id: "year", name: "Gói 1 Năm", price: 45000 },
    lifetime: { id: "lifetime", name: "Gói Vĩnh Viễn", price: 89000 }
  };

  function formatVND(amount) {
    return new Intl.NumberFormat("vi-VN").format(amount) + " VNĐ";
  }

  function loadOrders() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveOrders(orders) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }

  function generateOrderCode() {
    const num = Math.floor(100000 + Math.random() * 900000);
    return `LG-${num}`;
  }

  function statusLabel(status) {
    if (status === "completed") return "Đã hoàn thành";
    if (status === "cancelled") return "Đã hủy";
    return "Chờ xử lý";
  }

  function statusClass(status) {
    if (status === "completed") return "status-done";
    if (status === "cancelled") return "status-cancel";
    return "status-pending";
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Expose helper safely for admin.html
  window.LocketGoldStore = {
    loadOrders,
    saveOrders,
    formatVND,
    statusLabel,
    statusClass,
    escapeHTML
  };

  // Lightweight starfield animation
  const canvas = document.getElementById("starfield");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const stars = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 65; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.4,
        speed: Math.random() * 0.22 + 0.05
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
      for (const s of stars) {
        s.y += s.speed;
        if (s.y > canvas.height) {
          s.y = -2;
          s.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  // Mobile hamburger menu
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinks = document.getElementById("navLinks");
  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      hamburgerBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        hamburgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Pricing buttons & Order form
  const planSelect = document.getElementById("planSelect");
  const orderTotalText = document.getElementById("orderTotalText");
  const orderForm = document.getElementById("orderForm");
  const orderMessage = document.getElementById("orderMessage");

  const updateTotal = () => {
    if (!planSelect || !orderTotalText) return;
    const plan = PLANS[planSelect.value] || PLANS.lifetime;
    orderTotalText.textContent = formatVND(plan.price);
  };

  if (planSelect) {
    planSelect.addEventListener("change", updateTotal);
    updateTotal();
  }

  document.querySelectorAll(".select-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (planSelect) {
        planSelect.value = btn.dataset.plan;
        updateTotal();
      }
      document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (orderForm && orderMessage) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("customerName").value.trim();
      const phone = document.getElementById("customerPhone").value.trim();
      const email = document.getElementById("customerEmail").value.trim();
      const paymentMethod = document.getElementById("paymentMethod").value;
      const plan = PLANS[planSelect.value] || PLANS.lifetime;

      if (name.length < 2 || phone.length < 8 || !email.includes("@")) {
        orderMessage.className = "alert-box error";
        orderMessage.hidden = false;
        orderMessage.textContent = "Vui lòng kiểm tra lại họ tên, số điện thoại và email hợp lệ.";
        return;
      }

      const newOrder = {
        code: generateOrderCode(),
        planId: plan.id,
        planName: plan.name,
        total: plan.price,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        paymentMethod,
        status: "pending", // Chờ xác nhận thanh toán thực tế
        createdAt: new Date().toLocaleString("vi-VN")
      };

      const orders = loadOrders();
      orders.unshift(newOrder);
      saveOrders(orders);

      orderMessage.className = "alert-box";
      orderMessage.hidden = false;
      orderMessage.innerHTML =
        `<strong>Đặt hàng demo thành công!</strong><br>` +
        `Mã đơn hàng: <code>${escapeHTML(newOrder.code)}</code><br>` +
        `Gói: ${escapeHTML(newOrder.planName)} (${formatVND(newOrder.total)})<br>` +
        `Trạng thái: <strong>Chờ xử lý</strong> (chưa xác nhận thanh toán thực tế).`;

      orderForm.reset();
      updateTotal();
    });
  }

  // Order lookup
  const lookupForm = document.getElementById("lookupForm");
  const lookupResult = document.getElementById("lookupResult");
  if (lookupForm && lookupResult) {
    lookupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = document.getElementById("lookupCode").value.trim().toUpperCase();
      const found = loadOrders().find((o) => o.code.toUpperCase() === code);

      lookupResult.hidden = false;
      if (!found) {
        lookupResult.className = "lookup-result error";
        lookupResult.textContent = `Không tìm thấy đơn hàng với mã "${code}" trên trình duyệt này.`;
        return;
      }

      lookupResult.className = "lookup-result";
      lookupResult.innerHTML =
        `<strong>Mã đơn:</strong> <code>${escapeHTML(found.code)}</code><br>` +
        `<strong>Khách hàng:</strong> ${escapeHTML(found.customerName)}<br>` +
        `<strong>Gói:</strong> ${escapeHTML(found.planName)} — ${formatVND(found.total)}<br>` +
        `<strong>Thanh toán:</strong> ${escapeHTML(found.paymentMethod)}<br>` +
        `<strong>Trạng thái:</strong> <span class="status-badge ${statusClass(found.status)}">${statusLabel(found.status)}</span>`;
    });
  }
})();