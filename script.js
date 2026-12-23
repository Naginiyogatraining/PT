// Shared page behaviour, loaded at the end of <body>.
// Replaces the old inline onclick handlers: one delegated click listener
// covers booking popups, the mobile menu toggle, and the group-page expander.

document.addEventListener('click', (event) => {
  // Booking buttons. The real href is the no-JS fallback (opens Calendly
  // directly); with the widget loaded we open the popup instead.
  const booking = event.target.closest('a[data-calendly]');
  if (booking) {
    event.preventDefault();
    const url = booking.getAttribute('href');
    if (window.Calendly) {
      window.Calendly.initPopupWidget({ url });
    } else {
      window.open(url, '_blank', 'noopener');
    }
    return;
  }

  // Mobile menu (hamburger) toggle.
  const menuButton = event.target.closest('.lines-button');
  if (menuButton) {
    menuButton.classList.toggle('toggle');
    return;
  }

  // Group page: expand/collapse the "show more" panel.
  const arrow = event.target.closest('.arrowStyle');
  if (arrow) {
    const panel = document.getElementById('shrinkthisdiv');
    if (panel) panel.classList.toggle('expand-div');
    const arrowId = document.getElementById('arrow-id');
    if (arrowId) arrowId.classList.toggle('arrow-class');
  }
});