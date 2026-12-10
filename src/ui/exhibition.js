import { roomTitles } from '../data/exhibitions.js';

export function renderRoomCopy(index, exhibitions, $) {
  const item = exhibitions[index];
  $('#roomNumber').textContent = String(index + 1).padStart(2, '0');
  $('#roomCategory').textContent = item.category;
  $('#roomTitle').innerHTML = roomTitles[index];
  $('#roomDesc').textContent = item.desc;
  const story = $('#roomStory');
  if (story) story.textContent = item.story;
  $('#footerNumber').textContent = String(index + 1).padStart(2, '0');
  $('#footerArtifact').textContent = item.short;
  document.querySelectorAll('#progressMarkers button').forEach((button, i) => button.classList.toggle('current', i === index));
}

export function buildExhibitionNavigation(exhibitions, markers, mapList, { goToRoom, closeMap }) {
  exhibitions.forEach((item, index) => {
    const marker = document.createElement('button'); marker.type = 'button';
    marker.setAttribute('aria-label', `Go to exhibition ${index + 1}: ${item.title}`);
    marker.innerHTML = '<i></i>'; marker.addEventListener('click', () => goToRoom(index)); markers.append(marker);
    const row = document.createElement('div'); row.className = 'map-item'; row.tabIndex = 0; row.setAttribute('role', 'button');
    row.innerHTML = `<span class="map-num">0${index + 1}</span><span>${item.title}</span>`;
    const select = () => { closeMap(); goToRoom(index); };
    row.addEventListener('click', select);
    row.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } });
    mapList.append(row);
  });
}
