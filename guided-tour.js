(() => {
  let launch;

  const navigation = ['.mobile-sidebar-toggle, .sidebar-nav', 'Find your way around', 'Use the navigation to create a wishlist, open My Lists, find gift ideas, or visit your family group.'];
  const guides = {
    home: [
      ['#home-create', 'Make your own list', 'Start here to create a wishlist, add gift ideas, and get a code to share.'],
      ['.home-actions a[href="gift.html"]', 'Have a code?', 'Open someone’s list with their code. You can browse without an account.'],
      ['#about .item-link', 'Planning a surprise?', 'The reservation guide explains how an organizer invites gift-givers and keeps their choices hidden from the list maker.']
    ],
    overview: [
      navigation,
      ['.overview-stats', 'Your wishlist activity', 'See how many wishlists and items you have, and how often your lists have been viewed.'],
      ['#overview-recent-lists', 'Return to a list', 'Your recent wishlists appear here so you can pick up where you left off.'],
      ['.overview-countdowns-section h2', 'Watch the countdown', 'Add an event date to a wishlist to see how long you have until the occasion.']
    ],
    'make-list': [
      ['#owner-name', 'Introduce yourself', 'Enter the name you want gift-givers to see.'],
      ['#list-title', 'Name your wishlist', 'Give this list a name you’ll recognize in My Lists.'],
      ['#event-date', 'Set the occasion', 'Choose an occasion above and optionally add a date for the countdown.'],
      ['.draft-preview', 'Check the preview', 'This updates as you type. When you’re ready, select Create wishlist.']
    ],
    lists: [
      ['.open-owned-list, #owned-lists .empty-state', 'Open a wishlist', 'Select Open list to see its items and sharing options. If you’re starting out, create one from Make a List.'],
      ['.my-lists-sidebar .list-options summary', 'Manage a list', 'Open this menu to customize, archive, or delete the list.'],
      ['#add-item', 'Add a gift idea', 'Add a name, store link, price, or notes such as size and color.'],
      ['.workspace-actions summary', 'Share your wishlist', 'Open Sharing options to copy a message, show a QR code, or invite a gift organizer.'],
      ['#toggle-archived', 'Find archived lists', 'Switch between your current and archived wishlists here.']
    ],
    sharing: [
      ['#copy-code', 'Share the code', 'Give this code to someone who wants to browse. They can enter it on View a Wishlist without signing in.'],
      ['#copy-share', 'Send a wishlist link', 'Copy a ready-to-send message, then paste it into a text or email. Anyone with the link can browse your list.'],
      ['#share-family', 'Notify family members', 'Choose a family and select who should receive a notification in Wishly.'],
      ['#invite-gift-givers', 'Coordinate reservations', 'Choose a trusted organizer. Once they accept, they can invite gift-givers to reserve items while keeping their choices a surprise.'],
      ['#show-qr', 'Share in person', 'Show the QR code for someone to scan, or download it to print or send later.']
    ],
    familyShare: [
      ['#family-select', 'Choose your family', 'Pick the group you want to share with. If you have no groups yet, create or join one from Families.'],
      ['#member-options', 'Choose who to notify', 'After choosing a family, select the members who should get this wishlist.'],
      ['#share-form button[type="submit"]', 'Send the notification', 'Share and notify sends the selected people a notification inside Wishly.'],
      ['#copy-family-link', 'Send the link yourself', 'Copy the wishlist link to paste into a message. Anyone who receives it can browse.']
    ],
    suggestions: [
      ['#idea-search', 'Find an idea', 'Search for an interest or gift, then choose an idea to add to a wishlist.'],
      ['.idea-filters summary', 'Narrow the results', 'Filter by category and budget, or change the sort order.'],
      ['#favorites-filter', 'See your favorites', 'Use Saved ideas to show the ideas you’ve bookmarked.']
    ],
    families: [
      ['#family-name', 'Create a family', 'Name your group, then invite people using the email they use for Wishly.'],
      ['#pending-families', 'Check your invitations', 'Invitations to other family groups appear here.'],
      ['#family-list', 'Find your groups', 'Your groups appear here. To share a wishlist with one, open its Sharing options in My Lists.']
    ],
    settings: [
      ['#display-name', 'Edit your profile', 'Choose the display name for your account.'],
      ['#photo-url', 'Choose a profile picture', 'Paste an image link here, then save your changes.']
    ],
    gift: [
      ['#list-code', 'Open a shared list', 'Enter the 10-character code from the list maker and select Find wishlist.'],
      ['#gift-item-search', 'Find a gift', 'Search the open list by name or category. Use the sort menu to compare prices or priorities.'],
      ['#gift-reservation-controls', 'Check your invitation', 'This panel shows your next step based on your account and invitation.'],
      ['.gift-reservation-item:not([hidden])', 'Coordinate a gift', 'Reserve an available gift here. You can undo your own reservation if your plans change.'],
      ['.gift-search-card a', 'Learn about reservations', 'Open this guide for the steps to invite an organizer, accept an invitation, or reserve a gift.']
    ]
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'wish-tour';
  dialog.setAttribute('aria-labelledby', 'wish-tour-title');
  dialog.innerHTML = `<div class="tour-outline" aria-hidden="true"></div>
    <section class="tour-card"><div aria-live="polite" aria-atomic="true">
      <small></small><h2 id="wish-tour-title"></h2><p></p></div>
      <div class="tour-buttons"><button type="button" class="tour-launch tour-skip">Skip tour</button>
      <button type="button" class="small-button tour-back">Back</button>
      <button type="button" class="small-button tour-next">Next</button></div></section>`;
  document.body.append(dialog);
  const card = dialog.querySelector('.tour-card');
  const outline = dialog.querySelector('.tour-outline');
  const back = dialog.querySelector('.tour-back');
  const next = dialog.querySelector('.tour-next');
  let steps, index, savedScroll, frame;
  const targetFor = selector => [...document.querySelectorAll(selector)].find(el => el.getClientRects().length && !el.closest('[inert]'));

  function place() {
    if (!dialog.open) return;
    const target = targetFor(steps[index][0]);
    if (!target) { dialog.close(); return; }
    const rect = target.getBoundingClientRect();
    const width = dialog.clientWidth, height = dialog.clientHeight;
    const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
    const left = clamp(rect.left - 4, 2, width - 2);
    const top = clamp(rect.top - 4, 2, height - 2);
    const bottom = clamp(rect.bottom + 4, top, height - 2);
    Object.assign(outline.style, {left: left+'px', top: top+'px', width: (clamp(rect.right + 4, left, width - 2) - left)+'px', height: (bottom - top)+'px'});
    const cardHeight = card.offsetHeight;
    const cardTop = bottom + 10 + cardHeight <= height - 12 || height - bottom >= top ? bottom + 10 : top - cardHeight - 10;
    card.style.top = clamp(cardTop, 12, height - cardHeight - 12)+'px';
    card.style.left = clamp(left, 12, width - card.offsetWidth - 12)+'px';
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  }
  const sizeObserver = new ResizeObserver(schedule);

  function render() {
    const [selector, title, description] = steps[index];
    const target = targetFor(selector);
    if (!target) { dialog.close(); return; }
    card.querySelector('small').textContent = 'Step '+(index + 1)+' of '+steps.length;
    card.querySelector('h2').textContent = title;
    card.querySelector('p').textContent = description;
    back.disabled = index === 0;
    next.textContent = index === steps.length - 1 ? 'Finish' : 'Next';
    sizeObserver.disconnect();
    for (const el of [target, card, document.body]) sizeObserver.observe(el);
    target.scrollIntoView({block:'center', behavior:'instant'});
    place();
  }
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-start-tour]');
    if (!trigger || dialog.open) return;
    launch = trigger;
    const view = trigger.dataset.startTour || document.querySelector('#dashboard-main')?.dataset.currentView || (document.body.classList.contains('gift-page') ? 'gift' : 'home');
    steps = guides[view].filter(([selector]) => targetFor(selector));
    if (!steps.length) return;
    index = 0;
    savedScroll = window.scrollY;
    dialog.showModal();
    render();
    next.focus({preventScroll:true});
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
  });
  back.addEventListener('click', () => { if (index > 0) { index--; render(); } });
  next.addEventListener('click', () => {
    if (index === steps.length - 1) dialog.close();
    else { index++; render(); }
  });
  dialog.querySelector('.tour-skip').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    sizeObserver.disconnect();
    window.removeEventListener('resize', schedule);
    window.removeEventListener('scroll', schedule, true);
    cancelAnimationFrame(frame);
    launch.focus({preventScroll:true});
    window.scrollTo({top:savedScroll, behavior:'instant'});
  });
})();
