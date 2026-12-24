// Shared page behaviour, loaded at the end of <body>.
// Replaces the old inline onclick handlers: one delegated click listener
// covers booking popups, the mobile menu toggle, and the group-page expander.

function setMenuOpen(open) {
  const button = document.querySelector('.lines-button');
  if (!button) return;
  button.classList.toggle('toggle', open);
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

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
    setMenuOpen(!menuButton.classList.contains('toggle'));
    return;
  }

  // Any click that isn't a menu link closes the open menu: outside clicks,
  // and panel background (the old nested-DOM layout closed the menu on any
  // click inside the button, which the panel sat inside).
  if (document.querySelector('.lines-button.toggle') && !event.target.closest('#menu a')) {
    setMenuOpen(false);
  }

  // Group page: expand/collapse the "show more" panel.
  const arrow = event.target.closest('.arrowStyle');
  if (arrow) {
    const panel = document.getElementById('shrinkthisdiv');
    if (panel) panel.classList.toggle('expand-div');
    arrow.setAttribute('aria-expanded', String(panel && panel.classList.contains('expand-div')));
    const arrowId = document.getElementById('arrow-id');
    if (arrowId) arrowId.classList.toggle('arrow-class');
  }
});

// Escape closes the open menu and returns focus to the toggle.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const button = document.querySelector('.lines-button.toggle');
  if (!button) return;
  setMenuOpen(false);
  button.focus();
});