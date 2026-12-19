
(function () {
  "use strict";

  var root = document.getElementById("payments-app");
  if (!root) return;

  var $ = function (sel) { return root.querySelector(sel); };
  var toast = $("[data-toast]");
  var table = $("[data-history-table]");
  var body = $("[data-history-body]");
  var empty = $(".empty");
  var alertBox = $("[data-history-alert]");
  var summary = $("[data-summary]");

  var dateFmt = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });

  var moneyFmt = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  // These are the statuses stored in MongoDB.
  var STATUS_LABELS = {
    successful: "Paid",
    pending: "Pending",
    failed: "Failed",
    refunded: "Refunded"
  };

  var MESSAGES = {
    successful: ["Payment confirmed. Your ticket is booked.", false],
    failed: ["Payment was unsuccessful or cancelled. Please try again.", true],
    pending: ["Your payment is still being processed. Check the table below shortly.", false],
    refunded: ["Your payment has been refunded.", true],
    error: ["We couldn’t confirm that payment. If you were charged, it will show up below once confirmed.", true]
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function show(node, message) {
    if (!node) return;
    node.textContent = message || "";
    node.hidden = !message;
  }

  function showReturnedPayment() {
    var status = new URLSearchParams(window.location.search).get("payment");
    if (!status) return;

    var m = MESSAGES[status] || MESSAGES.error;

    if (toast) {
      toast.classList.toggle("alert--error", m[1]);
      toast.classList.toggle("alert--ok", !m[1]);
      toast.setAttribute("role", m[1] ? "alert" : "status");
      show(toast, m[0]);
    }

    window.history.replaceState({}, "", window.location.pathname);
  }

  function cell(label, cls, text) {
    var td = el("td", cls, text);
    td.setAttribute("data-label", label);
    return td;
  }

  function buildRow(p) {
    var tr = el("tr");

    tr.appendChild(cell("Event", "event-name", p.eventName || "—"));
    tr.appendChild(cell("Email", "muted-cell", p.email || "—"));

    var ref = cell("Reference", "ref-cell");
    var wrap = el("span", "ref");

    wrap.appendChild(el("code", null, p.reference || "—"));

    var copy = el("button", "copy-btn", "Copy");
    copy.type = "button";
    copy.setAttribute("aria-label", "Copy reference " + p.reference);

    copy.addEventListener("click", function () {
      if (!navigator.clipboard || !p.reference) return;

      navigator.clipboard.writeText(p.reference).then(function () {
        copy.textContent = "Copied";
        setTimeout(function () {
          copy.textContent = "Copy";
        }, 1500);
      }).catch(function () {
        copy.textContent = "Failed";
      });
    });

    wrap.appendChild(copy);
    ref.appendChild(wrap);
    tr.appendChild(ref);

    tr.appendChild(cell("Amount", "num", moneyFmt.format(Number(p.amount) || 0)));
    tr.appendChild(cell("Currency", null, p.currency || "NGN"));

    var st = cell("Status");
    var status = p.status || "pending";

    st.appendChild(
      el(
        "span",
        "pay-status pay-status--" + status,
        STATUS_LABELS[status] || status
      )
    );

    tr.appendChild(st);

    tr.appendChild(
      cell(
        "Paid at",
        "muted-cell",
        status === "successful" && p.paidAt
          ? dateFmt.format(new Date(p.paidAt))
          : "—"
      )
    );

    return tr;
  }

  async function loadHistory() {
    show(alertBox, "");

    try {
      var res = await fetch("/payment/history", {
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      });

      if (res.status === 401) {
        window.location.assign("/login");
        return;
      }

      var data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Unable to load payments.");
      }

      var rows = Array.isArray(data.data) ? data.data : [];

      body.replaceChildren();

      table.hidden = rows.length === 0;
      empty.hidden = rows.length > 0;
      summary.hidden = rows.length === 0;

      var total = 0;
      var successful = 0;
      var pending = 0;
      var other = 0;
      var currency = "NGN";

      rows.forEach(function (p) {
        if (p.status === "successful") {
          successful++;
          total += Number(p.amount) || 0;
          currency = p.currency || currency;
        } else if (p.status === "pending") {
          pending++;
        } else {
          other++;
        }

        body.appendChild(buildRow(p));
      });

      $("[data-total]").textContent =
        new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: currency
        }).format(total);

      $("[data-count-success]").textContent = successful;
      $("[data-count-pending]").textContent = pending;
      $("[data-count-failed]").textContent = other;

    } catch (err) {
      table.hidden = true;
      empty.hidden = true;
      summary.hidden = true;

      show(
        alertBox,
        err.message || "Unable to load payments."
      );
    }
  }

  showReturnedPayment();
  loadHistory();

})();
