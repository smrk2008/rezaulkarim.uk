// কম্পিউটারে Call ও Email বাটন (মোবাইলে ফোন ও ইমেইল অ্যাপ নিজেই খোলে)
(function () {
  var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
               (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (mobile) return;
  var call = document.querySelector('#contact a[href^="tel:"]');
  var mail = document.querySelector('#contact a[href^="mailto:"]');
  if (call) call.addEventListener("click", function (e) {
    e.preventDefault();
    call.querySelector("span").textContent = "07757 737797";   // ক্লিক করলে নম্বর দেখায়
  });
  if (mail) {
    mail.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + mail.getAttribute("href").slice(7);
    mail.target = "_blank";
    mail.rel = "noopener";
  }
})();

$(function () {
  // অ্যানিমেশন বন্ধ রাখার সেটিং
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Change background colour (remembers the choice)
  function mix(a, b, amount) {
    var out = "#";
    for (var i = 1; i < 7; i += 2) {
      var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16);
      out += ("0" + Math.round(x + (y - x) * amount).toString(16)).slice(-2);
    }
    return out;
  }
  function brightness(hex) {
    var v = [1, 3, 5].map(function (i) {
      var c = parseInt(hex.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function applyColour(bg) {
    var lum = brightness(bg);
    var dark = lum < 0.18;                       // dark background needs light text
    var middle = lum > 0.08 && lum < 0.45;       // medium colours need stronger text
    var fg = dark ? "#ffffff" : "#000000";
    var vars = {
      "--bg": bg,
      "--fg": fg,
      "--muted": middle ? fg : (dark ? "#c3c6e0" : "#40435f"),
      "--card": mix(bg, dark ? "#ffffff" : "#ffffff", dark ? 0.07 : 0.6),
      "--line": mix(bg, fg, 0.18),
      "--a": middle ? fg : (dark ? "#ff9472" : "#a8330d"),
      "--b": middle ? fg : (dark ? "#62d8ff" : "#07527d")
    };
    $.each(vars, function (name, value) {
      document.documentElement.style.setProperty(name, value);
    });
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    $("#custom-colour").val(bg);
    $(".swatch").each(function () {
      $(this).attr("aria-pressed", $(this).data("colour") === bg);
    });
    try { localStorage.setItem("background", bg); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem("background"); } catch (e) {}
  // শুরুর ব্যাকগ্রাউন্ড রং বদলাতে নিচের #0d0f24 বদলান
  applyColour(/^#[0-9a-f]{6}$/i.test(saved) ? saved : "#0d0f24");
  $(".swatch").on("click", function () { applyColour($(this).data("colour")); });
  $("#custom-colour").on("input change", function () { applyColour(this.value); });

  // সংখ্যায় ক্লিক করলে তালিকা খোলা ও বন্ধ
  $(".stat").on("click", function () {
    var button = $(this);
    var panel = $("#" + button.attr("aria-controls"));
    var open = panel.prop("hidden");
    $(".panel").prop("hidden", true);
    $(".stat").attr("aria-expanded", "false");
    if (open) {
      panel.prop("hidden", false);
      button.attr("aria-expanded", "true");
      panel[0].scrollIntoView({ block: "nearest" });
    }
  });

  // Mobile menu
  $(".menu-toggle").on("click", function () {
    var open = $(".links").toggleClass("open").hasClass("open");
    $(this).attr("aria-expanded", open);
  });
  $(".links a").on("click", function () {
    $(".links").removeClass("open");
    $(".menu-toggle").attr("aria-expanded", "false");
  });

  // Copy phone numbers and email
  $(".copy").on("click", function () {
    var button = $(this);
    var text = button.prev("span");
    function select() {
      window.getSelection().selectAllChildren(text[0]);
      button.text("Selected");
    }
    if (!navigator.clipboard) { select(); return; }
    navigator.clipboard.writeText(text.text()).then(function () {
      button.text("Copied");
      setTimeout(function () { button.text("Copy"); }, 1500);
    }, select);
  });

  // Back to top button
  $(window).on("scroll", function () {
    $("#top-button").prop("hidden", $(window).scrollTop() < 400);
  });
  $("#top-button").on("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  if (still) { drawNetwork(false); return; }

  // Typing effect
  // টাইপিং হয়ে যে লেখাগুলো আসে, এখানে বদলান
  var words = ["Network Administrator", "Network Setup", "Laptop & Printer Repair", "Virus Removal", "Mobile, Tablet & iPad Repair"];
  var w = 0, c = words[0].length, removing = true;
  function type() {
    c += removing ? -1 : 1;
    $("#typed").text(words[w].slice(0, c));
    var wait = removing ? 40 : 90;
    if (!removing && c === words[w].length) { removing = true; wait = 1600; }
    else if (removing && c === 0) { removing = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(type, wait);
  }
  setTimeout(type, 2000);

  // Fade sections in while scrolling, and count up the numbers
  if ("IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = $(entry.target).removeClass("waiting");
        el.find("[data-count]").each(function () {
          var num = $(this);
          $({ n: 0 }).animate({ n: num.data("count") }, {
            duration: 1200,
            step: function () { num.text(Math.round(this.n)); },
            complete: function () { num.text(num.data("count") + (num.data("plus") || "")); }
          });
        });
        watcher.unobserve(entry.target);
      });
    });
    $(".reveal").each(function () {
      if (this.getBoundingClientRect().top > window.innerHeight) {
        $(this).addClass("waiting");
        watcher.observe(this);
      }
    });
  }

  drawNetwork(true);
});

// Moving network lines behind the heading
function drawNetwork(animate) {
  var canvas = document.getElementById("network");
  var ctx = canvas.getContext("2d");
  var dots = [];
  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    var count = Math.min(70, Math.round(canvas.width * canvas.height / 11000));
    dots = [];
    for (var i = 0; i < count; i++) {
      dots.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height,
                  dx: (Math.random() - 0.5) * 0.5, dy: (Math.random() - 0.5) * 0.5 });
    }
  }
  function frame() {
    var colour = getComputedStyle(document.documentElement).getPropertyValue("--b").trim();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ctx.strokeStyle = colour;
    dots.forEach(function (d, i) {
      if (animate) { d.x += d.dx; d.y += d.dy; }
      if (d.x < 0 || d.x > canvas.width) d.dx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.dy *= -1;
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(d.x, d.y, 2, 0, 7); ctx.fill();
      dots.slice(i + 1).forEach(function (e) {
        var far = Math.hypot(d.x - e.x, d.y - e.y);
        if (far < 120) {
          ctx.globalAlpha = 0.3 * (1 - far / 120);
          ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke();
        }
      });
    });
    if (animate) requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener("resize", resize);
  frame();
}
