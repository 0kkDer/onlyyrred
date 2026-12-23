// Replace these values with your profile and real stats.
const CREATOR = {
  name: 'yrred',
  handle: '@onlyyrred',
  bio: "Videos, stories, and whatever I'm into. Glad you're here.",
  location: 'Jakarta, Indonesia',
  email: 'krysderee@gmail.com',
  channels: [
    {
      name: 'YouTube',
      handle: '@onlyyrred',
      url: 'https://youtube.com/@onlyyrred',
      icon: 'https://cdn.simpleicons.org/youtube/FF0033',
      metrics: [
        { value: '42.8K', label: 'SUBSCRIBERS' },
        { value: '1.2M', label: 'TOTAL VIEWS' },
        { value: '128', label: 'VIDEOS' },
      ],
    },
    {
      name: 'TikTok',
      handle: '@onlyyrred',
      url: 'https://tiktok.com/@onlyyrred',
      icon: 'https://cdn.simpleicons.org/tiktok/20231F',
      metrics: [
        { value: '6.4K', label: 'FOLLOWERS' },
        { value: '66.3K', label: 'LIKES' },
        { value: '6', label: 'VIDEOS' },
      ],
    },
    {
      name: 'Instagram',
      handle: '@onlyyrred',
      url: 'https://instagram.com/onlyyrred',
      icon: 'https://cdn.simpleicons.org/instagram/E4405F',
      metrics: [
        { value: '—', label: 'FOLLOWERS' },
        { value: '—', label: 'POSTS' },
        { value: '—', label: 'AVG. RECENT LIKES' },
      ],
    },
    {
      name: 'Discord',
      handle: 'COMMUNITY SERVER',
      url: 'https://discord.gg/WA2g5g96k5',
      icon: 'https://cdn.simpleicons.org/discord/5865F2',
      action: 'JOIN',
      metrics: [
        { value: '—', label: 'MEMBERS' },
        { value: '—', label: 'ONLINE NOW' },
        { value: '—', label: 'BOOSTS' },
      ],
    },
  ],
};

const nameParts = CREATOR.name.trim().split(/\s+/);
document.querySelector('#creator-name').innerHTML = nameParts.length > 1
  ? `${nameParts[0]}<br><span>${nameParts.slice(1).join(' ')}<span class="period">.</span></span>`
  : `${nameParts[0]}<span class="period">.</span>`;
document.querySelector('#creator-handle').textContent = CREATOR.handle;
document.querySelector('#creator-bio').textContent = CREATOR.bio;
document.querySelector('#creator-location').textContent = CREATOR.location;
document.querySelector('#contact-link').href = `mailto:${CREATOR.email}`;
document.querySelector('#channel-list').innerHTML = CREATOR.channels.map((channel, index) => `
  <article class="channel-row" data-channel="${channel.name.toLowerCase()}" style="--row-delay:${index * 100}ms">
    <div class="platform-identity">
      <span class="platform-logo"><img src="${channel.icon}" alt="" loading="lazy"></span>
      <span><span class="platform-name">${channel.name}</span><span class="platform-handle">${channel.handle}</span></span>
    </div>
    <div class="channel-metrics">${channel.metrics.map((metric) => `<div class="metric"><span class="metric-value">${metric.value}</span><span class="metric-label">${metric.label}</span></div>`).join('')}</div>
    <a class="channel-cta" href="${channel.url}" target="_blank" rel="noopener noreferrer" aria-label="${channel.action === 'JOIN' ? 'Join' : 'Open'} ${channel.name}">${channel.action || 'OPEN'} <span aria-hidden="true">↗</span></a>
  </article>
`).join('');

const revealElements = document.querySelectorAll(
  '.section-heading, .latest-heading, .latest-card, .release-card, .channel-row',
);
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  revealElements.forEach((element) => {
    element.classList.add('scroll-reveal');
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

const compactNumber = (value) => new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
}).format(Number(value));

async function refreshDiscordStats() {
  const discordRow = document.querySelector('[data-channel="discord"]');
  const metricValues = discordRow.querySelectorAll('.metric-value');

  try {
    const inviteUrl = new URL(discordRow.querySelector('.channel-cta').href);
    const inviteCode = inviteUrl.pathname.split('/').filter(Boolean).pop();
    if (!inviteCode) throw new Error('Discord invite code is missing.');

    const response = await fetch(
      `https://discord.com/api/v10/invites/${encodeURIComponent(inviteCode)}?with_counts=true`,
      { cache: 'no-store' },
    );
    if (!response.ok) throw new Error(`Discord stats request failed (${response.status}).`);

    const data = await response.json();
    const profile = data.profile;
    const guild = data.guild;
    if (
      !profile
      || !guild
      || !Number.isFinite(profile.member_count)
      || !Number.isFinite(profile.online_count)
      || !Number.isFinite(guild.premium_subscription_count)
    ) {
      throw new Error('Discord did not return the expected server counts.');
    }

    [
      profile.member_count,
      profile.online_count,
      guild.premium_subscription_count,
    ].forEach((value, index) => {
      metricValues[index].textContent = compactNumber(value);
    });
  } catch (error) {
    console.error('Unable to refresh Discord stats.', error);
    metricValues.forEach((value) => {
      if (value.textContent === '—') value.textContent = 'N/A';
    });
  }
}

refreshDiscordStats();
window.setInterval(refreshDiscordStats, 60 * 1000);

const jakartaTimeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function updateJakartaClock() {
  const clock = document.querySelector('#signal-period');
  clock.textContent = `JAKARTA · ${jakartaTimeFormatter.format(new Date())} WIB`;
  clock.classList.add('is-live');
}

updateJakartaClock();
window.setInterval(updateJakartaClock, 1000);

function setCreatorAvatar(url) {
  if (!url) return;
  const avatar = document.querySelector('#creator-avatar');
  const image = document.querySelector('#creator-avatar-image');

  image.onload = () => {
    avatar.classList.add('has-image');
  };
  image.onerror = () => avatar.classList.remove('has-image');
  image.src = url; document.querySelector('link[rel="icon"]').href = url;
}

function showLatestCard(platform, content) {
  if (!content) return;
  const card = document.querySelector(`#latest-${platform}-card`);
  const shouldEnter = card.hidden;
  const image = document.querySelector(`#latest-${platform}-image`);
  const title = document.querySelector(`#latest-${platform}-title`);
  const date = document.querySelector(`#latest-${platform}-date`);
  card.href = content.url;
  title.textContent = content.title;
  date.dateTime = content.publishedAt || content.createdAt || '';
  date.textContent = date.dateTime
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(date.dateTime))
    : '';
  image.onload = () => card.classList.add('has-thumbnail');
  image.onerror = () => card.classList.remove('has-thumbnail');
  if (content.thumbnailUrl) {
    card.classList.add('has-thumbnail');
    image.src = content.thumbnailUrl;
  }
  if (shouldEnter) card.classList.add('is-entering');
  card.hidden = false;
  document.querySelector('#latest-section').hidden = false;
}

async function refreshYoutubeStats() {
  try {
    const response = await fetch('./youtube-stats.json', { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'YouTube stats are unavailable.');

    const youtubeRow = document.querySelector('[data-channel="youtube"]');
    const metricValues = youtubeRow.querySelectorAll('.metric-value');
    const metricLabels = youtubeRow.querySelectorAll('.metric-label');
    metricValues[0].textContent = compactNumber(data.subscribers);
    metricValues[1].textContent = compactNumber(data.views);
    metricValues[2].textContent = compactNumber(data.videos);
    metricLabels[1].textContent = 'TOTAL VIEWS';
    document.querySelector('#youtube-subscriber-count').textContent = compactNumber(data.subscribers);
    document.querySelector('#youtube-total-views').textContent = compactNumber(data.views);
    document.querySelector('#youtube-video-count').textContent = compactNumber(data.videos);
    document.querySelector('#stats-state').textContent = 'YOUTUBE UPDATED';
    setCreatorAvatar('onlyyrred-pfp.jpg');
    showLatestCard('upload', data.latestUpload);

  } catch {
    document.querySelector('#stats-state').textContent = 'YOUTUBE OFFLINE';
  }
}

refreshYoutubeStats();
window.setInterval(refreshYoutubeStats, 5 * 60 * 1000);

async function refreshInstagramStats() {
  const instagramRow = document.querySelector('[data-channel="instagram"]');
  const metricValues = instagramRow.querySelectorAll('.metric-value');

  try {
    const response = await fetch('./instagram-stats.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Instagram stats request failed (${response.status}).`);
    }
    const data = await response.json();
    if (
      !Number.isSafeInteger(data.followers)
      || data.followers < 0
      || !Number.isSafeInteger(data.posts)
      || data.posts < 0
      || (data.averageLikes !== null && (
        !Number.isSafeInteger(data.averageLikes)
        || data.averageLikes < 0
      ))
    ) {
      throw new Error('Instagram returned invalid account stats.');
    }

    metricValues[0].textContent = compactNumber(data.followers);
    metricValues[1].textContent = compactNumber(data.posts);
    metricValues[2].textContent = data.averageLikes === null
      ? '—'
      : compactNumber(data.averageLikes);
  } catch (error) {
    console.error('Unable to refresh Instagram stats.', error);
    metricValues.forEach((value) => {
      value.textContent = 'N/A';
    });
  }
}

refreshInstagramStats();
window.setInterval(refreshInstagramStats, 5 * 60 * 1000);
