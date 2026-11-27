// Photos exported from the Figma file, matched to the seeded events by title
const pics: [RegExp, any][] = [
  [/riyadh music/i, require('../../assets/events/riyadh-music.jpg')],
  [/rock/i, require('../../assets/events/rock-nights.jpg')],
  [/neon/i, require('../../assets/events/neon-beats.jpg')],
  [/derby/i, require('../../assets/events/desert-derby.jpg')],
  [/stand-?up/i, require('../../assets/events/standup.jpg')],
  [/esports/i, require('../../assets/events/esports.jpg')],
  [/camp/i, require('../../assets/events/camp.jpg')],
  [/podcast/i, require('../../assets/events/podcast.jpg')],
];
export function eventImage(ev: { title_en?: string; image_url?: string | null }) {
  if (ev.image_url) return { uri: ev.image_url };
  const hit = pics.find(([re]) => re.test(ev.title_en ?? ''));
  return hit ? hit[1] : null;
}
