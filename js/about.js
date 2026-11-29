document.addEventListener("DOMContentLoaded", function () {
  const faqTriggers = document.querySelectorAll(".faq-trigger");

  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);

      // Close other open items for clean single-open behavior
      faqTriggers.forEach(function (otherTrigger) {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute("aria-expanded", "false");
          const otherPanel = document.getElementById(
            otherTrigger.getAttribute("aria-controls")
          );
          if (otherPanel) {
            otherPanel.hidden = true;
          }
        }
      });

      // Toggle clicked item
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });
});