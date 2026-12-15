const profiles = [
  { name: 'Maya Chen', major: 'Economics + Data Science', initials: 'MC', color: 'pink-background', interests: ['Coffee', 'Music', 'Academics'], year: 'Class of 2029', bio: 'Always up for a coffee, a good playlist, or a conversation about the city.' },
  { name: 'Jordan Lee', major: 'Computer Science', initials: 'JL', color: 'green-background', interests: ['Figma', 'Music', 'Academics'], year: 'Class of 2028', bio: 'Looking for collaborators, campus events, and people who love making things.' },
  { name: 'Sophie Park', major: 'Psychology', initials: 'SP', color: 'purple-background', interests: ['Wellness', 'Food', 'Academics'], year: 'Class of 2029', bio: 'Interested in thoughtful conversations, student wellness, and trying new food spots.' },
  { name: 'Amir Noor', major: 'Mechanical Engineering', initials: 'AN', color: 'yellow-background', interests: ['Sports', 'Outdoors', 'Music'], year: 'Class of 2027', bio: 'Here for pickup games, campus traditions, and a new excuse to explore Evanston.' }
];

const grid = document.querySelector('#profile-grid');
const search = document.querySelector('#search');
const resultCount = document.querySelector('#result-count');
let activeFilter = 'All';

function profileCard(profile) {
  return `<article class="profile-card"><div class="profile-color ${profile.color}"><span>${profile.initials}</span></div><div class="profile-body"><h2>${profile.name}</h2><p>${profile.major}</p><p class="profile-bio">${profile.bio}</p><div class="tag-list">${profile.interests.map((interest) => `<span>${interest}</span>`).join('')}<span>${profile.year}</span></div></div></article>`;
}

function renderDiscover() {
  if (!grid) return;
  const query = search.value.toLowerCase();
  const visible = profiles.filter((profile) => {
    const text = `${profile.name} ${profile.major} ${profile.bio} ${profile.interests.join(' ')}`.toLowerCase();
    return text.includes(query) && (activeFilter === 'All' || profile.interests.includes(activeFilter));
  });
  grid.innerHTML = visible.map(profileCard).join('');
  resultCount.textContent = `${visible.length} people to get to know`;
}

if (grid) {
  search.addEventListener('input', renderDiscover);
  document.querySelector('#filters').addEventListener('click', (event) => {
    if (event.target.tagName !== 'BUTTON') return;
    activeFilter = event.target.dataset.filter;
    document.querySelectorAll('#filters button').forEach((button) => button.classList.toggle('selected', button === event.target));
    renderDiscover();
  });
  renderDiscover();
}
