const profileCard = document.querySelector('main');
const character = {
  id: Number(profileCard.dataset.person),
  breed: profileCard.dataset.breed,
  code: profileCard.dataset.code,
  quote: profileCard.querySelector('.res-quote').textContent.slice(1, -1),
  tint: profileCard.querySelector('.resultHero').style.getPropertyValue('--tint'),
  name: profileCard.querySelector('h1').textContent,
  badge: profileCard.querySelector('.badge').textContent.replace(/徽章$/, ''),
};
if (window.playStory) {
  const replay = profileCard.querySelector('.textBtn');
  replay.onclick = () => playStory(character);
  profileCard.querySelector('.touchToy').onclick = (e) => reactToy(e.currentTarget);
  if (noMotion()) replay.hidden = true;
  else if (window.revealCharacter) {
    const preview = replay.cloneNode(false);
    preview.textContent = '重播揭晓';
    replay.textContent = '角色动作';
    preview.onclick = () => revealCharacter(character);
    replay.after(preview);
    if (location.hash === '#reveal') preview.click();
    else playStory(character);
  } else playStory(character);
}
