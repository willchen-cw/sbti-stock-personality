const profileCard = document.querySelector('main');
const character = {
  id: Number(profileCard.dataset.person),
  tint: profileCard.querySelector('.resultHero').style.getPropertyValue('--tint'),
  name: profileCard.querySelector('h1').textContent,
  badge: profileCard.querySelector('.badge').textContent.replace(/徽章$/, ''),
};
if (window.playStory) {
  profileCard.querySelector('.textBtn').onclick = () => playStory(character);
  profileCard.querySelector('.touchToy').onclick = (e) => reactToy(e.currentTarget);
  playStory(character);
}
